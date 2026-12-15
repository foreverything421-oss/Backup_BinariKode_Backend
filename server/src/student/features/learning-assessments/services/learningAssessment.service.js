const crypto = require('node:crypto');
const LearningAssessmentAttempt = require('../models/LearningAssessmentAttempt');
const MasterQuestion = require('../../../../models/MasterQuestion');
const Question = require('../../../../models/Question');
const { sharedBankEnabled } = require('../../../../shared/services/questionResolver');
const StudentLearningState = require('../../learning/models/StudentLearningState');
const StudentRoadmap = require('../../learning/models/StudentRoadmap');
const learningPolicy = require('../../learning/services/learningProgressPolicy');
const DailyPracticePlan = require('../../learning/models/DailyPracticePlan');
const { StudentSkillProfile } = require('../../learning/models/StudentSkillProfile');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { resolveMcqView } = require('../../../../shared/services/mcqVariants');
const judgeService = require('../../../../shared/services/judgeService');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { isPublicSample } = require('../../../../shared/policies/testCasePolicy');
const { compareOutputs, SUPPORTED_LANGUAGES } = require('../../../../shared/policies/masterQuestionIdentity');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const {
  ensurePendingState,
  generatePersonalizedSheet,
  processVerifiedSubmissionEvidence,
  promoteStudentOnAssessmentPass,
} = {
  ...require('../../learning/services/learningState.service'),
  ...require('../../learning/services/learningPipeline.service'),
};

const ASSESSMENT_BLUEPRINTS = Object.freeze({
  diagnostic: {
    beginner: { mcqCount: 10, codingCount: 3, durationMinutes: 30, passPercentage: 60 },
    intermediate: { mcqCount: 10, codingCount: 3, durationMinutes: 45, passPercentage: 60 },
    advanced: { mcqCount: 5, codingCount: 4, durationMinutes: 60, passPercentage: 60 },
    unsure: { mcqCount: 9, codingCount: 3, durationMinutes: 35, passPercentage: 55 },
  },
  foundation_completion: {
    foundation: { mcqCount: 10, codingCount: 3, durationMinutes: 45, passPercentage: 75, minCodingPct: 60 },
  },
  topic_mastery: {
    default: { mcqCount: 5, codingCount: 2, durationMinutes: 35, passPercentage: 75, minCodingPct: 60 },
  },
  level_promotion: {
    beginner: { mcqCount: 15, codingCount: 4, durationMinutes: 90, passPercentage: 75, minCodingPct: 60 },
    intermediate: { mcqCount: 10, codingCount: 4, durationMinutes: 120, passPercentage: 75, minCodingPct: 60 },
    advanced: { mcqCount: 5, codingCount: 5, durationMinutes: 150, passPercentage: 75, minCodingPct: 60 },
  },
  remedial: {
    default: { mcqCount: 4, codingCount: 2, durationMinutes: 30, passPercentage: 70, minCodingPct: 60 },
  },
});

const MAX_WARNINGS = 2;
const MAX_VOIDED_PER_WINDOW = 2, MAX_VOID_WINDOW_MS = 24 * 60 * 60 * 1000;
const VIOLATION_TYPES = new Set(['tab_switch', 'fullscreen_exit', 'window_blur', 'devtools', 'copy_paste']);

async function recordLearningViolation(student, attemptId, { type } = {}) {
  const kind = VIOLATION_TYPES.has(type) ? type : 'other';
  const attempt = await LearningAssessmentAttempt.findOneAndUpdate(
    { _id: attemptId, collegeId: student.collegeId, studentId: student._id, status: 'active' },
    { $inc: { warningCount: 1 }, $push: { violations: { $each: [{ type: kind, at: new Date() }], $slice: -50 } } },
    { returnDocument: 'after', projection: { warningCount: 1 } });
  if (!attempt) throw new ApiError(409, 'This assessment attempt is no longer active.');
  const terminate = attempt.warningCount > MAX_WARNINGS;
  if (terminate) await finalizeLearningAssessment(student, attemptId, { reason: 'proctoring_limit_reached' });
  return { warningCount: attempt.warningCount, maxWarnings: MAX_WARNINGS, terminate };
}

