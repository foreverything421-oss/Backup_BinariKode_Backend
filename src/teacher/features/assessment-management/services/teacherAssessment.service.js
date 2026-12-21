const { normalizeSections, normalizeRounds, sectionScores } = require('../../../../shared/policies/assessmentSections');
const Assessment = require('../../../../models/Assessment');
const AssessmentSession = require('../../../../models/AssessmentSession');
const Question = require('../../../../models/Question');
const MasterQuestion = require('../../../../models/MasterQuestion');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { sharedBankEnabled, isGlobalPublic } = require('../../../../shared/services/questionResolver');
const Department = require('../../../../models/Department');
const User = require('../../../../models/User');
const AuditLog = require('../../../../models/AuditLog');
require('../../../../models/College');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { escapeRegExp } = require('../../../../shared/utils/regex');
const { ASSESSMENT_STATUS, SESSION_STATUS, DIFFICULTY_POINTS } = require('../../../../shared/utils/constants');

const buildScopedAssessmentQuery = (user, assessmentId) => {
  const query = { _id: assessmentId };
  if (user.role === 'super_admin') {
    return query;
  }
  if (user.role === 'college_admin' || user.role === 'admin') {
    if (user.collegeId) query.collegeId = user.collegeId;
    return query;
  }
  if (user.role === 'hod') {
    if (user.collegeId) query.collegeId = user.collegeId;
    if (user.departmentId) {
      query.$or = [{ departmentId: user.departmentId }, { teacherId: user._id }];
    } else {
      query.teacherId = user._id;
    }
    return query;
  }
  query.teacherId = user._id;
  if (user.collegeId) query.collegeId = user.collegeId;
  return query;
};

const buildSnapshotsForQuestions = async (questions, collegeId) => {
  const formattedQuestions = [];
  const questionSnapshots = [];
  const seen = new Set();
  if (!Array.isArray(questions) || questions.length === 0) {
    return { formattedQuestions, questionSnapshots };
  }
  for (const q of questions) {
    const qId = String(q.questionId || q._id);
    if (seen.has(qId)) continue;
    seen.add(qId);
    let exists = await Question.findById(qId);
    let global = false;
    if (!exists && sharedBankEnabled()) {
      exists = await runAsPlatform(() => MasterQuestion.findById(qId));
      global = Boolean(exists);
      if (global && !isGlobalPublic(exists)) {
        throw new ApiError(403, 'Global question is not public practice content.');
      }
    }
    if (!exists) {
      throw new ApiError(400, `Question with ID ${qId} does not exist.`);
    }
    if (collegeId && exists.collegeId && exists.collegeId.toString() !== collegeId.toString()) {
      throw new ApiError(403, 'Unauthorized question selection: Question belongs to another college.');
    }
    const points =
      q.points !== undefined && !isNaN(parseInt(q.points, 10))
        ? parseInt(q.points, 10)
        : DIFFICULTY_POINTS[exists.difficulty] || 50;
    formattedQuestions.push({ questionId: qId, points });
    questionSnapshots.push({
      questionId: exists._id,
      questionRef: global
        ? {
            kind: 'global',
            masterQuestionId: exists.masterQuestionId,
            version: exists.version,
            contentHash: exists.contentHash,
            testSuiteHash: exists.testSuiteHash,
          }
        : { kind: 'faculty', facultyQuestionId: exists._id, version: exists.version || 1 },
      version: exists.version || 1,
      points,
      frozenContent: global
        ? (() => {
            const frozen = exists.toObject();
            delete frozen.referenceSolutions;
            return frozen;
          })()
        : exists.toObject(),
    });
  }
  return { formattedQuestions, questionSnapshots };
};

const { assessmentAssigned: notifyAssessmentAssigned } = require('../../../../shared/services/notificationEvents');

