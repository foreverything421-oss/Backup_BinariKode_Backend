const mongoose = require('mongoose');
const Question = require('../../../../models/Question');
const MasterQuestion = require('../../../../models/MasterQuestion');
const QuestionAvailabilityOverride = require('../../../../models/QuestionAvailabilityOverride');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { sharedBankEnabled } = require('../../../../shared/services/questionResolver');
const QuestionValidationRecord = require('../../../../models/QuestionValidationRecord');
const StudentLearningState = require('../models/StudentLearningState');
const StudentRoadmap = require('../models/StudentRoadmap');
const RevisionSchedule = require('../models/RevisionSchedule');
const { StudentSkillProfile, LearningProcessedEvent } = require('../models/StudentSkillProfile');
const DailyPracticePlan = require('../models/DailyPracticePlan');
const LearningAssessmentAttempt = require('../../learning-assessments/models/LearningAssessmentAttempt');
const ApiError = require('../../../../shared/utils/ApiError');
const { blueprints } = require('../../../../shared/config/learning/curriculumBlueprints.v1');
const { buildStudentQuestionFilter } = require('../../../../shared/policies/questionPolicy');
const { evaluatePublicationEligibility } = require('../../../../shared/policies/questionPublicationPolicy');
const learningPolicy = require('./learningProgressPolicy');
const { topicById, subtopicById } = require('../../../../shared/policies/learningTaxonomy');
const { scoreVerifiedAttempt, masteryEstimate } = require('./evidenceRules');
const { nextRevision } = require('./revisionRules');
const { ensurePendingState } = require('./learningState.service');
const cacheService = require('../../../../shared/services/cacheService');
const { companyMapForMasters } = require('../../problem-catalog/services/companyCatalog.service');
const { rankCompanyMatches } = require('./companyRanking');

// Per-principal decision from centralized Feature Management (async; fails closed). Env kill switch is honoured inside.
const LEARNING_ROLLOUT_ENABLED = (user) => require('../../../../shared/services/featureFlags.service').isEnabledFor('personalized_learning', user);

async function enrichDailyPlanWithCompanies(plan) {
  if (!plan) return plan;
  const data = plan.toObject ? plan.toObject() : plan;
  const map = await companyMapForMasters((data.tasks || []).filter(t => t.kind !== 'assessment').map(t => t.masterQuestionId));
  return { ...data, tasks: (data.tasks || []).map(t => ({ ...t,
    companies: t.kind === 'assessment' ? [] : map.get(t.masterQuestionId) || [],
  })) };
}