function sanitizeAttemptForStudent(attemptDoc) {
  const obj = typeof attemptDoc.toObject === 'function' ? attemptDoc.toObject() : { ...attemptDoc };
  const finished = ['submitted', 'completed', 'expired', 'awaiting_evaluation'].includes(obj.status);
  return {
    _id: obj._id,
    assessmentType: obj.assessmentType,
    targetLevel: obj.targetLevel,
    topicId: obj.topicId,
    subtopicIds: obj.subtopicIds,
    status: obj.status,
    retakeNumber: obj.retakeNumber,
    timeLimitMinutes: obj.timeLimitMinutes,
    startedAt: obj.startedAt,
    expiresAt: obj.expiresAt,
    submittedAt: obj.submittedAt,
    lastSavedAt: obj.lastSavedAt,
    warningCount: obj.warningCount || 0,
    maxWarnings: MAX_WARNINGS,
    mcqItems: (obj.mcqItems || []).map(item => ({
      itemId: item.itemId,
      prompt: item.prompt,
      options: item.options,
      multipleCorrect: item.multipleCorrect,
      marks: item.marks,
      topicId: item.topicId,
      subtopicId: item.subtopicId,
      objectiveId: item.objectiveId,
      ...(finished ? { correctOptionIds: item.correctOptionIds, explanation: item.explanation } : {}),
    })),
    codingItems: (obj.codingItems || []).map(item => ({
      itemId: item.itemId,
      title: item.title,
      description: item.description,
      difficulty: item.difficulty,
      inputFormat: item.inputFormat,
      outputFormat: item.outputFormat,
      constraints: item.constraints,
      examples: item.examples,
      starterCode: item.starterCode,
      supportedLanguages: item.supportedLanguages,
      timeLimitMs: item.timeLimitMs,
      memoryLimitKb: item.memoryLimitKb,
      marks: item.marks,
      topicId: item.topicId,
      subtopicId: item.subtopicId,
      objectiveId: item.objectiveId,
      // Strict assessment disclosure: public samples ONLY, never debugging or protected cases
      publicSampleCases: (item.testCases || []).filter(isPublicSample).map(tc => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
      })),
    })),
    mcqAnswers: obj.mcqAnswers || [],
    codingAnswers: obj.codingAnswers || [],
    evaluation: finished ? obj.evaluation : null,
  };
}

// Balanced, unpredictable selection: unseen items first (retakes get new items while any remain), then round-robin across
// topics and, inside a topic, across question families (slug without its trailing number) so a level-wide assessment
// covers many topics instead of the first rows the database returns.
function pickBalanced(list, count, previousMasterIds) {
  const idOf = q => q.masterQuestionId || q.master?.masterQuestionId || String(q._id);
  const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const take = (items, n) => {
    const byTopic = new Map();
    for (const q of shuffle(items)) { const t = q.learning?.primaryTopicId || 'other'; if (!byTopic.has(t)) byTopic.set(t, []); byTopic.get(t).push(q); }
    const topics = shuffle([...byTopic.keys()]), usedFamily = new Set(), out = [];
    while (out.length < n && [...byTopic.values()].some(v => v.length)) {
      for (const t of topics) {
        if (out.length >= n) break;
        const bucket = byTopic.get(t); if (!bucket.length) continue;
        let i = bucket.findIndex(q => !usedFamily.has(`${t}:${String(q.slug || '').replace(/-\d+$/, '')}`)); if (i < 0) i = 0;
        const [q] = bucket.splice(i, 1); usedFamily.add(`${t}:${String(q.slug || '').replace(/-\d+$/, '')}`); out.push(q);
      }
    }
    return out;
  };
  const unseen = list.filter(q => !previousMasterIds.has(idOf(q))), seen = list.filter(q => previousMasterIds.has(idOf(q)));
  const out = take(unseen, count);
  return out.length < count ? out.concat(take(seen, count - out.length)) : out;
}