const createAssessment = async (userOrId, data) => {
  const userId = userOrId._id || userOrId;
  const userRole = userOrId.role || 'teacher';
  const userDept = userOrId.departmentId || null;
  const teachingDepts = (userOrId.teachingDepartmentIds || []).map((d) => d.toString());

  const {
    title,
    description,
    startTime,
    endTime,
    durationMinutes,
    questions: legacyQuestions,
    proctoringConfig,
    audience,
    registration,
    resultsVisibility,
    status,
  } = data;

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new ApiError(400, 'Invalid start or end time format.');
  }

  if (start >= end) {
    throw new ApiError(400, 'End time must be after start time.');
  }

  if (!durationMinutes || durationMinutes < 5) {
    throw new ApiError(400, 'Duration must be at least 5 minutes.');
  }

  const windowMs = end.getTime() - start.getTime();
  if (!data.rounds && durationMinutes * 60 * 1000 > windowMs) {
    throw new ApiError(400, 'Test duration cannot exceed the scheduled time window.');
  }

  // Validate audience rules based on creator role and normalize sections
  let audienceConfig = audience || { scope: 'college' };
  if (Array.isArray(audienceConfig.sections)) {
    audienceConfig = {
      ...audienceConfig,
      sections: audienceConfig.sections.map((s) => String(s).trim().toUpperCase()).filter(Boolean),
    };
  }
  if (userRole === 'teacher' && audienceConfig.scope === 'departments') {
    const allowed = [userDept ? userDept.toString() : null, ...teachingDepts].filter(Boolean);
    const requestedDepts = (audienceConfig.departmentIds || []).map((d) => d.toString());
    const unauthorizedDept = requestedDepts.find((d) => !allowed.includes(d));
    if (unauthorizedDept) {
      throw new ApiError(
        403,
        `You cannot target department ${unauthorizedDept} as you are not assigned to it.`
      );
    }
  }

  const rounds = data.rounds === undefined ? undefined : normalizeRounds(data.rounds);
  const sections = rounds
    ? rounds[0].sections
    : data.sections === undefined
      ? undefined
      : normalizeSections(data.sections);
  if ((sections || rounds) && legacyQuestions !== undefined) {
    throw new ApiError(400, 'Send sections/rounds or questions, not both.');
  }
  const questions = rounds
    ? rounds.flatMap((r) => r.sections.filter((s) => s.type === 'programming').flatMap((s) => s.questions))
    : sections
      ? sections.filter((section) => section.type === 'programming').flatMap((section) => section.questions)
      : legacyQuestions;

  // Validate questions exist and build frozen snapshots
  const { formattedQuestions, questionSnapshots } = await buildSnapshotsForQuestions(questions, userOrId.collegeId);

  const startMode = data.startMode === 'manual' ? 'manual' : 'auto';
  const parsedDuration = parseInt(durationMinutes, 10);
  const totalDuration = rounds
    ? rounds.reduce((sum, r) => sum + (r.durationMinutes || parsedDuration || 60), 0)
    : parsedDuration;
  if (rounds) {
    for (const r of rounds) {
      const rDur = r.durationMinutes || parsedDuration || 60;
      if (rDur * 60 * 1000 > windowMs) {
        throw new ApiError(400, `Round ${r.roundNumber} duration cannot exceed the scheduled time window.`);
      }
    }
  }

  const created = await Assessment.create({
    collegeId: userOrId.collegeId || null,
    title,
    description: description || '',
    teacherId: userId,
    createdBy: userId,
    departmentId: userDept,
    startTime: start,
    endTime: end,
    startMode,
    manualStartedAt: null,
    durationMinutes: totalDuration,
    sections,
    rounds,
    questions: formattedQuestions,
    questionSnapshots,
    audience: audienceConfig,
    registration: {
      ...(registration || { required: false }),
      allowLateRegistration: Boolean(registration?.allowLateRegistration),
    },
    resultsVisibility: resultsVisibility || 'after_end',
    revealFailedTestCase: Boolean(data.revealFailedTestCase),
    proctoringConfig: {
      maxWarnings: proctoringConfig?.maxWarnings !== undefined ? parseInt(proctoringConfig.maxWarnings, 10) : 2,
      forceFullscreen: proctoringConfig?.forceFullscreen !== undefined ? Boolean(proctoringConfig.forceFullscreen) : true,
      disableCopyPaste: proctoringConfig?.disableCopyPaste !== undefined ? Boolean(proctoringConfig.disableCopyPaste) : true,
      autoSubmitOnViolations: proctoringConfig?.autoSubmitOnViolations !== undefined ? Boolean(proctoringConfig.autoSubmitOnViolations) : true,
    },
    status: status || ASSESSMENT_STATUS.PUBLISHED,
  });

  await cacheService.delPattern('cache:assessments:list:*');
  await cacheService.delPattern('cache:student:assessments:*');
  notifyAssessmentAssigned(created);
  return created;
};