function formatLocalDate(date = new Date(), timezone = 'Asia/Kolkata') {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * Generates or safely updates a persistent personalized DSA sheet for the student's current curriculum,
 * strictly enforcing tenant isolation, language compatibility, prerequisite order, and preserving progress.
 */
async function generatePersonalizedSheet(student, state, options = {}) {
  if (!student?._id || !student.collegeId) throw new ApiError(403, 'Student context required.');
  const targetLevel = options.level || state?.currentLevel || 'beginner';
  const targetStage = options.stage || (state?.learningStage === 'foundation' ? 'foundation' : 'core_learning');
  const preferredLang = state?.preferredLanguage || 'python';

  const blueprint = blueprints.find(b => b.level === targetLevel && b.stage === targetStage) || blueprints[0];
  if (!blueprint) throw new ApiError(404, 'Curriculum blueprint not found.');

  let roadmap = await StudentRoadmap.findOne({
    collegeId: student.collegeId,
    studentId: student._id,
    curriculumId: blueprint.id,
  });

  const waivedSet = new Set(roadmap?.waivedObjectives || []);
  const preservedAssignments = (roadmap?.assignments || []).filter(a =>
    ['completed', 'in_progress', 'waived'].includes(a.status)
  );
  const assignedQuestionIds = new Set(preservedAssignments.map(a => String(a.questionId)));
  const assignedMasterKeys = new Set(
    preservedAssignments.map(a => a.masterQuestionId || String(a.questionId))
  );

  // Eligible tenant-only public-practice questions
  const baseFilter = buildStudentQuestionFilter(student, options.collegeSettings || {});
  let candidates = sharedBankEnabled() ? await runAsPlatform(() => MasterQuestion.find({
    kind: 'programming', status: 'published', publicationState: 'approved', accessClass: 'public_practice',
    'learning.reviewStatus': 'reviewed', 'learning.level': targetLevel, 'learning.stage': targetStage,
  }).limit(1000).lean()) : await Question.find({
    ...baseFilter,
    collegeId: student.collegeId,
    'learning.reviewStatus': 'reviewed',
    'learning.level': targetLevel,
    'learning.stage': targetStage,
  }).lean();
  if (sharedBankEnabled()) {
    const denied = await runAsPlatform(() => QuestionAvailabilityOverride.find({ collegeId: student.collegeId,
      available: false, masterQuestionId: { $in: candidates.map(c => c.masterQuestionId) } }).select('masterQuestionId').lean());
    const deniedIds = new Set(denied.map(row => row.masterQuestionId));
    candidates = candidates.filter(candidate => !deniedIds.has(candidate.masterQuestionId));
  }

  const validations = options.requirePublicationGate !== false && candidates.length
    ? await QuestionValidationRecord.find({
        $or: [
          { masterQuestionId: { $in: candidates.map(c => c.masterQuestionId || c.master?.masterQuestionId).filter(Boolean) } },
          { questionId: { $in: candidates.map(c => c._id) } },
        ],
      }).lean()
    : [];

  const valMap = new Map();
  for (const r of validations) {
    const key = r.masterQuestionId || String(r.questionId || '');
    if (!valMap.has(key)) valMap.set(key, []);
    valMap.get(key).push(r);
  }

  // Skill profile map for adaptive insertion on weak topics
  const skillProfiles = await StudentSkillProfile.find({ collegeId: student.collegeId, studentId: student._id }).lean();
  const weakSubtopics = new Set(
    skillProfiles.filter(sp => ['weak', 'learning'].includes(sp.masteryStatus)).map(sp => sp.subtopicId)
  );

  const newAssignments = [...preservedAssignments];
  const coverageGaps = [];
  const maxAdaptiveInsertions = 3;
  let adaptiveCount = preservedAssignments.filter(a => a.source === 'adaptive').length;

  for (const mod of blueprint.modules) {
    for (const sub of mod.subtopics) {
      if (waivedSet.has(sub.objectiveId)) continue;

      const matching = candidates.filter(q => {
        if (!q.learning?.subtopicIds?.includes(sub.subtopicId)) return false;
        const langs = q.supportedLanguages || ['java', 'cpp', 'c', 'python'];
        if (!langs.includes(preferredLang)) return false;
        if (options.requirePublicationGate !== false) {
          const recs = valMap.get(q.masterQuestionId || q.master?.masterQuestionId || String(q._id)) || [];
          return evaluatePublicationEligibility(q, recs, { requireJudge0: Boolean(options.requireJudge0) }).eligible;
        }
        return true;
      });

      const corePool = rankCompanyMatches(matching.filter(q =>
        q.learning?.usage?.some(u => ['core-learning', 'foundation-learning'].includes(u))
      ), state?.targetCompanyIds);

      if (!corePool.length) {
        coverageGaps.push(sub.subtopicId);
        continue;
      }

      // Deterministic core selection (at most 1 core per subtopic if not already present)
      for (const q of corePool.slice(0, 1)) {
        const masterKey = q.masterQuestionId || q.master?.masterQuestionId || String(q._id);
        if (assignedMasterKeys.has(masterKey) || assignedQuestionIds.has(String(q._id))) {
          continue;
        }
        assignedMasterKeys.add(masterKey);
        assignedQuestionIds.add(String(q._id));
        newAssignments.push({
          masterQuestionId: q.masterQuestionId || q.master?.masterQuestionId || null,
          questionId: q._id,
          questionSlug: q.slug || '',
          title: q.title,
          difficulty: q.difficulty,
          topicId: mod.topicId,
          subtopicId: sub.subtopicId,
          objectiveId: sub.objectiveId,
          assignmentReason: `Core curriculum requirement for ${sub.subtopicId}`,
          source: 'core',
          status: 'pending',
        });
      }

      // Bounded adaptive assignment if subtopic mastery is weak/learning
      if (weakSubtopics.has(sub.subtopicId) && adaptiveCount < maxAdaptiveInsertions) {
        const adaptiveCandidate = rankCompanyMatches(matching, state?.targetCompanyIds).find(q => {
          const k = q.masterQuestionId || q.master?.masterQuestionId || String(q._id);
          return !assignedMasterKeys.has(k) && !assignedQuestionIds.has(String(q._id)) &&
            q.learning?.usage?.some(u => ['adaptive-practice', 'remedial-practice', 'additional-practice'].includes(u));
        });
        if (adaptiveCandidate) {
          const k = adaptiveCandidate.masterQuestionId || adaptiveCandidate.master?.masterQuestionId || String(adaptiveCandidate._id);
          assignedMasterKeys.add(k);
          assignedQuestionIds.add(String(adaptiveCandidate._id));
          adaptiveCount++;
          newAssignments.push({
            masterQuestionId: adaptiveCandidate.masterQuestionId || adaptiveCandidate.master?.masterQuestionId || null,
            questionId: adaptiveCandidate._id,
            questionSlug: adaptiveCandidate.slug || '',
            title: adaptiveCandidate.title,
            difficulty: adaptiveCandidate.difficulty,
            topicId: mod.topicId,
            subtopicId: sub.subtopicId,
            objectiveId: sub.objectiveId,
            assignmentReason: `Targeted practice for weak mastery in ${sub.subtopicId}`,
            source: 'adaptive',
            status: 'pending',
          });
        }
      }
    }
  }

  if (!roadmap) {
    roadmap = await StudentRoadmap.create({
      collegeId: student.collegeId,
      studentId: student._id,
      curriculumId: blueprint.id,
      curriculumVersion: blueprint.version,
      level: blueprint.level,
      stage: blueprint.stage,
      assignments: newAssignments.slice(0, 200),
      coverageGaps,
      stateVersion: 1,
    });
  } else {
    roadmap.assignments = newAssignments.slice(0, 200);
    roadmap.coverageGaps = coverageGaps;
    roadmap.stateVersion += 1;
    await roadmap.save();
  }

  await cacheService.del(`cache:learning:summary:${student.collegeId}:${student._id}`).catch(() => {});
  return roadmap;
}

/**
 * Durably and idempotently processes a verified judge/assessment execution result into
 * skill profiles, revision schedules, roadmap assignment completion, and daily plan progress.
 */
async function processVerifiedSubmissionEvidence(event) {
  const {
    collegeId,
    studentId,
    questionId,
    submissionId,
    status,
    activeTimeSeconds = null,
    submissionCount = 1,
    assistedDebugging = false,
    solutionViewed = false,
    hintsUsed = 0,
    unseenAssessment = false,
    assessmentPassed = false,
    completedAt = new Date(),
  } = event;

  if (!collegeId || !studentId || !questionId || !submissionId) {
    throw new TypeError('collegeId, studentId, questionId, and submissionId are required');
  }

  // Strictly idempotent check
  try {
    await LearningProcessedEvent.create({
      collegeId,
      studentId,
      eventKey: String(submissionId),
      questionId,
      status,
      processedAt: completedAt,
    });
  } catch (err) {
    if (err.code === 11000) {
      return { deduplicated: true, processed: false };
    }
    throw err;
  }

  const question = sharedBankEnabled()
    ? (await runAsPlatform(() => MasterQuestion.findById(questionId).select('masterQuestionId learning title timeLimitMs').lean())) ||
      await Question.findOne({ _id: questionId, collegeId }).select('learning master title timeLimitMs').lean()
    : await Question.findOne({ _id: questionId, collegeId }).select('learning master title timeLimitMs').lean();
  if (!question?.learning?.primaryTopicId || !question.learning?.subtopicIds?.length) {
    return { deduplicated: false, processed: false, reason: 'unclassified_question' };
  }

  const masterOrQuestionKey = question.masterQuestionId || question.master?.masterQuestionId || String(question._id);
  await LearningProcessedEvent.updateOne(
    { collegeId, studentId, eventKey: String(submissionId) },
    { $set: { masterQuestionId: masterOrQuestionKey } }
  );

  const attemptScore = scoreVerifiedAttempt({
    status,
    assistedDebugging,
    solutionViewed,
    hintsUsed,
    unseenAssessment,
    activeTimeSeconds,
    estimatedTimeMinutes: question.learning.estimatedTimeMinutes || 15,
    submissionCount,
  });

  const topicId = question.learning.primaryTopicId;
  const subtopicId = question.learning.subtopicIds[0];
  const subtopicMeta = subtopicById.get(subtopicId);
  const objectiveId = question.learning.objectiveIds?.[0] || subtopicMeta?.objectiveId || `${subtopicId}.apply`;
  const patternId = question.learning.patternIds?.[0] || 'general';

  let profile = await StudentSkillProfile.findOne({ collegeId, studentId, topicId, subtopicId });
  if (!profile) {
    profile = new StudentSkillProfile({ collegeId, studentId, topicId, subtopicId, objectiveId });
  }

  profile.totalSubmissions += 1;
  profile.lastActivityAt = completedAt;

  // Technical failures NEVER reduce student mastery
  if (attemptScore.score === null) {
    profile.technicalFailuresIgnored += 1;
    await profile.save();
    return { deduplicated: false, processed: true, score: null, reason: attemptScore.reason };
  }

  if (unseenAssessment) {
    profile.assessmentScore = profile.assessmentScore === null
      ? attemptScore.score
      : Math.round((profile.assessmentScore + attemptScore.score) / 2);
    if (assessmentPassed) profile.assessmentPassed = true;
  } else {
    profile.practiceScore = profile.practiceScore === null
      ? attemptScore.score
      : Math.round((profile.practiceScore * 0.6) + (attemptScore.score * 0.4));
  }

  if (status === 'accepted') {
    const isAssisted = assistedDebugging || solutionViewed || Number(hintsUsed || 0) > 0;
    if (isAssisted) {
      if (!profile.assistedQuestionKeys.includes(masterOrQuestionKey)) {
        profile.assistedQuestionKeys.push(masterOrQuestionKey);
      }
    } else if (!profile.independentQuestionKeys.includes(masterOrQuestionKey)) {
      // Canonical identity prevents duplicate/cross-copy mastery farming
      profile.independentQuestionKeys.push(masterOrQuestionKey);
    }
  }

  const estimate = masteryEstimate({
    practiceScore: profile.practiceScore,
    assessmentScore: profile.assessmentScore,
    revisionScore: profile.revisionScore,
    independentQuestions: profile.independentQuestionKeys.length,
    assessmentPassed: profile.assessmentPassed,
  });

  profile.masteryScore = estimate.score;
  profile.masteryStatus = estimate.status;
  profile.provisional = estimate.provisional;
  profile.snapshots.push({ score: estimate.score, status: estimate.status, capturedAt: completedAt });
  if (profile.snapshots.length > 20) {
    profile.snapshots = profile.snapshots.slice(-20);
  }
  await profile.save();

  // Advance spaced revision schedule only on accepted evidence
  if (status === 'accepted') {
    const existingRev = await RevisionSchedule.findOne({ collegeId, studentId, objectiveId, patternId });
    const nextRev = nextRevision(existingRev, attemptScore.score, new Date(completedAt));
    await RevisionSchedule.findOneAndUpdate(
      { collegeId, studentId, objectiveId, patternId },
      {
        $set: {
          sourceQuestionId: question._id,
          sourceMasterQuestionId: question.masterQuestionId || null,
          stage: nextRev.stage,
          intervalDays: nextRev.intervalDays,
          dueAt: nextRev.dueAt,
          lastScore: nextRev.lastScore,
          lastPracticedAt: nextRev.lastPracticedAt,
          status: nextRev.status,
        },
        $inc: { stateVersion: 1 },
      },
      { upsert: true, runValidators: true }
    );

    // Update roadmap assignment & daily practice plan task completion
    // Prerequisite rule (server-side): practice is never blocked, but roadmap progress only counts for unlocked topics.
    const touched = await StudentRoadmap.find({ collegeId, studentId, 'assignments.questionId': question._id }).lean();
    for (const rm of touched) {
      const locked = [...learningPolicy.lockedTopicIds(rm)];
      await StudentRoadmap.updateOne(
        { _id: rm._id },
        {
          $set: {
            'assignments.$[elem].status': 'completed',
            'assignments.$[elem].completedAt': completedAt,
            'assignments.$[elem].assisted': Boolean(assistedDebugging || solutionViewed || hintsUsed > 0),
            'assignments.$[elem].bestScore': attemptScore.score,
          },
        },
        { arrayFilters: [{ 'elem.questionId': question._id, 'elem.topicId': { $nin: locked } }] }
      );
    }

    await DailyPracticePlan.updateMany(
      { collegeId, studentId, 'tasks.questionId': question._id, 'tasks.status': 'pending' },
      { $set: { 'tasks.$[t].status': 'completed', 'tasks.$[t].completedAt': completedAt } },
      { arrayFilters: [{ 't.questionId': question._id, 't.status': 'pending' }] }
    );
  }

  await cacheService.del(`cache:learning:summary:${collegeId}:${studentId}`).catch(() => {});
  await cacheService.delPattern(`cache:student:dash:*${studentId}*`).catch(() => {});
  return {
    deduplicated: false,
    processed: true,
    score: attemptScore.score,
    masteryStatus: profile.masteryStatus,
    masteryScore: profile.masteryScore,
  };
}

/**
 * Generates or fetches a unique, bounded, timezone-aware DailyPracticePlan for today's localDate.
 * Preserves completed tasks on regeneration.
 */
async function generateOrGetDailyPlan(student, { forceRegenerate = false, now = new Date() } = {}) {
  const state = await ensurePendingState(student);
  const timezone = state.timezone || 'Asia/Kolkata';
  const localDate = formatLocalDate(now, timezone);
  const targetMinutes = state.dailyStudyMinutes || 30;

  let existing = await DailyPracticePlan.findOne({ collegeId: student.collegeId, studentId: student._id, localDate });
  if (existing && !forceRegenerate) return existing;

  const preservedCompleted = (existing?.tasks || []).filter(t => t.status === 'completed');
  const usedKeys = new Set(preservedCompleted.map(t => t.masterQuestionId || String(t.questionId || t.taskId)));
  const tasks = [...preservedCompleted];

  // Candidate pools ----------------------------------------------------------------------------------------------
  const roadmaps = await StudentRoadmap.find({ collegeId: student.collegeId, studentId: student._id }).lean();
  const sheet = roadmaps.find(r => r.level === state.currentLevel && (state.learningStage === 'foundation' ? r.stage === 'foundation' : r.stage !== 'foundation')) || roadmaps[0] || null;
  const progress = learningPolicy.computeTopicProgress(sheet);
  const lockedTopics = new Set(progress.filter(t => t.status === 'locked').map(t => t.topicId));
  const focus = learningPolicy.activeTopic(progress);
  const pendingItems = (sheet?.assignments || []).filter(a => (a.status === 'pending' || a.status === 'in_progress') && !lockedTopics.has(a.topicId));
  const keyOf = item => item.masterQuestionId || String(item.questionId);
  const toTask = (item, category) => ({
    taskId: `assign:${item.questionId}`,
    kind: item.source === 'adaptive' ? 'adaptive' : item.source === 'remedial' ? 'remedial' : 'core',
    category, title: item.title, questionId: item.questionId, masterQuestionId: item.masterQuestionId || null,
    topicId: item.topicId, subtopicId: item.subtopicId, objectiveId: item.objectiveId, estimatedMinutes: 15,
    reason: item.assignmentReason, status: 'pending',
  });
  const currentItems = pendingItems.filter(a => a.source !== 'remedial' && a.source !== 'adaptive' && (!focus || a.topicId === focus.topicId));
  const weakItems = pendingItems.filter(a => a.source === 'remedial' || a.source === 'adaptive');
  let preferenceByMasterId = new Map();
  if (state.targetCompanyIds?.length && sharedBankEnabled()) {
    const ids = [...new Set(pendingItems.map(a => a.masterQuestionId).filter(Boolean))];
    const masters = ids.length ? await runAsPlatform(() => MasterQuestion.find({ masterQuestionId: { $in: ids },
      kind: 'programming', status: 'published', publicationState: 'approved', accessClass: 'public_practice' })
      .select('masterQuestionId companyAssociations').lean()) : [];
    preferenceByMasterId = new Map(masters.map(m => [m.masterQuestionId, m.companyAssociations || []]));
  }
  const prefer = items => rankCompanyMatches(items, state.targetCompanyIds,
    item => preferenceByMasterId.get(item.masterQuestionId) || []);

  const dueRevisions = await RevisionSchedule.find({ collegeId: student.collegeId, studentId: student._id, dueAt: { $lte: now } })
    .sort({ dueAt: 1 }).limit(5).lean();
  const revisionTasks = [];
  for (const rev of dueRevisions) {
    const revKey = String(rev.sourceQuestionId);
    if (usedKeys.has(revKey)) continue;
    const q = sharedBankEnabled()
      ? (await runAsPlatform(() => MasterQuestion.findById(rev.sourceQuestionId).select('title masterQuestionId').lean())) ||
        await Question.findOne({ _id: rev.sourceQuestionId, collegeId: student.collegeId }).select('title master').lean()
      : await Question.findOne({ _id: rev.sourceQuestionId, collegeId: student.collegeId }).select('title master').lean();
    if (!q) continue;
    revisionTasks.push({
      taskId: `rev:${rev.objectiveId}:${rev.patternId}`, kind: 'revision', category: 'revision', title: q.title, questionId: q._id,
      masterQuestionId: q.masterQuestionId || q.master?.masterQuestionId || null,
      topicId: rev.objectiveId.split('.')[0] || 'arrays', subtopicId: rev.objectiveId.split('.').slice(0, 2).join('.') || 'arrays.fundamentals',
      objectiveId: rev.objectiveId, estimatedMinutes: 15, reason: `Spaced revision (stage ${rev.stage + 1}) due`, status: 'pending',
    });
  }

  // Mini assessment: only when a mastery check for the focus topic is currently eligible (same rule the start endpoint enforces).
  let miniAssessment = null;
  if (focus) {
    const attempts = await LearningAssessmentAttempt.find({ collegeId: student.collegeId, studentId: student._id, status: { $in: ['completed', 'submitted'] } })
      .select('assessmentType targetLevel topicId status submittedAt evaluation.passed').lean();
    const ref = learningPolicy.listEligibleAssessments({ state, roadmaps, attempts })
      .find(e => e.assessmentType === 'topic_mastery' && e.topicId === focus.topicId);
    if (ref) {
      const stillPending = !preservedCompleted.some(t => t.kind === 'assessment' && t.topicId === focus.topicId);
      if (stillPending) miniAssessment = ref;
    }
  }

  // Time allocation 50/20/20/10 with redistribution of unavailable categories ------------------------------------
  const alreadyDone = category => preservedCompleted.filter(t => (t.category || 'current') === category).reduce((n, t) => n + (t.estimatedMinutes || 15), 0);
  const pools = {
    current: prefer(currentItems.filter(a => !usedKeys.has(keyOf(a)))),
    revision: revisionTasks,
    weak: prefer(weakItems.filter(a => !usedKeys.has(keyOf(a)))),
    assessment: miniAssessment ? [miniAssessment] : [],
  };
  const allocation = learningPolicy.allocateMinutes(targetMinutes, {
    current: pools.current.length > 0, revision: pools.revision.length > 0, weak: pools.weak.length > 0, assessment: pools.assessment.length > 0,
  });
  const miniMinutes = Math.max(5, allocation.assessment || Math.round(targetMinutes * 0.1));
  let carry = 0;
  for (const category of ['current', 'revision', 'weak', 'assessment']) {
    const budget = Math.max(0, allocation[category] - alreadyDone(category)) + carry;
    let spent = 0;
    if (category === 'assessment') {
      if (pools.assessment.length && budget > 0) {
        const ref = pools.assessment[0];
        tasks.push({ taskId: `mini:${ref.topicId}`, kind: 'assessment', category, title: ref.label, questionId: null, masterQuestionId: null,
          topicId: ref.topicId, subtopicId: ref.subtopicIds[0] || ref.topicId, objectiveId: ref.subtopicIds[0] || ref.topicId,
          estimatedMinutes: Math.min(240, miniMinutes), reason: 'Mini assessment on today\'s topic', status: 'pending', assessmentRef:
          { assessmentType: ref.assessmentType, targetLevel: ref.targetLevel, topicId: ref.topicId, subtopicIds: ref.subtopicIds } });
        spent += miniMinutes;
      }
    } else {
      for (const entry of pools[category]) {
        const est = 15;
        if (spent + est > budget + est / 2) break;     // allow at most half a question of overshoot
        const task = category === 'revision' ? entry : toTask(entry, category);
        usedKeys.add(task.masterQuestionId || String(task.questionId));
        tasks.push(task); spent += est;
      }
    }
    carry = Math.max(0, budget - spent);
  }
  // Unused minutes (e.g. a category had fewer items than its share) go to more current-topic work, then any pending work.
  const filled = () => tasks.reduce((n, t) => n + (t.estimatedMinutes || 15), 0);
  for (const item of [...pools.current, ...pools.weak]) {
    if (filled() + 7.5 > targetMinutes) break;
    if (usedKeys.has(keyOf(item))) continue;
    usedKeys.add(keyOf(item)); tasks.push(toTask(item, item.source === 'remedial' || item.source === 'adaptive' ? 'weak' : 'current'));
  }
  if (!tasks.length && pendingItems.length) { const first = prefer(pendingItems)[0]; tasks.push(toTask(first, 'current')); }

  if (!existing) {
    try {
      existing = await DailyPracticePlan.create({
        collegeId: student.collegeId,
        studentId: student._id,
        localDate,
        timezone,
        targetMinutes,
        allocation,
        tasks,
        generationVersion: 1,
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
      existing = await DailyPracticePlan.findOne({ collegeId: student.collegeId, studentId: student._id, localDate });
    }
  } else {
    existing.tasks = tasks;
    existing.targetMinutes = targetMinutes;
    existing.allocation = allocation;
    existing.generationVersion += 1;
    await existing.save();
  }

  return existing;
}

/**
 * Atomic, idempotent promotion & badge award upon verified completion assessment pass.
 */
async function promoteStudentOnAssessmentPass(student, { level, assessmentId = null, expectedStateVersion }) {
  if (!['foundation', 'beginner', 'intermediate', 'advanced'].includes(level)) {
    throw new ApiError(400, 'Invalid promotion level.');
  }

  const nextStateMap = {
    foundation: { currentLevel: 'beginner', learningStage: 'core_learning', fullQuestionBankUnlocked: false },
    beginner: { currentLevel: 'intermediate', learningStage: 'core_learning', fullQuestionBankUnlocked: false },
    intermediate: { currentLevel: 'advanced', learningStage: 'core_learning', fullQuestionBankUnlocked: false },
    advanced: { currentLevel: 'advanced', learningStage: 'unrestricted_practice', fullQuestionBankUnlocked: true },
  };
  const next = nextStateMap[level];
  const current = await StudentLearningState.findOne({ collegeId: student.collegeId, studentId: student._id }).lean();
  if (!learningPolicy.isPromotionAllowed(current, level)) {
    throw new ApiError(403, 'Promotion is not permitted for the current learning level.');
  }

  const updatedState = await StudentLearningState.findOneAndUpdate(
    {
      collegeId: student.collegeId,
      studentId: student._id,
      stateVersion: expectedStateVersion,
    },
    {
      $set: {
        currentLevel: next.currentLevel,
        learningStage: next.learningStage,
        fullQuestionBankUnlocked: next.fullQuestionBankUnlocked,
        onboardingStatus: 'completed',
      },
      $inc: { stateVersion: 1 },
    },
    { returnDocument: 'after' }
  );

  if (!updatedState) {
    throw new ApiError(409, 'Learning state changed concurrently. Reload before promotion.');
  }

  // Ensure badge awarded strictly once on roadmap record
  const roadmap = await StudentRoadmap.findOne({ collegeId: student.collegeId, studentId: student._id });
  let badgeAwarded = false;
  // Foundation is a remedial stage, not an achievement: only Beginner/Intermediate/Advanced completions award a badge.
  if (roadmap && level !== 'foundation' && !roadmap.earnedBadges.some(b => b.level === level)) {
    roadmap.earnedBadges.push({ level, earnedAt: new Date(), assessmentId });
    await roadmap.save();
    badgeAwarded = true;
  }

  await cacheService.del(`cache:learning:summary:${student.collegeId}:${student._id}`).catch(() => {});
  await cacheService.delPattern(`cache:student:dash:*${student._id}*`).catch(() => {});
  return { state: updatedState, badgeAwarded, fullQuestionBankUnlocked: updatedState.fullQuestionBankUnlocked };
}

async function getStudentLearningDashboard(student) {
  const state = await ensurePendingState(student);
  const [roadmaps, skillProfiles, dueRevisionsCount, plan] = await Promise.all([
    StudentRoadmap.find({ collegeId: student.collegeId, studentId: student._id }).lean(),
    StudentSkillProfile.find({ collegeId: student.collegeId, studentId: student._id }).lean(),
    RevisionSchedule.countDocuments({ collegeId: student.collegeId, studentId: student._id, dueAt: { $lte: new Date() } }),
    DailyPracticePlan.findOne({
      collegeId: student.collegeId,
      studentId: student._id,
      localDate: formatLocalDate(new Date(), state.timezone || 'Asia/Kolkata'),
    }).lean(),
  ]);

  // Server-derived presentation data (never trusted from the client): topic locks, level progress, badges, eligible exams.
  const sheet = roadmaps.find(r => r.level === state.currentLevel && (state.learningStage === 'foundation' ? r.stage === 'foundation' : r.stage !== 'foundation')) || roadmaps[0] || null;
  const topicProgress = learningPolicy.computeTopicProgress(sheet);
  const attempts = await LearningAssessmentAttempt.find({ collegeId: student.collegeId, studentId: student._id, status: { $in: ['completed', 'submitted'] } })
    .select('assessmentType targetLevel topicId status submittedAt evaluation.passed').lean();
  const companyMap = await companyMapForMasters(roadmaps.flatMap(r => r.assignments || []).map(a => a.masterQuestionId));
  const markedRoadmaps = roadmaps.map(r => ({ ...r, assignments: (r.assignments || []).map(a => ({ ...a,
    companies: companyMap.get(a.masterQuestionId) || [],
  })) }));
  const markedPlan = await enrichDailyPlanWithCompanies(plan);
  return {
    rolloutEnabled: true,
    state,
    roadmaps: markedRoadmaps,
    skillProfiles,
    dueRevisionsCount,
    dailyPlan: markedPlan,
    topicByIdSize: topicById.size,
    topicProgress,
    activeTopic: learningPolicy.activeTopic(topicProgress),
    levelProgress: learningPolicy.levelProgress(sheet),
    badges: learningPolicy.deriveBadges(roadmaps),
    eligibleAssessments: learningPolicy.listEligibleAssessments({ state, roadmaps, attempts }),
  };
}

module.exports = {
  LEARNING_ROLLOUT_ENABLED,
  formatLocalDate,
  generatePersonalizedSheet,
  processVerifiedSubmissionEvidence,
  generateOrGetDailyPlan,
  promoteStudentOnAssessmentPass,
  getStudentLearningDashboard,
  enrichDailyPlanWithCompanies,
  rankCompanyMatches,
};