async function selectFrozenItems(student, { assessmentType, targetLevel, topicId, subtopicIds, previousMasterIds, language }) {
  const cfg = ASSESSMENT_BLUEPRINTS[assessmentType]?.[targetLevel] || ASSESSMENT_BLUEPRINTS[assessmentType]?.default;
  if (!cfg) throw new ApiError(400, 'Unsupported learning assessment configuration.');

  const levelFilter = assessmentType === 'diagnostic' && targetLevel === 'unsure'
    ? { $in: ['beginner', 'intermediate', 'advanced'] }
    : targetLevel === 'foundation'
      ? 'beginner'
      : targetLevel;

  const stageFilter = targetLevel === 'foundation' || assessmentType === 'foundation_completion'
    ? 'foundation'
    : undefined;

  const mcqQuery = {
    kind: 'mcq',
    status: 'published',
    ...(sharedBankEnabled() ? { publicationState: 'approved', accessClass: 'reserved_assessment' } : {}),
    'learning.reviewStatus': 'reviewed',
    ...(topicId ? { 'learning.primaryTopicId': topicId } : {}),
    ...(stageFilter ? { 'learning.stage': stageFilter } : {}),
    ...(levelFilter ? { 'learning.level': levelFilter } : {}),
  };

  const codingQuery = {
    collegeId: student.collegeId,
    status: 'published',
    'learning.reviewStatus': 'reviewed',
    'learning.pool': { $in: ['reserved_assessment', 'public_practice'] },
    ...(topicId ? { 'learning.primaryTopicId': topicId } : {}),
    ...(Array.isArray(subtopicIds) && subtopicIds.length ? { 'learning.subtopicIds': { $in: subtopicIds } } : {}),
    ...(stageFilter ? { 'learning.stage': stageFilter } : {}),
    ...(levelFilter ? { 'learning.level': levelFilter } : {}),
  };

  const [allMcqs, allCoding] = await Promise.all([
    runAsPlatform(async () => MasterQuestion.find(mcqQuery).lean().exec()),
    sharedBankEnabled() ? runAsPlatform(() => MasterQuestion.find({
      kind: 'programming', status: 'published', publicationState: 'approved',
      // formal assessments draw ONLY from the reserved pool: practice items are public and must never double as assessment items
      accessClass: 'reserved_assessment',
      ...Object.fromEntries(Object.entries(codingQuery).filter(([key]) => !['collegeId', 'status', 'learning.pool'].includes(key))),
    }).lean()) : Question.find(codingQuery).limit(100).lean(),
  ]);

  const sortedCoding = pickBalanced(allCoding, cfg.codingCount, previousMasterIds);
  const sortedMcqs = pickBalanced(allMcqs, cfg.mcqCount, previousMasterIds);

  // The language variant is chosen once here and frozen into the attempt, so it cannot change mid-assessment.
  const chosenMcqs = sortedMcqs.map((m, idx) => { const view = resolveMcqView(m.mcq, language); return ({
    itemId: `mcq_${idx + 1}`,
    masterQuestionId: m.masterQuestionId,
    prompt: view.prompt || m.description,
    options: view.options,
    correctOptionIds: m.mcq?.correctOptionIds || [],
    multipleCorrect: Boolean(m.mcq?.multipleCorrect),
    explanation: view.explanation,
    variantLanguage: view.language,
    marks: 2,
    topicId: m.learning.primaryTopicId,
    subtopicId: m.learning.subtopicIds?.[0] || `${m.learning.primaryTopicId}.core`,
    objectiveId: m.learning.objectiveIds?.[0] || `${m.learning.primaryTopicId}.apply`,
    stageTag: m.learning.stage === 'foundation' ? 'foundation' : m.learning.level,
  }); });

  const chosenCoding = sortedCoding.map((q, idx) => ({
    itemId: `code_${idx + 1}`,
    masterQuestionId: q.masterQuestionId || q.master?.masterQuestionId || null,
    questionId: q._id,
    title: q.title,
    description: q.description,
    difficulty: q.difficulty,
    inputFormat: q.inputFormat,
    outputFormat: q.outputFormat,
    constraints: q.constraints,
    examples: q.examples,
    starterCode: q.starterCode,
    testCases: q.testCases,
    supportedLanguages: q.supportedLanguages || ['java', 'cpp', 'c', 'python'],
    comparatorConfig: q.comparatorConfig || { mode: 'trimmed_exact', caseSensitive: true },
    timeLimitMs: q.timeLimitMs || 5000,
    memoryLimitKb: q.memoryLimitKb || 262144,
    marks: 10,
    topicId: q.learning.primaryTopicId,
    subtopicId: q.learning.subtopicIds?.[0] || `${q.learning.primaryTopicId}.core`,
    objectiveId: q.learning.objectiveIds?.[0] || `${q.learning.primaryTopicId}.apply`,
    stageTag: q.learning.stage === 'foundation' ? 'foundation' : q.learning.level,
  }));

  if (!chosenMcqs.length && !chosenCoding.length) {
    throw new ApiError(409, `Assessment pool coverage gap: no verified MCQs or coding questions available for ${assessmentType} (${targetLevel}${topicId ? ` / ${topicId}` : ''}).`);
  }

  return { cfg, mcqItems: chosenMcqs, codingItems: chosenCoding };
}