const listTeacherAssessments = async (userOrId, queryParams = {}) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const { status, search, departmentId, teacherId } = queryParams;

  const user =
    typeof userOrId === 'object' && userOrId !== null
      ? userOrId
      : { _id: userOrId, role: 'teacher' };

  const cacheKey = `cache:assessments:list:${user.collegeId || 'plat'}:${user._id}:${page}:${limit}:${status || 'all'}:${search || ''}:${departmentId || ''}:${teacherId || ''}:${queryParams.collegeId || ''}`;

  return cacheService.remember(cacheKey, 30, async () => {
    const query = {};

    // Role-based scoping
    if (user.role === 'super_admin') {
      if (queryParams.collegeId) query.collegeId = queryParams.collegeId;
      if (departmentId) query.departmentId = departmentId;
      if (teacherId) query.teacherId = teacherId;
    } else if (user.role === 'college_admin' || user.role === 'admin') {
      if (user.collegeId) query.collegeId = user.collegeId;
      if (departmentId) query.departmentId = departmentId;
      if (teacherId) query.teacherId = teacherId;
    } else if (user.role === 'hod') {
      if (user.collegeId) query.collegeId = user.collegeId;
      if (user.departmentId) {
        query.$or = [
          { departmentId: user.departmentId },
          { teacherId: user._id },
        ];
      } else {
        query.teacherId = user._id;
      }
      if (teacherId && user.departmentId) {
        query.teacherId = teacherId;
      }
    } else {
      // Regular teacher sees only their assessments
      query.teacherId = user._id;
    }

    if (status) {
      query.status = status;
    } else {
      query.status = { $ne: ASSESSMENT_STATUS.ARCHIVED };
    }

    if (search) {
      query.title = { $regex: escapeRegExp(String(search)), $options: 'i' };
    }

    const [assessments, total] = await Promise.all([
      Assessment.find(query)
        .select('-questionSnapshots') // hidden test cases stay server-side; also keeps the cached list small
        .populate('questions.questionId', 'title difficulty')
        .populate('teacherId', 'fullName email role avatar')
        .populate('departmentId', 'name code')
        .populate('collegeId', 'name code slug')
        .sort({ startTime: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Assessment.countDocuments(query),
    ]);

    // Single batch aggregation for session counts (eliminates N+1 loop)
    const assessmentIds = assessments.map((a) => a._id);
    const sessionStats = await AssessmentSession.aggregate([
      { $match: { assessmentId: { $in: assessmentIds } } },
      {
        $group: {
          _id: '$assessmentId',
          sessionCount: { $sum: 1 },
          completedCount: {
            $sum: {
              $cond: [
                { $in: ['$status', ['submitted', 'terminated_proctor', 'timed_out']] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const statsMap = {};
    sessionStats.forEach((s) => {
      statsMap[s._id.toString()] = {
        sessionCount: s.sessionCount || 0,
        completedCount: s.completedCount || 0,
      };
    });

    const now = new Date();
    const enriched = assessments.map((test) => {
      const stat = statsMap[test._id.toString()] || { sessionCount: 0, completedCount: 0 };
      let liveStatus = 'upcoming';
      if (test.status === ASSESSMENT_STATUS.DRAFT) {
        liveStatus = 'draft';
      } else if (now >= new Date(test.startTime) && now <= new Date(test.endTime)) {
        liveStatus = 'live';
      } else if (now > new Date(test.endTime)) {
        liveStatus = 'completed';
      }

      return {
        ...test,
        registeredCount: test.registeredStudents?.length || 0,
        sessionCount: stat.sessionCount,
        completedCount: stat.completedCount,
        liveStatus,
      };
    });

    return {
      assessments: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  });
};

const getTeacherAssessmentById = async (userOrId, assessmentId) => {
  const user =
    typeof userOrId === 'object' && userOrId !== null
      ? userOrId
      : { _id: userOrId, role: 'teacher' };

  // Enforce authorization strictly BEFORE reading cache
  const query = buildScopedAssessmentQuery(user, assessmentId);
  const authorizedDoc = await Assessment.exists(query);
  if (!authorizedDoc) {
    throw new ApiError(404, 'Assessment not found.');
  }

  const cacheKey = `cache:teacher:assessment:${assessmentId}`;
  return cacheService.remember(cacheKey, 30, async () => {
    const assessment = await Assessment.findOne(query)
      .select('-questionSnapshots')
      .populate('teacherId', 'fullName email role avatar')
      .populate('departmentId', 'name code')
      .populate('registeredStudents.studentId', 'fullName email rollNumber passingYear section')
      .lean();

    if (!assessment) {
      throw new ApiError(404, 'Assessment not found.');
    }
    const ids = (assessment.questions || []).map(item => item.questionId).filter(Boolean);
    if (ids.length) {
      const [tenantQuestions, globalQuestions] = await Promise.all([
        Question.find({ _id: { $in: ids } }).select('title difficulty tags createdBy').lean(),
        runAsPlatform(() => MasterQuestion.find({ _id: { $in: ids } })
          .select('masterQuestionId title difficulty tags').lean()),
      ]);
      const byId = new Map([...tenantQuestions, ...globalQuestions].map(item => [String(item._id), item]));
      assessment.questions = assessment.questions.map(item => ({ ...item,
        questionId: byId.get(String(item.questionId)) || item.questionId }));
    }

    const sessionStats = await AssessmentSession.aggregate([
      { $match: { assessmentId: assessment._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      assessment,
      sessionStats,
    };
  });
};

const updateTeacherAssessment = async (userOrId, assessmentId, updateData) => {
  const user =
    typeof userOrId === 'object' && userOrId !== null
      ? userOrId
      : { _id: userOrId, role: 'teacher' };

  const query = { _id: assessmentId };

  if (user.role === 'super_admin') {
    // Unrestricted
  } else if (user.role === 'college_admin' || user.role === 'admin') {
    if (user.collegeId) query.collegeId = user.collegeId;
  } else if (user.role === 'hod') {
    if (user.collegeId) query.collegeId = user.collegeId;
    if (user.departmentId) {
      query.$or = [
        { departmentId: user.departmentId },
        { teacherId: user._id },
      ];
    } else {
      query.teacherId = user._id;
    }
  } else {
    query.teacherId = user._id;
  }

  const assessment = await Assessment.findOne(query);
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found.');
  }

  updateData = { ...updateData };
  // A form can update result release without changing frozen content or scheduling.
  if (assessment.sections && updateData.sections !== undefined) {
    const currentSections = normalizeSections(assessment.sections.map((section) => ({
      ...section.toObject(),
      questions: section.questions.map((question) => ({ ...question.toObject(), questionId: question.questionId?.toString() })),
    })));
    if (JSON.stringify(normalizeSections(updateData.sections)) === JSON.stringify(currentSections)) delete updateData.sections;
    if (updateData.startTime !== undefined && new Date(updateData.startTime).getTime() === new Date(assessment.startTime).getTime()) delete updateData.startTime;
    if (updateData.durationMinutes === assessment.durationMinutes) delete updateData.durationMinutes;
  }

  if (updateData.sections !== undefined && updateData.questions !== undefined) {
    throw new ApiError(400, 'Send sections or questions, not both.');
  }
  const nextSections = updateData.sections === undefined ? assessment.sections : normalizeSections(updateData.sections);
  if (assessment.sections && updateData.questions !== undefined) {
    throw new ApiError(400, 'Update programming questions through their sections.');
  }
  if (updateData.sections !== undefined) {
    if (await AssessmentSession.exists({ assessmentId: assessment._id })) {
      throw new ApiError(400, 'Cannot modify sections after a student has started.');
    }
    updateData = {
      ...updateData,
      sections: nextSections,
      questions: nextSections.filter((section) => section.type === 'programming').flatMap((section) => section.questions),
    };
  }

  const now = new Date();
  const isLive = now >= new Date(assessment.startTime) && now <= new Date(assessment.endTime);

  if (isLive) {
    const startChanged =
      updateData.startTime !== undefined &&
      Math.abs(new Date(updateData.startTime).getTime() - new Date(assessment.startTime).getTime()) > 60000;
    const durationChanged =
      !updateData.rounds &&
      updateData.durationMinutes !== undefined &&
      Number(updateData.durationMinutes) !== Number(assessment.durationMinutes);
    const sectionsChanged =
      !updateData.rounds &&
      updateData.sections !== undefined &&
      JSON.stringify(updateData.sections) !== JSON.stringify(assessment.sections || []);
    const questionsChanged =
      !updateData.rounds &&
      !assessment.sections &&
      updateData.questions !== undefined &&
      JSON.stringify(updateData.questions.map((q) => ({ questionId: String(q.questionId || q._id), points: q.points }))) !==
        JSON.stringify((assessment.questions || []).map((q) => ({ questionId: String(q.questionId), points: q.points })));

    if (startChanged || durationChanged || sectionsChanged || questionsChanged) {
      throw new ApiError(
        400,
        'Cannot modify questions, start time, or duration while test is live. You may only extend the end time.'
      );
    }
  }

  const allowedFields = [
    'title',
    'description',
    'startTime',
    'endTime',
    'startMode',
    'durationMinutes',
    'questions',
    'sections',
    'rounds',
    'proctoringConfig',
    'audience',
    'registration',
    'resultsVisibility',
    'revealFailedTestCase',
    'status',
  ];

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      if (field === 'questions' && Array.isArray(updateData.questions)) {
        const { formattedQuestions, questionSnapshots } = await buildSnapshotsForQuestions(updateData.questions, user.collegeId);
        assessment.questions = formattedQuestions;
        assessment.questionSnapshots = questionSnapshots;
      } else if (field === 'rounds' && Array.isArray(updateData.rounds)) {
        const normalizedRounds = normalizeRounds(updateData.rounds);
        const allProg = normalizedRounds.flatMap((r) =>
          r.sections.filter((s) => s.type === 'programming').flatMap((s) => s.questions)
        );
        const { formattedQuestions, questionSnapshots } = await buildSnapshotsForQuestions(allProg, user.collegeId);
        assessment.rounds = normalizedRounds;
        assessment.sections = normalizedRounds[0].sections;
        assessment.questions = formattedQuestions;
        assessment.questionSnapshots = questionSnapshots;
      } else if (field === 'sections' && Array.isArray(updateData.sections) && !updateData.rounds) {
        const normalizedSections = normalizeSections(updateData.sections);
        const allProg = normalizedSections.filter((s) => s.type === 'programming').flatMap((s) => s.questions);
        const { formattedQuestions, questionSnapshots } = await buildSnapshotsForQuestions(allProg, user.collegeId);
        assessment.sections = normalizedSections;
        assessment.questions = formattedQuestions;
        assessment.questionSnapshots = questionSnapshots;
      } else if (field === 'startMode') {
        assessment.startMode = updateData.startMode === 'manual' ? 'manual' : 'auto';
      } else if (field === 'proctoringConfig' && typeof updateData.proctoringConfig === 'object' && updateData.proctoringConfig !== null) {
        const existingConfig = assessment.proctoringConfig?.toObject
          ? assessment.proctoringConfig.toObject()
          : assessment.proctoringConfig || {};
        assessment.proctoringConfig = {
          ...existingConfig,
          ...updateData.proctoringConfig,
        };
      } else if (field === 'audience' && typeof updateData.audience === 'object' && updateData.audience !== null) {
        const nextAudience = { ...updateData.audience };
        if (Array.isArray(nextAudience.sections)) {
          nextAudience.sections = nextAudience.sections.map((s) => String(s).trim().toUpperCase()).filter(Boolean);
        }
        assessment.audience = nextAudience;
      } else if (field === 'revealFailedTestCase') {
        assessment.revealFailedTestCase = Boolean(updateData[field]);
      } else {
        assessment[field] = updateData[field];
      }
    }
  }

  // Re-validate timing consistency after any updates
  const updatedStart = new Date(assessment.startTime);
  const updatedEnd = new Date(assessment.endTime);
  if (isNaN(updatedStart.getTime()) || isNaN(updatedEnd.getTime()) || updatedStart >= updatedEnd) {
    throw new ApiError(400, 'End time must be after start time.');
  }
  if (Array.isArray(assessment.rounds) && assessment.rounds.length > 0) {
    assessment.durationMinutes = assessment.rounds.reduce(
      (sum, r) => sum + (r.durationMinutes || assessment.durationMinutes || 60),
      0
    );
  }
  const updatedWindowMs = updatedEnd.getTime() - updatedStart.getTime();
  if (!assessment.durationMinutes || assessment.durationMinutes < 5) {
    throw new ApiError(400, 'Duration must be at least 5 minutes.');
  }
  if (Array.isArray(assessment.rounds) && assessment.rounds.length > 0) {
    for (const r of assessment.rounds) {
      const rDur = r.durationMinutes || 60;
      if (rDur * 60 * 1000 > updatedWindowMs) {
        throw new ApiError(400, `Round ${r.roundNumber} duration cannot exceed the scheduled time window.`);
      }
    }
  } else if (assessment.durationMinutes * 60 * 1000 > updatedWindowMs) {
    throw new ApiError(400, 'Test duration cannot exceed the scheduled time window.');
  }

  await assessment.save();
  await Promise.all([
    cacheService.del([
      `cache:teacher:assessment:${assessmentId}`,
      `cache:assessment:${assessmentId}:results`,
      `cache:assessment:exam:${assessmentId}`,
    ]),
    cacheService.delPattern('cache:assessments:list:*'),
    cacheService.delPattern('cache:student:assessments:*'),
  ]);
  notifyAssessmentAssigned(assessment); // idempotent: only the first publish notifies
  return assessment;
};

const deleteTeacherAssessment = async (userOrId, assessmentId) => {
  const user =
    typeof userOrId === 'object' && userOrId !== null
      ? userOrId
      : { _id: userOrId, role: 'teacher' };

  const query = { _id: assessmentId };

  if (user.role === 'super_admin') {
    // Unrestricted
  } else if (user.role === 'college_admin' || user.role === 'admin') {
    if (user.collegeId) query.collegeId = user.collegeId;
  } else if (user.role === 'hod') {
    if (user.collegeId) query.collegeId = user.collegeId;
    if (user.departmentId) {
      query.$or = [
        { departmentId: user.departmentId },
        { teacherId: user._id },
      ];
    } else {
      query.teacherId = user._id;
    }
  } else {
    query.teacherId = user._id;
  }

  const assessment = await Assessment.findOne(query);
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found.');
  }

  // Soft delete by archiving
  assessment.status = ASSESSMENT_STATUS.ARCHIVED;
  await assessment.save();
  await Promise.all([
    cacheService.del([
      `cache:teacher:assessment:${assessmentId}`,
      `cache:assessment:${assessmentId}:results`,
      `cache:assessment:exam:${assessmentId}`,
    ]),
    cacheService.delPattern('cache:assessments:list:*'),
    cacheService.delPattern('cache:student:assessments:*'),
  ]);
  return { message: 'Assessment archived successfully.' };
};

const getAssessmentResults = async (userOrId, assessmentId) => {
  const user =
    typeof userOrId === 'object' && userOrId !== null
      ? userOrId
      : { _id: userOrId, role: 'teacher' };

  // Enforce authorization strictly BEFORE cache read
  const query = buildScopedAssessmentQuery(user, assessmentId);
  const authorizedDoc = await Assessment.exists(query);
  if (!authorizedDoc) {
    throw new ApiError(404, 'Assessment not found.');
  }

  const cacheKey = `cache:assessment:${assessmentId}:results`;
  const data = await cacheService.remember(cacheKey, 30, async () => {
    const assessment = await Assessment.findOne(query)
      .select('-questionSnapshots')
      .populate('teacherId', 'fullName email role avatar')
      .populate('departmentId', 'name code')
      .lean();

    if (!assessment) {
      throw new ApiError(404, 'Assessment not found.');
    }
    const resultIds = (assessment.questions || []).map(item => item.questionId).filter(Boolean);
    if (resultIds.length) {
      const [tenantQuestions, globalQuestions] = await Promise.all([
        Question.find({ _id: { $in: resultIds } }).select('title difficulty').lean(),
        runAsPlatform(() => MasterQuestion.find({ _id: { $in: resultIds } })
          .select('masterQuestionId title difficulty').lean()),
      ]);
      const byId = new Map([...tenantQuestions, ...globalQuestions].map(item => [String(item._id), item]));
      assessment.questions = assessment.questions.map(item => ({ ...item,
        questionId: byId.get(String(item.questionId)) || item.questionId }));
    }

    const sessions = await AssessmentSession.find({ assessmentId })
      .populate('studentId', 'fullName email rollNumber passingYear section')
      .sort({ totalScore: -1, submittedAt: 1 })
      .lean();

    const finishedRanked = sessions
      .filter((s) => s.status !== SESSION_STATUS.IN_PROGRESS)
      .map((s) => {
        const startTime = new Date(s.startedAt).getTime();
        const expiresMs = new Date(s.expiresAt).getTime();
        const rawEnd = new Date(s.submittedAt || s.expiresAt).getTime();
        const endTime = Math.min(rawEnd, expiresMs);
        return {
          id: s._id.toString(),
          totalScore: s.totalScore || 0,
          timeTakenSeconds: Math.max(0, Math.floor((endTime - startTime) / 1000)),
          endTime,
        };
      })
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        if (a.timeTakenSeconds !== b.timeTakenSeconds) return a.timeTakenSeconds - b.timeTakenSeconds;
        return a.endTime - b.endTime;
      });
    const rankMap = new Map(finishedRanked.map((item, i) => [item.id, i + 1]));

    return {
      assessment,
      results: sessions.map((s, idx) => {
        const startTime = new Date(s.startedAt).getTime();
        const expiresMs = new Date(s.expiresAt).getTime();
        const rawEnd = new Date(s.submittedAt || s.expiresAt).getTime();
        const endTime = Math.min(rawEnd, expiresMs);
        const timeTakenSeconds = Math.max(0, Math.floor((endTime - startTime) / 1000));
        const roundNum = s.roundNumber || 1;
        const roundSections = Array.isArray(assessment.rounds)
          ? assessment.rounds.find((r) => r.roundNumber === roundNum)?.sections || assessment.sections
          : assessment.sections;
        return {
          rank: rankMap.get(s._id.toString()) || null,
          auditOrder: idx + 1,
          sessionId: s._id,
          roundNumber: roundNum,
          student: s.studentId,
          startedAt: s.startedAt,
          submittedAt: s.submittedAt,
          expiresAt: s.expiresAt,
          timeTakenSeconds,
          status: s.status,
          terminationReason: s.terminationReason,
          warningCount: s.warningCount,
          violations: s.violations || [],
          totalScore: s.totalScore,
          maxScore: s.maxScore,
          submissions: s.submissions || [],
          mcqResults: s.mcqResults || [],
          sectionResults: sectionScores(roundSections, s.submissions, s.mcqResults),
          draftsCount: s.drafts?.length || 0,
        };
      }),
    };
  });

  return {
    ...data,
    serverTime: new Date().toISOString(),
  };
};

/**
 * Un-terminates a student's terminated assessment session during the active exam window.
 * Strictly restricted to the HOD (of the department / test) or the teacher who created the assessment.
 */
const unterminateStudentSession = async (userOrId, assessmentId, sessionId) => {
  const user =
    typeof userOrId === 'object' && userOrId !== null
      ? userOrId
      : { _id: userOrId, role: 'teacher' };

  if (!['hod', 'teacher', 'college_admin', 'admin', 'super_admin'].includes(user.role)) {
    throw new ApiError(403, 'Only the HOD, organisation admin, or creating teacher can un-terminate a student attempt.');
  }

  const query = { _id: assessmentId };
  if (user.collegeId) query.collegeId = user.collegeId;

  if (['college_admin', 'admin', 'super_admin'].includes(user.role)) {
    // Scoped by collegeId above
  } else if (user.role === 'hod') {
    if (user.departmentId) {
      query.$or = [{ departmentId: user.departmentId }, { teacherId: user._id }];
    } else {
      query.teacherId = user._id;
    }
  } else {
    // Teacher: must be the creator of this assessment
    query.teacherId = user._id;
  }

  const assessment = await Assessment.findOne(query).lean();
  if (!assessment) {
    throw new ApiError(403, 'Assessment not found or you do not have permission to un-terminate students for this assessment.');
  }

  const now = new Date();
  const start = new Date(assessment.startTime);
  const end = new Date(assessment.endTime);
  if (now < start || now > end) {
    throw new ApiError(400, 'Un-terminate is only available during the live assessment window.');
  }

  const session = await AssessmentSession.findOne({ _id: sessionId, assessmentId });
  if (!session) {
    throw new ApiError(404, 'Student assessment session not found.');
  }

  const maxWarnings = assessment.proctoringConfig?.maxWarnings ?? 2;
  const hasExceededWarnings = session.status === SESSION_STATUS.IN_PROGRESS && (session.warningCount || 0) > maxWarnings;
  if (session.status !== SESSION_STATUS.TERMINATED_PROCTOR && !hasExceededWarnings) {
    throw new ApiError(400, 'Only proctoring-terminated or strike-locked sessions can be un-terminated.');
  }

  // Refund the duration spent terminated so the student receives their remaining exam time, capped at assessment.endTime
  const pausedMs = session.submittedAt ? Math.max(0, now.getTime() - new Date(session.submittedAt).getTime()) : 0;
  const candidateExpiresMs = Math.max(
    now.getTime() + 60 * 1000, // ensure at least 1 minute to re-enter if still within exam window
    new Date(session.expiresAt).getTime() + pausedMs
  );
  const newExpiresAt = new Date(Math.min(end.getTime(), candidateExpiresMs));

  session.status = SESSION_STATUS.IN_PROGRESS;
  session.terminationReason = null;
  session.submittedAt = null;
  session.evaluatedAt = null;
  session.mcqResults = [];
  session.warningCount = 0;
  session.expiresAt = newExpiresAt;
  await session.save();

  await AuditLog.create({
    collegeId: assessment.collegeId || user.collegeId || null,
    actorId: user._id,
    actorRole: user.role,
    action: 'assessment_session_unterminated',
    targetType: 'AssessmentSession',
    targetId: session._id,
    meta: {
      assessmentId: assessment._id,
      studentId: session.studentId,
      newExpiresAt,
    },
  }).catch(() => {});

  cacheService.del(`cache:assessment:${assessmentId}:results`).catch(() => {});
  cacheService.del(`cache:assessment:${assessmentId}:leaderboard`).catch(() => {});
  cacheService.delPattern(`cache:student:assessments:*:${session.studentId}`).catch(() => {});

  return {
    message: 'Student session un-terminated successfully. The student can now resume the assessment.',
    sessionId: session._id,
    status: session.status,
    expiresAt: session.expiresAt,
  };
};

const getAudienceOptions = async (userOrId) => {
  const user = typeof userOrId === 'object' && userOrId !== null ? userOrId : { _id: userOrId };
  const collegeId = user.collegeId;
  const userRole = user.role || 'teacher';

  const deptFilter = { isActive: { $ne: false } };
  if (collegeId) deptFilter.collegeId = collegeId;

  let departments = await Department.find(deptFilter).select('name code').sort({ name: 1 }).lean();

  if (userRole === 'teacher') {
    const allowedIds = new Set(
      [user.departmentId, ...(user.teachingDepartmentIds || [])].filter(Boolean).map((id) => id.toString())
    );
    if (allowedIds.size > 0) {
      departments = departments.filter((d) => allowedIds.has(d._id.toString()));
    }
  }

  const studentMatch = {
    role: 'student',
    isActive: { $ne: false },
    isEmailVerified: true,
  };
  if (collegeId) studentMatch.collegeId = collegeId;

  const groupedCohort = await User.aggregate([
    { $match: studentMatch },
    {
      $group: {
        _id: {
          departmentId: '$departmentId',
          passingYear: '$passingYear',
        },
        sections: { $addToSet: '$section' },
      },
    },
  ]);

  const yearSet = new Set();
  const sectionSet = new Set();
  const yearsByDepartment = {};
  const sectionsByDeptYear = {};

  for (const row of groupedCohort) {
    const deptKey = row._id.departmentId ? row._id.departmentId.toString() : 'none';
    const yr = Number(row._id.passingYear);
    const cleanSections = (row.sections || [])
      .map((s) => (s ? String(s).trim().toUpperCase() : ''))
      .filter(Boolean);

    if (!isNaN(yr) && yr > 2000) {
      yearSet.add(yr);
      if (!yearsByDepartment[deptKey]) yearsByDepartment[deptKey] = new Set();
      yearsByDepartment[deptKey].add(yr);

      const dyKey = `${deptKey}:${yr}`;
      if (!sectionsByDeptYear[dyKey]) sectionsByDeptYear[dyKey] = new Set();
      cleanSections.forEach((sec) => sectionsByDeptYear[dyKey].add(sec));
    }

    const dAllKey = `${deptKey}:all`;
    if (!sectionsByDeptYear[dAllKey]) sectionsByDeptYear[dAllKey] = new Set();
    cleanSections.forEach((sec) => {
      sectionSet.add(sec);
      sectionsByDeptYear[dAllKey].add(sec);
    });
  }

  const serializedYearsByDept = {};
  for (const [k, s] of Object.entries(yearsByDepartment)) {
    serializedYearsByDept[k] = Array.from(s).sort((a, b) => a - b);
  }

  const serializedSectionsByDeptYear = {};
  for (const [k, s] of Object.entries(sectionsByDeptYear)) {
    serializedSectionsByDeptYear[k] = Array.from(s).sort();
  }

  return {
    departments,
    passingYears: Array.from(yearSet).sort((a, b) => a - b),
    sections: Array.from(sectionSet).sort(),
    yearsByDepartment: serializedYearsByDept,
    sectionsByDeptYear: serializedSectionsByDeptYear,
  };
};

const startAssessmentNow = async (userOrId, assessmentId) => {
  const userId = userOrId._id || userOrId;
  const user = userOrId._id ? userOrId : await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found.');

  const assessment = await Assessment.findOne(buildScopedAssessmentQuery(user, assessmentId));
  if (!assessment) throw new ApiError(404, 'Assessment not found or access denied.');

  const now = new Date();
  const minEndTime = new Date(now.getTime() + (assessment.durationMinutes || 60) * 60 * 1000);
  assessment.manualStartedAt = now;
  assessment.startTime = now;
  if (!assessment.endTime || new Date(assessment.endTime) < minEndTime) {
    assessment.endTime = minEndTime;
  }
  if (assessment.status === ASSESSMENT_STATUS.DRAFT) {
    assessment.status = ASSESSMENT_STATUS.PUBLISHED;
  }
  if (Array.isArray(assessment.rounds) && assessment.rounds.length > 0) {
    if (!assessment.rounds.some((r) => r.status === 'active')) {
      assessment.rounds[0].status = 'active';
    }
    assessment.rounds[0].manualStartedAt = now;
  }

  await assessment.save();
  await Promise.all([
    cacheService.del([
      `cache:teacher:assessment:${assessmentId}`,
      `cache:assessment:${assessmentId}:results`,
      `cache:assessment:exam:${assessmentId}`,
    ]),
    cacheService.delPattern('cache:assessments:list:*'),
    cacheService.delPattern('cache:student:assessments:*'),
  ]);
  notifyAssessmentAssigned(assessment);
  return assessment;
};

const advanceRound = async (userOrId, assessmentId, targetRoundNumber, body = {}) => {
  const userId = userOrId._id || userOrId;
  const user = userOrId._id ? userOrId : await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found.');

  const assessment = await Assessment.findOne(buildScopedAssessmentQuery(user, assessmentId));
  if (!assessment) throw new ApiError(404, 'Assessment not found or access denied.');
  if (!Array.isArray(assessment.rounds) || assessment.rounds.length === 0) {
    throw new ApiError(400, 'This assessment does not have rounds configured.');
  }

  const targetNum = Number(targetRoundNumber);
  const targetRound = assessment.rounds.find((r) => r.roundNumber === targetNum);
  if (!targetRound) throw new ApiError(404, `Round ${targetRoundNumber} not found.`);

  if (Array.isArray(body.studentIds)) {
    targetRound.qualifiedStudentIds = body.studentIds;
    if (!body.releaseResults && !body.startNow) {
      assessment.rounds.forEach((r) => {
        if (r.roundNumber < targetNum && r.status === 'active') r.status = 'completed';
      });
    }
  } else if (targetNum > 1) {
    const prevRoundNum = targetNum - 1;
    assessment.rounds.forEach((r) => {
      if (r.roundNumber < targetNum && r.status === 'active') r.status = 'completed';
    });

    const limit = Math.max(1, Number(body.qualifyCount) || targetRound.qualifyFromPrevious || 10);
    const sessions = await AssessmentSession.find({
      assessmentId: assessment._id,
      roundNumber: prevRoundNum,
      status: { $ne: SESSION_STATUS.IN_PROGRESS },
    })
      .sort({ totalScore: -1, submittedAt: 1 })
      .limit(limit)
      .select('studentId')
      .lean();

    targetRound.qualifiedStudentIds = sessions.map((s) => s.studentId);
    if (body.qualifyCount) targetRound.qualifyFromPrevious = limit;
  }

  if (body.releaseResults !== undefined) {
    targetRound.resultsReleased = Boolean(body.releaseResults);
  } else {
    targetRound.status = 'active';
    if (body.startNow) {
      targetRound.manualStartedAt = new Date();
    }
  }
  await assessment.save();
  await Promise.all([
    cacheService.del([
      `cache:teacher:assessment:${assessmentId}`,
      `cache:assessment:${assessmentId}:results`,
      `cache:assessment:${assessmentId}:leaderboard`,
      `cache:assessment:exam:${assessmentId}`,
    ]),
    cacheService.delPattern('cache:assessments:list:*'),
    cacheService.delPattern('cache:student:assessments:*'),
  ]);
  return {
    roundNumber: targetRound.roundNumber,
    qualifiedCount: targetRound.qualifiedStudentIds.length,
    qualifiedStudentIds: targetRound.qualifiedStudentIds,
    status: targetRound.status,
    resultsReleased: Boolean(targetRound.resultsReleased),
  };
};

module.exports = {
  getAudienceOptions,
  createAssessment,
  listTeacherAssessments,
  getTeacherAssessmentById,
  updateTeacherAssessment,
  deleteTeacherAssessment,
  getAssessmentResults,
  unterminateStudentSession,
  startAssessmentNow,
  advanceRound,
};