async function startLearningAssessment(student, input = {}) {
  if (!student?._id || !student.collegeId || student.role !== 'student') {
    throw new ApiError(403, 'Student access required.');
  }
  const { assessmentType, targetLevel = 'beginner', topicId = null, subtopicIds = [] } = input;
  if (!['diagnostic', 'foundation_completion', 'topic_mastery', 'level_promotion', 'remedial'].includes(assessmentType)) {
    throw new ApiError(400, 'Invalid learning assessment type.');
  }

  // Check for an already-active attempt -> resume or finalize if expired
  const existingActive = await LearningAssessmentAttempt.findOne({
    collegeId: student.collegeId,
    studentId: student._id,
    status: 'active',
  });
  if (existingActive) {
    if (existingActive.expiresAt <= new Date()) {
      await finalizeLearningAssessment(student, existingActive._id, { reason: 'timed_out' });
    } else {
      return sanitizeAttemptForStudent(existingActive);
    }
  }

  const state = await ensurePendingState(student);
  // Server-side eligibility: the UI list is advisory, this is the authority (blocks direct API calls for promotion, re-diagnostics, etc.).
  const [eligibilityRoadmaps, eligibilityAttempts] = await Promise.all([
    StudentRoadmap.find({ collegeId: student.collegeId, studentId: student._id }).lean(),
    LearningAssessmentAttempt.find({ collegeId: student.collegeId, studentId: student._id, status: { $in: ['completed', 'submitted'] } })
      .select('assessmentType targetLevel topicId status submittedAt evaluation.passed').lean(),
  ]);
  const eligible = learningPolicy.listEligibleAssessments({ state, roadmaps: eligibilityRoadmaps, attempts: eligibilityAttempts });
  if (!learningPolicy.isStartAllowed(eligible, { assessmentType, targetLevel, topicId, subtopicIds })) {
    throw new ApiError(403, 'This assessment is not currently available to you.');
  }
  const pastAttempts = await LearningAssessmentAttempt.find({
    collegeId: student.collegeId,
    studentId: student._id,
  }).select('assessmentType targetLevel topicId status submittedAt mcqItems.masterQuestionId codingItems.masterQuestionId codingItems.questionId').lean();

  const previousMasterIds = new Set();
  for (const att of pastAttempts) {
    for (const m of att.mcqItems || []) if (m.masterQuestionId) previousMasterIds.add(m.masterQuestionId);
    for (const c of att.codingItems || []) previousMasterIds.add(c.masterQuestionId || String(c.questionId));
  }

  const sameScopeAll = pastAttempts.filter(
    a => a.assessmentType === assessmentType && a.targetLevel === targetLevel && (a.topicId || null) === (topicId || null)
  );
  const sameScopeAttempts = sameScopeAll.filter(a => a.status !== 'invalidated');   // voided attempts do not count as retakes
  const recentVoided = sameScopeAll.filter(a => a.status === 'invalidated' && Date.now() - new Date(a.submittedAt || 0).getTime() < MAX_VOID_WINDOW_MS);
  if (recentVoided.length >= MAX_VOIDED_PER_WINDOW) {
    const retryAt = new Date(Math.min(...recentVoided.map(a => new Date(a.submittedAt).getTime())) + MAX_VOID_WINDOW_MS);
    throw new ApiError(429, `This assessment ended early twice because of proctoring violations. You can try again after ${retryAt.toISOString()}.`);
  }

  const { cfg, mcqItems, codingItems } = await selectFrozenItems(student, {
    assessmentType,
    targetLevel,
    topicId,
    subtopicIds,
    previousMasterIds,
    language: state.preferredLanguage || 'python',
  });

  const now = new Date();
  const expiresAt = new Date(now.getTime() + cfg.durationMinutes * 60000);
  const preferredLang = state.preferredLanguage || 'python';

  try {
    const created = await LearningAssessmentAttempt.create({
      collegeId: student.collegeId,
      studentId: student._id,
      assessmentType,
      targetLevel,
      topicId,
      subtopicIds,
      status: 'active',
      retakeNumber: sameScopeAttempts.length + 1,
      timeLimitMinutes: cfg.durationMinutes,
      startedAt: now,
      expiresAt,
      mcqItems,
      codingItems,
      mcqAnswers: [],
      codingAnswers: codingItems.map(item => ({
        itemId: item.itemId,
        language: item.supportedLanguages.includes(preferredLang) ? preferredLang : item.supportedLanguages[0],
        sourceCode: item.starterCode?.[preferredLang] || item.starterCode?.python || '',
        savedAt: now,
      })),
    });
    return sanitizeAttemptForStudent(created);
  } catch (err) {
    if (err.code === 11000) {
      const active = await LearningAssessmentAttempt.findOne({ collegeId: student.collegeId, studentId: student._id, status: 'active' });
      if (active) return sanitizeAttemptForStudent(active);
    }
    throw err;
  }
}

async function getActiveAttempt(student) {
  const attempt = await LearningAssessmentAttempt.findOne({
    collegeId: student.collegeId,
    studentId: student._id,
    status: 'active',
  });
  if (!attempt) return null;
  if (attempt.expiresAt <= new Date()) {
    return finalizeLearningAssessment(student, attempt._id, { reason: 'timed_out' });
  }
  return sanitizeAttemptForStudent(attempt);
}

async function autosaveLearningAssessment(student, attemptId, payload = {}) {
  const attempt = await LearningAssessmentAttempt.findOne({
    _id: attemptId,
    collegeId: student.collegeId,
    studentId: student._id,
  });
  if (!attempt) throw new ApiError(404, 'Assessment attempt not found.');
  if (attempt.status !== 'active') throw new ApiError(409, 'This assessment attempt is no longer active.');
  if (attempt.expiresAt <= new Date()) {
    await finalizeLearningAssessment(student, attempt._id, { reason: 'timed_out' });
    throw new ApiError(409, 'Assessment time has expired and was finalized.');
  }

  const now = new Date();
  if (Array.isArray(payload.mcqAnswers)) {
    const validMcqIds = new Set(attempt.mcqItems.map(i => i.itemId));
    const map = new Map(attempt.mcqAnswers.map(a => [a.itemId, a]));
    for (const ans of payload.mcqAnswers) {
      if (!validMcqIds.has(ans.itemId) || !Array.isArray(ans.selectedOptionIds)) continue;
      map.set(ans.itemId, {
        itemId: ans.itemId,
        selectedOptionIds: [...new Set(ans.selectedOptionIds.map(String))].slice(0, 10),
        savedAt: now,
      });
    }
    attempt.mcqAnswers = [...map.values()];
  }

  if (Array.isArray(payload.codingAnswers)) {
    const validCodeIds = new Set(attempt.codingItems.map(i => i.itemId));
    const map = new Map(attempt.codingAnswers.map(a => [a.itemId, a]));
    for (const ans of payload.codingAnswers) {
      if (!validCodeIds.has(ans.itemId)) continue;
      const prev = map.get(ans.itemId) || {};
      const lang = SUPPORTED_LANGUAGES.includes(ans.language) ? ans.language : (prev.language || 'python');
      map.set(ans.itemId, {
        itemId: ans.itemId,
        language: lang,
        sourceCode: typeof ans.sourceCode === 'string' ? ans.sourceCode : (prev.sourceCode || ''),
        lastRunStatus: prev.lastRunStatus || null,
        passedTests: prev.passedTests || 0,
        totalTests: prev.totalTests || 0,
        savedAt: now,
      });
    }
    attempt.codingAnswers = [...map.values()];
  }

  attempt.lastSavedAt = now;
  await attempt.save();
  return { savedAt: now, status: attempt.status };
}

async function runAssessmentCodingItem(student, attemptId, itemId, { language, sourceCode }) {
  const attempt = await LearningAssessmentAttempt.findOne({
    _id: attemptId,
    collegeId: student.collegeId,
    studentId: student._id,
  });
  if (!attempt || attempt.status !== 'active') throw new ApiError(409, 'Active assessment attempt required.');
  if (attempt.expiresAt <= new Date()) throw new ApiError(409, 'Assessment timer expired.');

  const item = attempt.codingItems.find(c => c.itemId === itemId);
  if (!item) throw new ApiError(404, 'Coding item not found in attempt.');
  if (!SUPPORTED_LANGUAGES.includes(language)) throw new ApiError(400, 'Unsupported language.');

  const allCases = item.testCases || [];
  const results = allCases.length
    ? await judgeService.runBatch(sourceCode, language, allCases.map(tc => tc.input), item.timeLimitMs, item.memoryLimitKb)
    : [];

  let passed = 0;
  const sampleResults = [];
  allCases.forEach((tc, idx) => {
    const run = results[idx] || {};
    const matched = run.status === SUBMISSION_STATUS.ACCEPTED && compareOutputs(run.stdout, tc.expectedOutput, item.comparatorConfig);
    if (matched) passed++;
    // Strictly hide debugging & protected cases during assessments
    if (isPublicSample(tc)) {
      sampleResults.push({
        index: sampleResults.length + 1,
        passed: matched,
        status: matched ? 'accepted' : (run.status || 'wrong_answer'),
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: run.stdout || '',
      });
    }
  });

  const overallStatus = results.some(r => r?.status === SUBMISSION_STATUS.COMPILE_ERROR)
    ? SUBMISSION_STATUS.COMPILE_ERROR
    : passed === allCases.length && allCases.length > 0
      ? SUBMISSION_STATUS.ACCEPTED
      : SUBMISSION_STATUS.WRONG_ANSWER;

  // Save code + verified server verdict
  const ansIdx = attempt.codingAnswers.findIndex(a => a.itemId === itemId);
  const ansUpdate = {
    itemId,
    language,
    sourceCode,
    lastRunStatus: overallStatus,
    passedTests: passed,
    totalTests: allCases.length,
    savedAt: new Date(),
  };
  if (ansIdx >= 0) attempt.codingAnswers[ansIdx] = ansUpdate;
  else attempt.codingAnswers.push(ansUpdate);
  await attempt.save();

  return {
    itemId,
    status: overallStatus,
    passedTests: passed,
    totalTests: allCases.length,
    sampleResults,
  };
}

async function finalizeLearningAssessment(student, attemptId, { reason = 'submitted' } = {}) {
  const lockKey = `lock:learning-assess:${attemptId}`;
  const lockToken = await cacheService.acquireLock(lockKey, 20000);
  if (!lockToken) throw new ApiError(409, 'Assessment finalization already in progress.');

  try {
    const attempt = await LearningAssessmentAttempt.findOne({
      _id: attemptId,
      collegeId: student.collegeId,
      studentId: student._id,
    });
    if (!attempt) throw new ApiError(404, 'Assessment attempt not found.');
    if (attempt.status !== 'active') return sanitizeAttemptForStudent(attempt);

    // Proctoring termination voids the attempt: nothing is graded and no level, badge, roadmap or progress changes.
    // The student may start a fresh attempt from the beginning (new questions where available), within a daily cap.
    if (reason === 'proctoring_limit_reached') {
      attempt.status = 'invalidated';
      attempt.submittedAt = new Date();
      await attempt.save();
      return sanitizeAttemptForStudent(attempt);
    }

    // Prevent premature manual timed_out claim before actual server expiry
    const now = new Date();
    const isExpired = reason === 'timed_out' && now.getTime() >= attempt.expiresAt.getTime() - 15000;

    // 1. Grade frozen MCQs
    let mcqScore = 0;
    let mcqMaxScore = 0;
    const mcqAnsMap = new Map(attempt.mcqAnswers.map(a => [a.itemId, a]));
    const topicPerformance = new Map();
    const recordTopic = (item, earned, max) => {
      const k = item.subtopicId || item.topicId;
      if (!topicPerformance.has(k)) topicPerformance.set(k, { topicId: item.topicId, subtopicId: item.subtopicId, objectiveId: item.objectiveId, stageTag: item.stageTag, earned: 0, max: 0 });
      const entry = topicPerformance.get(k);
      entry.earned += earned;
      entry.max += max;
    };

    for (const item of attempt.mcqItems) {
      mcqMaxScore += item.marks;
      const ans = mcqAnsMap.get(item.itemId);
      const selected = new Set((ans?.selectedOptionIds || []).map(String));
      const expected = new Set((item.correctOptionIds || []).map(String));
      const exactMatch = selected.size === expected.size && [...expected].every(id => selected.has(id));
      const earned = exactMatch ? item.marks : 0;
      mcqScore += earned;
      recordTopic(item, earned, item.marks);
    }

    // 2. Evaluate coding answers server-side (re-run any item with code that hasn't been executed or re-verify)
    let codingScore = 0;
    let codingMaxScore = 0;
    let technicalFailures = 0;
    const codeAnsMap = new Map(attempt.codingAnswers.map(a => [a.itemId, a]));

    for (const item of attempt.codingItems) {
      codingMaxScore += item.marks;
      const ans = codeAnsMap.get(item.itemId);
      let status = ans?.lastRunStatus || null;
      let passedTests = ans?.passedTests || 0;
      const totalTests = (item.testCases || []).length;

      if (ans?.sourceCode?.trim() && (!status || status === 'pending')) {
        try {
          const runs = totalTests
            ? await judgeService.runBatch(ans.sourceCode, ans.language || 'python', item.testCases.map(tc => tc.input), item.timeLimitMs, item.memoryLimitKb)
            : [];
          passedTests = 0;
          item.testCases.forEach((tc, i) => {
            if (runs[i]?.status === SUBMISSION_STATUS.ACCEPTED && compareOutputs(runs[i].stdout, tc.expectedOutput, item.comparatorConfig)) {
              passedTests++;
            }
          });
          status = passedTests === totalTests && totalTests > 0 ? SUBMISSION_STATUS.ACCEPTED : SUBMISSION_STATUS.WRONG_ANSWER;
          ans.lastRunStatus = status;
          ans.passedTests = passedTests;
          ans.totalTests = totalTests;
        } catch {
          technicalFailures++;
          status = SUBMISSION_STATUS.INTERNAL_ERROR;
        }
      }

      const ratio = totalTests > 0 ? passedTests / totalTests : 0;
      const earned = status === SUBMISSION_STATUS.ACCEPTED ? item.marks : Math.round(item.marks * ratio * 100) / 100;
      codingScore += earned;
      recordTopic(item, earned, item.marks);

      if (item.questionId && status && status !== SUBMISSION_STATUS.INTERNAL_ERROR) {
        await processVerifiedSubmissionEvidence({
          collegeId: student.collegeId,
          studentId: student._id,
          questionId: item.questionId,
          submissionId: `${attempt._id}:${item.itemId}`,
          status,
          unseenAssessment: true,
          assessmentPassed: status === SUBMISSION_STATUS.ACCEPTED,
        });
      }
    }

    if (technicalFailures > 0 && technicalFailures === attempt.codingItems.length) {
      attempt.status = 'awaiting_evaluation';
      attempt.submittedAt = now;
      await attempt.save();
      return sanitizeAttemptForStudent(attempt);
    }

    const totalScore = Math.round((mcqScore + codingScore) * 100) / 100;
    const maxScore = mcqMaxScore + codingMaxScore;
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const codingPct = codingMaxScore > 0 ? Math.round((codingScore / codingMaxScore) * 100) : 100;

    const cfg = ASSESSMENT_BLUEPRINTS[attempt.assessmentType]?.[attempt.targetLevel] || ASSESSMENT_BLUEPRINTS[attempt.assessmentType]?.default;
    const minPass = cfg?.passPercentage || 75;
    const minCoding = cfg?.minCodingPct || 0;
    const passed = percentage >= minPass && codingPct >= minCoding;

    const weakTopics = [];
    const failedObjectives = [];
    for (const [, tp] of topicPerformance.entries()) {
      const pct = tp.max > 0 ? (tp.earned / tp.max) * 100 : 0;
      if (pct < 60) {
        if (!weakTopics.includes(tp.topicId)) weakTopics.push(tp.topicId);
        if (!failedObjectives.includes(tp.objectiveId)) failedObjectives.push(tp.objectiveId);
      }
    }

    // 3. Placement, progression & non-demotion remediation rules
    const state = await StudentLearningState.findOne({ collegeId: student.collegeId, studentId: student._id });
    let recommendedLevel = state?.currentLevel || 'beginner';
    let recommendedStage = state?.learningStage || 'core_learning';
    let badgeAwarded = false;
    let promotedToLevel = null;
    let remediationTier = 0;
    let remediationAssigned = 0;
    let mentorAssistanceRecommended = false;

    if (attempt.assessmentType === 'diagnostic') {
      // Diagnostics NEVER award completion badges
      if (attempt.targetLevel === 'beginner') {
        recommendedLevel = 'beginner';
        recommendedStage = passed ? 'core_learning' : 'foundation';
      } else if (attempt.targetLevel === 'intermediate') {
        recommendedLevel = passed ? 'intermediate' : (state?.currentLevel || 'beginner');
        recommendedStage = 'core_learning';
      } else if (attempt.targetLevel === 'advanced') {
        recommendedLevel = passed ? 'advanced' : (state?.currentLevel || 'intermediate');
        recommendedStage = 'core_learning';
      } else {
        // Unsure progressive evaluation: check staged performance
        const byStage = {};
        for (const [, tp] of topicPerformance.entries()) {
          const st = tp.stageTag || 'beginner';
          if (!byStage[st]) byStage[st] = { earned: 0, max: 0 };
          byStage[st].earned += tp.earned;
          byStage[st].max += tp.max;
        }
        const pctOf = s => (byStage[s]?.max ? (byStage[s].earned / byStage[s].max) * 100 : 0);
        if (pctOf('advanced') >= 65 && pctOf('intermediate') >= 60) {
          recommendedLevel = 'advanced';
          recommendedStage = 'core_learning';
        } else if (pctOf('intermediate') >= 60 && pctOf('beginner') >= 60) {
          recommendedLevel = 'intermediate';
          recommendedStage = 'core_learning';
        } else if (pctOf('beginner') >= 55 || percentage >= 55) {
          recommendedLevel = 'beginner';
          recommendedStage = 'core_learning';
        } else {
          recommendedLevel = 'beginner';
          recommendedStage = 'foundation';
        }
      }

      if (state) {
        state.currentLevel = recommendedLevel;
        state.learningStage = recommendedStage;
        state.onboardingStatus = 'completed';
        state.stateVersion += 1;
        await state.save();
        await generatePersonalizedSheet(student, state, { level: recommendedLevel, stage: recommendedStage, requirePublicationGate: false });
      }
    } else if (attempt.assessmentType === 'foundation_completion' || attempt.assessmentType === 'level_promotion') {
      const targetPromo = attempt.assessmentType === 'foundation_completion' ? 'foundation' : attempt.targetLevel;
      if (passed && state) {
        const promo = await promoteStudentOnAssessmentPass(student, {
          level: targetPromo,
          assessmentId: String(attempt._id),
          expectedStateVersion: state.stateVersion,
        });
        badgeAwarded = promo.badgeAwarded;
        promotedToLevel = promo.state.currentLevel;
        recommendedLevel = promo.state.currentLevel;
        recommendedStage = promo.state.learningStage;
      } else {
        // Never demote; compute failure escalation & remedial sheet
        remediationTier = attempt.retakeNumber;
        mentorAssistanceRecommended = remediationTier >= 3;
        if (failedObjectives.length || weakTopics.length) {
          const remedialPool = sharedBankEnabled() ? await runAsPlatform(() => MasterQuestion.find({
            kind: 'programming', status: 'published', publicationState: 'approved', accessClass: 'public_practice',
            'learning.primaryTopicId': { $in: weakTopics.length ? weakTopics : ['arrays'] },
          }).limit(3).lean()) : await Question.find({
            collegeId: student.collegeId,
            status: 'published',
            isAssessmentOnly: { $ne: true },
            'learning.primaryTopicId': { $in: weakTopics.length ? weakTopics : ['arrays'] },
          }).limit(3).lean();

          const roadmap = await StudentRoadmap.findOne({ collegeId: student.collegeId, studentId: student._id });
          if (roadmap && remedialPool.length) {
            const existingIds = new Set(roadmap.assignments.map(a => String(a.questionId)));
            for (const q of remedialPool) {
              if (existingIds.has(String(q._id))) continue;
              roadmap.assignments.push({
                masterQuestionId: q.masterQuestionId || q.master?.masterQuestionId || null,
                questionId: q._id,
                questionSlug: q.slug || '',
                title: q.title,
                difficulty: q.difficulty,
                topicId: q.learning?.primaryTopicId || 'arrays',
                subtopicId: q.learning?.subtopicIds?.[0] || 'arrays.traversal',
                objectiveId: q.learning?.objectiveIds?.[0] || 'arrays.traversal.apply',
                assignmentReason: `Remedial practice (attempt #${remediationTier}) for failed objectives`,
                source: 'remedial',
                status: 'pending',
              });
              remediationAssigned++;
            }
            await roadmap.save();
          }
        }
      }
    } else if (attempt.assessmentType === 'topic_mastery' || attempt.assessmentType === 'remedial') {
      const roadmap = await StudentRoadmap.findOne({ collegeId: student.collegeId, studentId: student._id });
      if (passed && roadmap) {
        for (const item of [...attempt.mcqItems, ...attempt.codingItems]) {
          if (item.objectiveId && !roadmap.completedObjectives.includes(item.objectiveId)) {
            roadmap.completedObjectives.push(item.objectiveId);
          }
        }
        await roadmap.save();
        for (const tp of topicPerformance.values()) {
          await StudentSkillProfile.updateOne(
            { collegeId: student.collegeId, studentId: student._id, topicId: tp.topicId, subtopicId: tp.subtopicId },
            { $set: { assessmentPassed: true } }
          );
        }
      } else if (!passed) {
        remediationTier = attempt.retakeNumber;
        mentorAssistanceRecommended = remediationTier >= 3;
      }
    }

    attempt.status = isExpired ? 'expired' : 'completed';
    attempt.submittedAt = now;
    attempt.evaluation = {
      totalScore,
      maxScore,
      percentage,
      mcqScore,
      mcqMaxScore,
      codingScore,
      codingMaxScore,
      passed,
      recommendedLevel,
      recommendedStage,
      weakTopics,
      failedObjectives,
      remediationTier,
      remediationAssigned,
      badgeAwarded,
      promotedToLevel,
      mentorAssistanceRecommended,
    };
    await attempt.save();
    if (attempt.assessmentType === 'topic_mastery' && attempt.topicId) {
      // Today's mini-assessment task completes only from a finalized, server-graded attempt.
      await DailyPracticePlan.updateMany(
        { collegeId: student.collegeId, studentId: student._id, 'tasks.kind': 'assessment', 'tasks.topicId': attempt.topicId, 'tasks.status': 'pending' },
        { $set: { 'tasks.$[t].status': 'completed', 'tasks.$[t].completedAt': new Date() } },
        { arrayFilters: [{ 't.kind': 'assessment', 't.topicId': attempt.topicId, 't.status': 'pending' }] }
      ).catch(() => {});
    }
    await cacheService.delPattern(`cache:student:dash:*${student._id}*`).catch(() => {});
    return sanitizeAttemptForStudent(attempt);
  } finally {
    await cacheService.releaseLock(lockKey, lockToken);
  }
}

async function getAssessmentHistory(student) {
  const attempts = await LearningAssessmentAttempt.find({
    collegeId: student.collegeId,
    studentId: student._id,
    status: { $ne: 'active' },
  }).sort({ createdAt: -1 }).limit(25);
  return attempts.map(sanitizeAttemptForStudent);
}

module.exports = {
  ASSESSMENT_BLUEPRINTS,
  sanitizeAttemptForStudent,
  startLearningAssessment,
  getActiveAttempt,
  getAssessmentHistory,
  autosaveLearningAssessment,
  runAssessmentCodingItem,
  finalizeLearningAssessment,
  recordLearningViolation,
};
