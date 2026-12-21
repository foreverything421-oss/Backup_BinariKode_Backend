const { randomUUID } = require('node:crypto');
const { studentSections, validateMcqAnswers, gradeMcqSections, sectionResultsVisible, studentSectionResult } = require('../../../../shared/policies/assessmentSections');
const { proctoringViolation: notifyProctoringViolation } = require('../../../../shared/services/notificationEvents');
const Assessment = require('../../../../models/Assessment');
const AssessmentSession = require('../../../../models/AssessmentSession');
const AssessmentRegistration = require('../../../../models/AssessmentRegistration');
const Question = require('../../../../models/Question');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { redis, isRedisConnected } = require('../../../../shared/config/redis');

// MongoDB is the authoritative lock when Redis is offline or multiple servers handle a session.
const withSessionMutation = async (studentId, assessmentId, callback) => {
  const lockKey = `lock:assessment:submit:${assessmentId}:${studentId}`;
  const lockToken = await cacheService.acquireLock(lockKey, 300);
  if (!lockToken) throw new ApiError(409, 'An answer save or submission is being processed. Please retry.');
  const mutationToken = randomUUID();
  let claimed = false;
  let heartbeat;
  try {
    const targetSession =
      (await AssessmentSession.findOne({ assessmentId, studentId, status: SESSION_STATUS.IN_PROGRESS })
        .sort({ roundNumber: -1 })
        .select('_id')
        .lean()) ||
      (await AssessmentSession.findOne({ assessmentId, studentId })
        .sort({ roundNumber: -1 })
        .select('_id')
        .lean());
    if (!targetSession) throw new ApiError(404, 'Assessment session not found.');

    const result = await AssessmentSession.updateOne({
      _id: targetSession._id,
      $or: [{ mutationLockUntil: null }, { mutationLockUntil: { $lte: new Date() } }],
    }, { $set: { mutationToken, mutationLockUntil: new Date(Date.now() + 300000) } });
    if (!result.matchedCount) {
      throw new ApiError(409, 'An answer save or submission is being processed. Please retry.');
    }
    claimed = true;
    heartbeat = setInterval(() => {
      AssessmentSession.updateOne({ _id: targetSession._id, mutationToken }, {
        $set: { mutationLockUntil: new Date(Date.now() + 300000) },
      }).catch(() => {});
    }, 30000);
    heartbeat.unref();
    return await callback(mutationToken);
  } finally {
    clearInterval(heartbeat);
    try {
      if (claimed) await AssessmentSession.updateOne({ assessmentId, studentId, mutationToken }, {
        $set: { mutationToken: null, mutationLockUntil: null },
      });
    } finally {
      await cacheService.releaseLock(lockKey, lockToken);
    }
  }
};

const draftHashKey = (assessmentId, studentId) => `exam:drafts:${assessmentId}:${studentId}`;
const draftSyncKey = (assessmentId, studentId) => `exam:draft_sync:${assessmentId}:${studentId}`;

// Read any Redis-buffered autosaves and merge onto session.drafts in-memory (when newer)
const mergeBufferedDrafts = async (assessmentId, studentId, session) => {
  if (!isRedisConnected() || !session) return session.drafts || [];
  try {
    const rawMap = await redis.hgetall(draftHashKey(assessmentId, studentId));
    if (!rawMap || Object.keys(rawMap).length === 0) return session.drafts || [];

    const drafts = session.drafts || [];
    for (const [qId, jsonStr] of Object.entries(rawMap)) {
      let parsed;
      try {
        parsed = JSON.parse(jsonStr);
      } catch {
        continue;
      }
      if (!parsed || parsed.code === undefined) continue;
      const bufferedAt = new Date(parsed.lastSavedAt || Date.now());
      const idx = drafts.findIndex((d) => String(d.questionId?._id || d.questionId) === String(qId));
      if (idx >= 0) {
        const existingAt = drafts[idx].lastSavedAt ? new Date(drafts[idx].lastSavedAt).getTime() : 0;
        if (bufferedAt.getTime() >= existingAt) {
          drafts[idx].code = parsed.code;
          drafts[idx].language = parsed.language || drafts[idx].language || 'java';
          drafts[idx].lastSavedAt = bufferedAt;
        }
      } else {
        drafts.push({
          questionId: qId,
          code: parsed.code,
          language: parsed.language || 'java',
          lastSavedAt: bufferedAt,
        });
      }
    }
    session.drafts = drafts;
    return drafts;
  } catch {
    return session.drafts || [];
  }
};

const clearBufferedDrafts = async (assessmentId, studentId) => {
  if (!isRedisConnected()) return;
  try {
    await redis.del(draftHashKey(assessmentId, studentId), draftSyncKey(assessmentId, studentId));
  } catch {
    // ignore
  }
};
const {
  ASSESSMENT_STATUS,
  SESSION_STATUS,
  VIOLATION_TYPES,
  DIFFICULTY_POINTS,
  RESULTS_VISIBILITY,
} = require('../../../../shared/utils/constants');
const { executeCustomCode } = require('../../code-workspace/services/execution.service');
const { submitAndEvaluateCode } = require('../../submissions/services/submission.service');
const {
  isStudentEligibleForAssessment,
  buildStudentAssessmentFilter,
} = require('../../../../shared/policies/assessmentPolicy');

const findLatestSession = async (filter) => {
  const q = AssessmentSession.findOne(filter);
  return typeof q?.sort === 'function' ? q.sort({ roundNumber: -1 }) : q;
};

const listStudentAssessments = async (studentOrId, queryParams = {}) => {
  const studentId = studentOrId._id || studentOrId;
  const student = typeof studentOrId === 'object' && studentOrId._id ? studentOrId : null;

  const cacheKey = `cache:student:assessments:${student?.collegeId || 'plat'}:${studentId}`;

  return cacheService.remember(cacheKey, 20, async () => {
    const now = new Date();
    const filter = buildStudentAssessmentFilter(student);

    const assessments = await Assessment.find(filter)
      .select(
        'title description startTime endTime startMode manualStartedAt durationMinutes teacherId createdBy questions.points questionSnapshots.points sections.questions.points rounds.roundNumber rounds.title rounds.durationMinutes rounds.qualifyFromPrevious rounds.qualifiedStudentIds rounds.status rounds.startMode rounds.startTime rounds.manualStartedAt rounds.resultsReleased rounds.sections.type rounds.sections.title rounds.sections.questions.points resultsVisibility proctoringConfig registration registeredStudents audience'
      )
      .populate('teacherId', 'fullName email')
      .populate('createdBy', 'fullName email')
      .sort({ startTime: 1 })
      .lean();

    const [sessions, registrations] = await Promise.all([
      AssessmentSession.find({ studentId }).lean(),
      AssessmentRegistration.find({ studentId, status: 'registered' }).select('assessmentId').lean(),
    ]);

    const sessionsByAssessment = new Map();
    sessions.forEach((s) => {
      const aId = s.assessmentId.toString();
      if (!sessionsByAssessment.has(aId)) sessionsByAssessment.set(aId, new Map());
      sessionsByAssessment.get(aId).set(s.roundNumber || 1, s);
    });

    const registeredAssessmentIds = new Set(registrations.map((r) => r.assessmentId.toString()));

    const categorized = {
      live: [],
      upcoming: [],
      past: [],
    };

    assessments.forEach((test) => {
      // Check eligibility strictly
      if (student && !isStudentEligibleForAssessment(test, student)) {
        return;
      }

      const isRegistered =
        registeredAssessmentIds.has(test._id.toString()) ||
        test.registeredStudents?.some((r) => r.studentId.toString() === studentId.toString());

      const roundSessions = sessionsByAssessment.get(test._id.toString()) || new Map();
      const start = new Date(test.startTime);
      const end = new Date(test.endTime);

      const teacherName =
        test.teacherId?.fullName ||
        test.createdBy?.fullName ||
        'Faculty';
      const teacherEmail =
        test.teacherId?.email ||
        test.createdBy?.email ||
        null;

      const waitingManualStart = test.startMode === 'manual' && !test.manualStartedAt;
      const roundsSummary = Array.isArray(test.rounds) && test.rounds.length > 0
        ? test.rounds.map((r) => {
            const rs = roundSessions.get(r.roundNumber);
            const qCount = (r.sections || []).reduce((sum, sec) => sum + (sec.questions?.length || 0), 0);
            const qPts = (r.sections || []).reduce(
              (sum, sec) => sum + (sec.questions || []).reduce((p, q) => p + (q.points || 0), 0),
              0
            );
            return {
              roundNumber: r.roundNumber,
              title: r.title,
              durationMinutes: r.durationMinutes || test.durationMinutes,
              qualifyFromPrevious: r.qualifyFromPrevious ?? null,
              status: r.status,
              startMode: r.startMode || 'auto',
              startTime: r.startTime || null,
              manualStartedAt: r.manualStartedAt || null,
              questionCount: qCount,
              totalPoints: qPts,
              isQualified: r.roundNumber === 1 || (r.qualifiedStudentIds || []).some((id) => String(id) === String(studentId)),
              sessionStatus: rs?.status || null,
            };
          })
        : undefined;

      const activeRoundItem = roundsSummary
        ? roundsSummary.find((r) => r.status === 'active' && r.isQualified && (!r.sessionStatus || r.sessionStatus === SESSION_STATUS.IN_PROGRESS)) ||
          roundsSummary.find((r) => r.status === 'active') ||
          roundsSummary[0]
        : null;
      const session = activeRoundItem
        ? roundSessions.get(activeRoundItem.roundNumber)
        : roundSessions.get(1);

      const totalQuestionCount = roundsSummary
        ? roundsSummary.reduce((sum, r) => sum + r.questionCount, 0)
        : test.sections?.reduce((sum, section) => sum + section.questions.length, 0) ||
          test.questionSnapshots?.length ||
          test.questions?.length ||
          0;
      const totalPointsCount = roundsSummary
        ? roundsSummary.reduce((sum, r) => sum + r.totalPoints, 0)
        : test.sections?.reduce((sum, section) => sum + section.questions.reduce((points, question) => points + question.points, 0), 0) ||
          test.questionSnapshots?.reduce((sum, q) => sum + (q.points || 100), 0) ||
          test.questions?.reduce((sum, q) => sum + (q.points || 100), 0) ||
          0;

      const testItem = {
        _id: test._id,
        title: test.title,
        description: test.description,
        startTime: test.startTime,
        endTime: test.endTime,
        startMode: test.startMode || 'auto',
        manualStartedAt: test.manualStartedAt || null,
        durationMinutes: test.durationMinutes,
        teacherId: test.teacherId?._id || test.teacherId,
        teacherName,
        teacherEmail,
        createdBy: test.createdBy?._id || test.createdBy,
        creatorName: teacherName,
        questionCount: totalQuestionCount,
        totalPoints: totalPointsCount,
        rounds: roundsSummary,
        proctoringConfig: test.proctoringConfig,
        registration: test.registration,
        isRegistered: Boolean(isRegistered),
        sessionStatus: session?.status || null,
        sessionStartedAt: session?.startedAt || null,
        sessionExpiresAt: session?.expiresAt || null,
        finalScore: sectionResultsVisible(test, now, activeRoundItem?.roundNumber) ? session?.totalScore ?? null : null,
        maxScore: session?.maxScore ?? null,
      };

      const hasPendingOrActiveFutureRound = Boolean(
        roundsSummary &&
          roundsSummary.some(
            (r) =>
              (r.status === 'active' && r.isQualified && (!r.sessionStatus || r.sessionStatus === SESSION_STATUS.IN_PROGRESS)) ||
              r.status === 'pending'
          )
      );

      if (session && session.status !== SESSION_STATUS.IN_PROGRESS && !hasPendingOrActiveFutureRound) {
        categorized.past.push(testItem);
      } else if (waitingManualStart) {
        categorized.upcoming.push(testItem);
      } else if (now >= start && now <= end) {
        categorized.live.push(testItem);
      } else if (now < start) {
        categorized.upcoming.push(testItem);
      } else {
        categorized.past.push(testItem);
      }
    });

    return categorized;
  });
};

const registerForAssessment = async (userOrId, assessmentId) => {
  const studentId = userOrId._id || userOrId;
  const user = typeof userOrId === 'object' && userOrId._id ? userOrId : null;

  const assessment = await Assessment.findOne({
    _id: assessmentId,
    status: ASSESSMENT_STATUS.PUBLISHED,
  });

  if (!assessment) {
    throw new ApiError(404, 'Assessment not found or not published.');
  }

  // 1. Eligibility Check
  if (user && !isStudentEligibleForAssessment(assessment, user)) {
    throw new ApiError(403, 'You are not eligible to register for this assessment.');
  }

  const now = new Date();

  // 2. Registration Window Check
  if (now > new Date(assessment.endTime)) {
    throw new ApiError(400, 'Registration is closed as the test window has passed.');
  }

  const waitingManualStart =
    assessment.startMode === 'manual' && !assessment.manualStartedAt;
  if (now > new Date(assessment.startTime) && !assessment.registration?.allowLateRegistration && !waitingManualStart) {
    throw new ApiError(400, 'Registration is closed because the test has already started.');
  }

  if (assessment.registration?.opensAt && now < new Date(assessment.registration.opensAt)) {
    throw new ApiError(400, 'Assessment registration has not opened yet.');
  }

  if (assessment.registration?.closesAt && now > new Date(assessment.registration.closesAt)) {
    throw new ApiError(400, 'Assessment registration deadline has passed.');
  }

  // 3. Capacity Check
  if (assessment.registration?.capacity) {
    const currentRegistered = await AssessmentRegistration.countDocuments({
      assessmentId,
      status: 'registered',
    });
    if (currentRegistered >= assessment.registration.capacity) {
      throw new ApiError(400, 'Assessment registration is full. Capacity reached.');
    }
  }

  // 4. Atomic Registration in dedicated collection
  await AssessmentRegistration.findOneAndUpdate(
    {
      collegeId: assessment.collegeId,
      assessmentId: assessment._id,
      studentId,
    },
    {
      $set: {
        status: 'registered',
        registeredAt: now,
      },
    },
    { upsert: true, new: true }
  );

  // Backward compatibility for existing array
  const alreadyInArray = assessment.registeredStudents.some(
    (r) => r.studentId.toString() === studentId.toString()
  );
  if (!alreadyInArray) {
    assessment.registeredStudents.push({
      studentId,
      registeredAt: now,
    });
    await assessment.save();
  }

  await cacheService.delPattern(`cache:student:assessments:*:${studentId}`);
  await cacheService.del(`cache:teacher:assessment:${assessmentId}`);

  return {
    message: 'Registered successfully for the assessment.',
    assessmentId: assessment._id,
    startTime: assessment.startTime,
  };
};

const startAssessment = async (studentId, assessmentId, user, requestedRoundNumber = null) => {
  // Cache published assessment metadata so 500 concurrent starts share 1 DB read
  const examCacheKey = `cache:assessment:exam:${assessmentId}`;
  const assessment = await cacheService.remember(examCacheKey, 5, async () => {
    return Assessment.findOne({
      _id: assessmentId,
      status: ASSESSMENT_STATUS.PUBLISHED,
    })
      .select('-registeredStudents')
      .populate({
        path: 'questions.questionId',
        select: 'title description difficulty tags inputFormat outputFormat constraints examples starterCode',
      })
      .populate('teacherId', 'fullName email')
      .populate('createdBy', 'fullName email')
      .lean();
  });

  if (!assessment) {
    throw new ApiError(404, 'Assessment not found or not open.');
  }

  // Check student eligibility
  if (user && !isStudentEligibleForAssessment(assessment, user)) {
    throw new ApiError(403, 'You are not eligible for this assessment.');
  }

  const now = new Date();
  const start = new Date(assessment.startTime);
  const end = new Date(assessment.endTime);

  if (assessment.startMode === 'manual' && !assessment.manualStartedAt) {
    throw new ApiError(403, 'This assessment will begin when the instructor clicks Start.');
  }

  if (now < start) {
    throw new ApiError(400, `Assessment has not started yet. Starts at ${start.toLocaleString()}.`);
  }

  if (now > end) {
    throw new ApiError(400, 'Assessment time window has closed.');
  }

  const hasRounds = Array.isArray(assessment.rounds) && assessment.rounds.length > 0;
  const activeRound = hasRounds
    ? (requestedRoundNumber
        ? assessment.rounds.find((r) => r.roundNumber === Number(requestedRoundNumber))
        : assessment.rounds.find((r) => r.status === 'active') || assessment.rounds[0])
    : null;
  if (hasRounds && !activeRound) {
    throw new ApiError(404, 'Requested assessment round not found.');
  }
  if (activeRound) {
    if (activeRound.roundNumber > 1) {
      if (activeRound.status === 'pending') {
        throw new ApiError(403, `Round ${activeRound.roundNumber} has not been opened by the instructor yet.`);
      }
      const isQualified = (activeRound.qualifiedStudentIds || []).some((id) => String(id) === String(studentId));
      if (!isQualified) {
        throw new ApiError(403, `You did not qualify for Round ${activeRound.roundNumber}.`);
      }
    }
    if (activeRound.startMode === 'manual' && !activeRound.manualStartedAt) {
      throw new ApiError(403, `Round ${activeRound.roundNumber} will begin when the instructor clicks Start.`);
    }
    if (activeRound.startMode === 'auto' && activeRound.startTime && now < new Date(activeRound.startTime)) {
      throw new ApiError(400, `Round ${activeRound.roundNumber} starts at ${new Date(activeRound.startTime).toLocaleString()}.`);
    }
  }
  const activeRoundNumber = activeRound ? activeRound.roundNumber : 1;
  const effectiveSections = activeRound ? activeRound.sections : assessment.sections;
  const effectiveDuration = activeRound?.durationMinutes || assessment.durationMinutes;

  // Ensure student is registered (atomic upsert instead of mutating shared Assessment document)
  const isRegistered = Boolean(
    await AssessmentRegistration.exists({
      collegeId: assessment.collegeId,
      assessmentId: assessment._id,
      studentId,
      status: 'registered',
    })
  );

  if (assessment.registration?.required && !isRegistered) {
    throw new ApiError(403, 'Registration is required to attempt this assessment.');
  }

  if (!isRegistered) {
    await AssessmentRegistration.findOneAndUpdate(
      {
        collegeId: assessment.collegeId,
        assessmentId: assessment._id,
        studentId,
      },
      {
        $setOnInsert: {
          collegeId: assessment.collegeId,
          assessmentId: assessment._id,
          studentId,
          status: 'registered',
          registeredAt: now,
        },
      },
      { upsert: true }
    );
    // Keep backward-compatible array synced atomically without full-doc .save() VersionErrors
    await Assessment.updateOne(
      { _id: assessment._id, 'registeredStudents.studentId': { $ne: studentId } },
      { $push: { registeredStudents: { studentId, registeredAt: now } } }
    );
  }

  // Determine question items from frozen snapshots or original populated questions
  const hasSnapshots = assessment.questionSnapshots && assessment.questionSnapshots.length > 0;
  const questionList = hasSnapshots
    ? assessment.questionSnapshots.map((s) => {
        const c = s.frozenContent || {};
        return {
          _id: s.questionId,
          title: c.title || s.title,
          description: c.description || s.description,
          difficulty: c.difficulty || s.difficulty,
          tags: c.tags || s.tags,
          inputFormat: c.inputFormat || s.inputFormat,
          outputFormat: c.outputFormat || s.outputFormat,
          constraints: c.constraints || s.constraints,
          examples: c.examples || s.examples,
          starterCode: c.starterCode || s.starterCode,
          points: s.points || DIFFICULTY_POINTS[c.difficulty || s.difficulty] || 50,
        };
      })
    : (assessment.questions || []).map((item) => {
        const q = item.questionId;
        return {
          _id: q._id,
          title: q.title,
          description: q.description,
          difficulty: q.difficulty,
          tags: q.tags,
          inputFormat: q.inputFormat,
          outputFormat: q.outputFormat,
          constraints: q.constraints,
          examples: q.examples,
          starterCode: q.starterCode,
          points: item.points || DIFFICULTY_POINTS[q?.difficulty] || 50,
        };
      });

  // Check existing session first; only acquire creation lock if no session exists yet
  let session = await AssessmentSession.findOne({ assessmentId, studentId, roundNumber: activeRoundNumber });
  let startLockKey = null;
  let startLockToken = null;
  if (!session) {
    startLockKey = `lock:assessment:start:${assessmentId}:${studentId}:${activeRoundNumber}`;
    startLockToken = await cacheService.acquireLock(startLockKey, 15);
    if (!startLockToken) {
      await new Promise((r) => setTimeout(r, 250));
      session = await AssessmentSession.findOne({ assessmentId, studentId, roundNumber: activeRoundNumber });
      if (!session) throw new ApiError(409, 'Assessment is starting. Please retry.');
    }
  }
  try {
    if (!session) {
      session = await AssessmentSession.findOne({ assessmentId, studentId, roundNumber: activeRoundNumber });
    }

    if (session) {
      if (session.status !== SESSION_STATUS.IN_PROGRESS) {
        throw new ApiError(403, `Assessment already ${session.status.replace(/_/g, ' ')}.`);
      }

      // Check if expired
      if (now > new Date(session.expiresAt)) {
        session.status = SESSION_STATUS.TIMED_OUT;
        session.submittedAt = session.expiresAt;
        session.terminationReason = 'timed_out';
        await session.save();

        // Invalidate leaderboard cache and results cache so next request immediately sees latest ranking
        cacheService.del(`cache:assessment:${assessmentId}:leaderboard`).catch(() => {});
        cacheService.del(`cache:assessment:${assessmentId}:results`).catch(() => {});
        cacheService.delPattern(`cache:student:assessments:*:${session.studentId}`).catch(() => {});
        throw new ApiError(403, 'Assessment time has expired.');
      }
    } else {
      // Create new session
      const durationMs = effectiveDuration * 60 * 1000;
      const expiresAt = new Date(Math.min(now.getTime() + durationMs, end.getTime()));

      // Prepare initial drafts
      const initialDrafts = questionList.map((q) => ({
        questionId: q._id,
        code: q.starterCode?.java || '',
        language: 'java',
        lastSavedAt: now,
      }));

      const maxScore = questionList.reduce((sum, item) => sum + (item.points || 50), 0) +
        (effectiveSections || []).filter((section) => section.type === 'mcq').reduce((sum, section) => sum + section.questions.reduce((points, question) => points + question.points, 0), 0);

      session = await AssessmentSession.create({
        assessmentId,
        studentId,
        roundNumber: activeRoundNumber,
        startedAt: now,
        expiresAt,
        status: SESSION_STATUS.IN_PROGRESS,
        drafts: initialDrafts,
        warningCount: 0,
        violations: [],
        maxScore,
      });
    }
  } finally {
    if (startLockKey && startLockToken) {
      await cacheService.releaseLock(startLockKey, startLockToken);
    }
  }

  await mergeBufferedDrafts(assessmentId, studentId, session);

  // Format questions payload (hiding private test cases)
  const questionsPayload = questionList.map((q) => {
    const draft = session.drafts.find(
      (d) => d.questionId.toString() === q._id.toString()
    );

    return {
      _id: q._id,
      title: q.title,
      description: q.description,
      difficulty: q.difficulty,
      tags: q.tags,
      inputFormat: q.inputFormat,
      outputFormat: q.outputFormat,
      constraints: q.constraints,
      examples: q.examples,
      starterCode: q.starterCode,
      points: q.points,
      savedCode: draft ? draft.code : q.starterCode?.java || '',
      savedLanguage: draft ? draft.language : 'java',
    };
  });

  const teacherName =
    assessment.teacherId?.fullName ||
    assessment.createdBy?.fullName ||
    'Faculty';
  const teacherEmail =
    assessment.teacherId?.email ||
    assessment.createdBy?.email ||
    null;

  return {
    sessionId: session._id,
    assessmentId: assessment._id,
    title: assessment.title,
    durationMinutes: assessment.durationMinutes,
    teacherId: assessment.teacherId?._id || assessment.teacherId,
    teacherName,
    teacherEmail,
    createdBy: assessment.createdBy?._id || assessment.createdBy,
    creatorName: teacherName,
    startedAt: session.startedAt,
    expiresAt: session.expiresAt,
    serverTime: new Date().toISOString(),
    timeRemainingSeconds: Math.max(0, Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000)),
    warningCount: session.warningCount,
    maxWarnings: assessment.proctoringConfig?.maxWarnings ?? 2,
    proctoringConfig: assessment.proctoringConfig,
    revealFailedTestCase: Boolean(assessment.revealFailedTestCase),
    sections: effectiveSections ? studentSections(effectiveSections) : undefined,
    roundNumber: activeRoundNumber,
    roundTitle: activeRound?.title || null,
    mcqAnswers: session.mcqAnswers || [],
    questions: questionsPayload,
    questionSubmissions: (sectionResultsVisible(assessment) ? session.submissions || [] : []).map((sub) => ({
      questionId: sub.questionId,
      submissionId: sub.submissionId,
      language: sub.language,
      passedTests: sub.passedTests,
      totalTests: sub.totalTests,
      score: sub.score,
      allPassed: (sub.totalTests || 0) > 0 && sub.passedTests === sub.totalTests,
    })),
  };
};

const getAssessmentQuestionPool = async (assessment) => {
  const hasSnapshots = assessment.questionSnapshots && assessment.questionSnapshots.length > 0;
  if (hasSnapshots) {
    return assessment.questionSnapshots.map((s) => ({
      ...(s.frozenContent || {}),
      questionId: s.questionId,
      points: s.points,
      difficulty: s.frozenContent?.difficulty || s.difficulty,
      testCases: s.frozenContent?.testCases || s.testCases,
    }));
  }
  return (assessment.questions || []).map((item) => ({
    ...(item.questionId?.toObject ? item.questionId.toObject() : item.questionId),
    questionId: item.questionId?._id || item.questionId,
    points: item.points,
  }));
};

const resolveAssessmentTargetQuestion = async (assessment, questionId) => {
  const pool = await getAssessmentQuestionPool(assessment);
  const found = pool.find((q) => String(q.questionId || q._id) === String(questionId));
  if (!found) {
    throw new ApiError(404, 'Question does not belong to this assessment.');
  }
  if (!found.testCases || found.testCases.length === 0) {
    const dbQ = await Question.findById(questionId).lean();
    if (dbQ) {
      return { ...dbQ, ...found, testCases: dbQ.testCases, examples: dbQ.examples };
    }
  }
  return found;
};

const runAssessmentQuestionSample = async (
  studentId,
  assessmentId,
  questionId,
  { sourceCode, language = 'java', customInput = '', customMode = false, testCases }
) => {
  const session = await findLatestSession({ assessmentId, studentId });
  if (!session) {
    throw new ApiError(404, 'Active assessment session not found.');
  }
  if (session.status !== SESSION_STATUS.IN_PROGRESS) {
    throw new ApiError(403, 'Session is no longer active.');
  }
  if (new Date() > new Date(session.expiresAt)) {
    throw new ApiError(403, 'Assessment time has expired.');
  }

  const assessment = await Assessment.findById(assessmentId).populate('questions.questionId').lean();
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found.');
  }

  const targetQuestion = await resolveAssessmentTargetQuestion(assessment, questionId);

  return executeCustomCode(questionId, {
    sourceCode,
    language,
    customInput,
    customMode,
    testCases,
    questionOverride: targetQuestion,
    sampleOnly: true,
  });
};

const evaluateAssessmentQuestionCode = async (
  studentId,
  assessmentId,
  questionId,
  user,
  { sourceCode, language = 'java' },
  mutationToken
) => {
  if (!sourceCode || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code cannot be empty.');
  }

  const session = await findLatestSession({ assessmentId, studentId });
  if (!session) {
    throw new ApiError(404, 'Active assessment session not found.');
  }
  if (session.status !== SESSION_STATUS.IN_PROGRESS) {
    throw new ApiError(403, 'Session is no longer active.');
  }
  const now = new Date();
  if (now > new Date(session.expiresAt)) {
    throw new ApiError(403, 'Assessment time has expired.');
  }

  const assessment = await Assessment.findById(assessmentId).populate('questions.questionId').lean();
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found.');
  }

  const targetQuestion = await resolveAssessmentTargetQuestion(assessment, questionId);

  // Merge any Redis-buffered drafts before updating this question
  await mergeBufferedDrafts(assessmentId, studentId, session);

  // Persist latest draft for this question cleanly
  const draftIdx = session.drafts.findIndex(
    (d) => d.questionId.toString() === questionId.toString()
  );
  if (draftIdx >= 0) {
    session.drafts[draftIdx].code = sourceCode;
    session.drafts[draftIdx].language = language || session.drafts[draftIdx].language || 'java';
    session.drafts[draftIdx].lastSavedAt = now;
  } else {
    session.drafts.push({
      questionId,
      code: sourceCode,
      language: language || 'java',
      lastSavedAt: now,
    });
  }

  // Evaluate against all test cases (hidden I/O is stripped unless revealFailedTestCase is enabled)
  const evalRes = await submitAndEvaluateCode(questionId, user, {
    sourceCode,
    language,
    questionOverride: targetQuestion,
    revealFailedTestCase: Boolean(assessment.revealFailedTestCase),
  });

  const maxQuestionPoints =
    targetQuestion.points || DIFFICULTY_POINTS[targetQuestion.difficulty] || 50;
  const passed = evalRes.passedTests ?? evalRes.evaluation?.passedTests ?? 0;
  const total =
    evalRes.totalTests ??
    evalRes.evaluation?.totalTests ??
    (targetQuestion.testCases ? targetQuestion.testCases.length : 0);
  const questionScore = total > 0 ? Math.round((passed / total) * maxQuestionPoints) : 0;

  const entry = {
    questionId,
    submissionId: evalRes.submissionId || evalRes._id || null,
    sourceCode,
    language,
    passedTests: passed,
    totalTests: total,
    score: questionScore,
  };

  const existingSubIdx = (session.submissions || []).findIndex(
    (s) => s.questionId.toString() === questionId.toString()
  );
  if (existingSubIdx >= 0) {
    session.submissions[existingSubIdx] = entry;
  } else {
    session.submissions.push(entry);
  }

  session.$where = { mutationToken };
  session.totalScore = (session.submissions || []).reduce((sum, s) => sum + (s.score || 0), 0);
  await session.save();

  cacheService.del(`cache:assessment:${assessmentId}:results`).catch(() => {});

  return {
    submissionId: entry.submissionId,
    questionId,
    status: evalRes.status,
    passedTests: passed,
    totalTests: total,
    allPassed: total > 0 && passed === total,
    score: questionScore,
    maxQuestionPoints,
    executionTimeMs: evalRes.executionTimeMs,
    testResults: evalRes.testResults || [],
    firstFailedTest: evalRes.firstFailedTest || null,
    errorMessage: evalRes.errorMessage || null,
  };
};

const submitAssessmentQuestionCode = (studentId, assessmentId, questionId, user, payload) =>
  withSessionMutation(studentId, assessmentId, (mutationToken) => evaluateAssessmentQuestionCode(studentId, assessmentId, questionId, user, payload, mutationToken));

const autosaveDraftUnlocked = async (studentId, assessmentId, { questionId, code, language, selectedOptionIds }, mutationToken) => {
  if (selectedOptionIds !== undefined) {
    const [assessment, session] = await Promise.all([
      Assessment.findById(assessmentId).select('sections rounds').lean(),
      findLatestSession({ assessmentId, studentId }),
    ]);
    if (!assessment) throw new ApiError(404, 'Assessment not found.');
    if (!session) throw new ApiError(404, 'Assessment session not found.');
    if (session.status !== SESSION_STATUS.IN_PROGRESS || Date.now() >= new Date(session.expiresAt).getTime()) {
      throw new ApiError(403, 'Cannot save answers after the session ends.');
    }
    const activeRound = Array.isArray(assessment.rounds)
      ? assessment.rounds.find((r) => r.roundNumber === (session.roundNumber || 1))
      : null;
    const effectiveSections = activeRound ? activeRound.sections : assessment.sections;
    const [answer] = validateMcqAnswers(effectiveSections, [{ questionId, selectedOptionIds }]);
    // Conditional update prevents a concurrent termination from accepting a late answer.
    const answers = (session.mcqAnswers || []).filter((item) => item.questionId !== questionId);
    answers.push({ ...answer, lastSavedAt: new Date() });
    const result = await AssessmentSession.updateOne({
      _id: session._id, mutationToken, status: SESSION_STATUS.IN_PROGRESS, expiresAt: { $gt: new Date() },
    }, { $set: { mcqAnswers: answers } });
    if (!result.matchedCount) throw new ApiError(403, 'Session ended before the answer was saved.');
    return { success: true, savedAt: new Date() };
  }

  if (!questionId) {
    throw new ApiError(400, 'questionId is required.');
  }

  const assessment = await Assessment.findById(assessmentId).select('questions questionSnapshots.questionId rounds.sections').lean();
  const hasQuestion =
    (assessment?.questions || []).some((question) => String(question.questionId) === String(questionId)) ||
    (assessment?.rounds || []).some((r) =>
      (r.sections || []).some((s) => s.type === 'programming' && (s.questions || []).some((q) => String(q.questionId) === String(questionId)))
    );
  if (!assessment || !hasQuestion) {
    throw new ApiError(400, 'Question does not belong to this assessment.');
  }

  // Buffer in Redis when connected and flush to MongoDB at most every 30s per student
  if (isRedisConnected()) {
    try {
      const sessionMeta = await AssessmentSession.findOne({ assessmentId, studentId }).sort({ roundNumber: -1 })
        .select('status expiresAt')
        .lean();
      if (!sessionMeta) {
        throw new ApiError(404, 'Active assessment session not found.');
      }
      if (sessionMeta.status !== SESSION_STATUS.IN_PROGRESS) {
        throw new ApiError(403, 'Cannot autosave. Session is no longer in progress.');
      }
      const now = new Date();
      if (now > new Date(sessionMeta.expiresAt)) {
        await AssessmentSession.updateOne(
          { assessmentId, studentId, status: SESSION_STATUS.IN_PROGRESS },
          { $set: { status: SESSION_STATUS.TIMED_OUT, submittedAt: sessionMeta.expiresAt, terminationReason: 'timed_out' } }
        );
        cacheService.del(`cache:assessment:${assessmentId}:leaderboard`).catch(() => {});
        cacheService.del(`cache:assessment:${assessmentId}:results`).catch(() => {});
        cacheService.delPattern(`cache:student:assessments:*:${studentId}`).catch(() => {});
        throw new ApiError(403, 'Session expired.');
      }

      const hKey = draftHashKey(assessmentId, studentId);
      await redis.hset(
        hKey,
        String(questionId),
        JSON.stringify({
          questionId: String(questionId),
          code: code !== undefined ? code : '',
          language: language || 'java',
          lastSavedAt: now.toISOString(),
        })
      );
      await redis.expire(hKey, 7200);

      // Flush to MongoDB once every 30s (throttle key)
      const shouldFlush = await redis.set(draftSyncKey(assessmentId, studentId), '1', 'EX', 30, 'NX');
      if (shouldFlush === 'OK') {
        const sessionDoc = await AssessmentSession.findOne({ assessmentId, studentId }).sort({ roundNumber: -1 });
        if (sessionDoc && sessionDoc.status === SESSION_STATUS.IN_PROGRESS) {
          await mergeBufferedDrafts(assessmentId, studentId, sessionDoc);
          sessionDoc.$where = { mutationToken };
          await sessionDoc.save();
        }
      }
      return { success: true, savedAt: now };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      // On transient Redis error, fall through to direct MongoDB save
    }
  }

  const session = await findLatestSession({ assessmentId, studentId });
  if (!session) {
    throw new ApiError(404, 'Active assessment session not found.');
  }

  if (session.status !== SESSION_STATUS.IN_PROGRESS) {
    throw new ApiError(403, 'Cannot autosave. Session is no longer in progress.');
  }

  const now = new Date();
  if (now > new Date(session.expiresAt)) {
    session.status = SESSION_STATUS.TIMED_OUT;
    session.submittedAt = session.expiresAt;
    session.terminationReason = 'timed_out';
    session.$where = { mutationToken };
    await session.save();

    // Invalidate leaderboard cache and results cache so next request immediately sees latest ranking
    cacheService.del(`cache:assessment:${assessmentId}:leaderboard`).catch(() => {});
    cacheService.del(`cache:assessment:${assessmentId}:results`).catch(() => {});
    cacheService.delPattern(`cache:student:assessments:*:${session.studentId}`).catch(() => {});
    throw new ApiError(403, 'Session expired.');
  }

  // Update or insert draft
  const draftIndex = session.drafts.findIndex(
    (d) => d.questionId.toString() === questionId.toString()
  );

  if (draftIndex >= 0) {
    session.drafts[draftIndex].code = code !== undefined ? code : session.drafts[draftIndex].code;
    session.drafts[draftIndex].language = language || session.drafts[draftIndex].language || 'java';
    session.drafts[draftIndex].lastSavedAt = now;
  } else {
    session.drafts.push({
      questionId,
      code: code || '',
      language: language || 'java',
      lastSavedAt: now,
    });
  }

  session.$where = { mutationToken };
  await session.save();
  return { success: true, savedAt: now };
};

const autosaveDraft = (studentId, assessmentId, payload) =>
  withSessionMutation(studentId, assessmentId, (mutationToken) => autosaveDraftUnlocked(studentId, assessmentId, payload, mutationToken));

const recordViolationUnlocked = async (studentId, assessmentId, { type }, mutationToken) => {
  const validTypes = Object.values(VIOLATION_TYPES);
  if (!validTypes.includes(type)) {
    throw new ApiError(400, `Invalid violation type: ${type}`);
  }

  // Atomic $inc: parallel violation requests each get their own strike instead of overwriting one another
  const session = await AssessmentSession.findOneAndUpdate(
    { assessmentId, studentId, status: SESSION_STATUS.IN_PROGRESS },
    { $inc: { warningCount: 1 } },
    { returnDocument: 'after' }
  );
  if (!session) {
    const finished = await AssessmentSession.findOne({ assessmentId, studentId }).sort({ roundNumber: -1 }).select('status warningCount').lean();
    if (!finished) {
      throw new ApiError(404, 'Session not found.');
    }
    return {
      status: finished.status,
      warningCount: finished.warningCount,
      isTerminated: true,
    };
  }

  const assessment = await Assessment.findById(assessmentId);
  const maxWarnings = assessment?.proctoringConfig?.maxWarnings ?? 2;

  const strikeNumber = session.warningCount;
  session.violations.push({
    type,
    timestamp: new Date(),
    strikeNumber,
  });

  let isTerminated = false;
  // If strikes exceed max allowed (e.g. 2 warnings -> strike 3 terminates)
  if (strikeNumber > maxWarnings && assessment?.proctoringConfig?.autoSubmitOnViolations) {
    session.status = SESSION_STATUS.TERMINATED_PROCTOR;
    session.terminationReason = `proctoring_limit_reached (${type})`;
    session.submittedAt = new Date();
    isTerminated = true;
  }

  session.$where = { mutationToken };
  await session.save();

  notifyProctoringViolation({ assessment, session, studentId, type, strikeNumber, terminated: isTerminated });

  // Invalidate leaderboard cache and results cache so next request immediately sees latest ranking
  cacheService.del(`cache:assessment:${assessmentId}:leaderboard`).catch(() => {});
  cacheService.del(`cache:assessment:${assessmentId}:results`).catch(() => {});
  cacheService.delPattern(`cache:student:assessments:*:${session.studentId}`).catch(() => {});

  return {
    status: session.status,
    warningCount: session.warningCount,
    maxWarnings,
    isTerminated,
    violationType: type,
  };
};

const recordViolation = async (studentId, assessmentId, payload, user) => {
  const result = await withSessionMutation(studentId, assessmentId, (mutationToken) => recordViolationUnlocked(studentId, assessmentId, payload, mutationToken));
  if (result.isTerminated && user) {
    await submitAssessment(studentId, assessmentId, user, { reason: 'proctoring_limit_reached' });
  }
  return result;
};

const submitAssessment = (studentId, assessmentId, user, payload) =>
  withSessionMutation(studentId, assessmentId, async (mutationToken) => {
    const result = await evaluateAndSubmitAssessment(studentId, assessmentId, user, payload || {}, mutationToken);
    const assessment = await Assessment.findById(assessmentId).select('sections resultsVisibility endTime').lean();
    return assessment ? studentSectionResult(assessment, result) : result;
  });

const evaluateAndSubmitAssessment = async (studentId, assessmentId, user, { finalCodes, reason, finalMcqAnswers }, mutationToken) => {
  const session = await findLatestSession({ assessmentId, studentId });
  if (!session) {
    throw new ApiError(404, 'Assessment session not found.');
  }

  if (session.evaluatedAt || (session.status !== SESSION_STATUS.IN_PROGRESS && session.status !== SESSION_STATUS.TERMINATED_PROCTOR && session.status !== SESSION_STATUS.TIMED_OUT)) {
    return {
      message: 'Assessment already submitted.',
      status: session.status, terminationReason: session.terminationReason,
      totalScore: session.totalScore, maxScore: session.maxScore,
      submittedAt: session.submittedAt, submissions: session.submissions || [],
      mcqResults: session.mcqResults || [],
    };
  }

  const assessment = await Assessment.findById(assessmentId).populate('questions.questionId');
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found.');
  }

  const now = new Date();
  const expiresAtMs = new Date(session.expiresAt).getTime();
  const graceWindowMs = 15000; // 15s network clock tolerance only

  // Already evaluated terminated session guard (prevent duplicate evaluation runs)
  if (
    !assessment.sections &&
    session.status === SESSION_STATUS.TERMINATED_PROCTOR &&
    session.submissions &&
    session.submissions.length > 0 &&
    session.submittedAt
  ) {
    return {
      message: 'Assessment already evaluated.',
      status: session.status,
      terminationReason: session.terminationReason,
      totalScore: session.totalScore,
      maxScore: session.maxScore,
      submittedAt: session.submittedAt,
      submissions: session.submissions,
    };
  }

  // Ensure any Redis-buffered autosaves are merged before finalCodes and final evaluation
  await mergeBufferedDrafts(assessmentId, studentId, session);

  // Build valid question ID allowlist for this assessment
  const validQuestionIds = new Set(
    (assessment.questionSnapshots && assessment.questionSnapshots.length > 0
      ? assessment.questionSnapshots.map((s) => s.questionId.toString())
      : (assessment.questions || []).map((q) => (q.questionId?._id || q.questionId).toString()))
  );

  // Merge finalCodes ONLY if session was active and within expiry + short network grace
  if (
    Array.isArray(finalCodes) &&
    session.status === SESSION_STATUS.IN_PROGRESS &&
    now.getTime() <= expiresAtMs + graceWindowMs
  ) {
    finalCodes.forEach((fc) => {
      if (!fc?.questionId || !validQuestionIds.has(fc.questionId.toString())) return;
      const idx = session.drafts.findIndex(
        (d) => d.questionId.toString() === fc.questionId.toString()
      );
      if (idx >= 0) {
        if (fc.sourceCode !== undefined) {
          session.drafts[idx].code = fc.sourceCode;
        }
        session.drafts[idx].language = fc.language || session.drafts[idx].language;
        session.drafts[idx].lastSavedAt = now;
      } else {
        session.drafts.push({
          questionId: fc.questionId,
          code: fc.sourceCode !== undefined ? fc.sourceCode : '',
          language: fc.language || 'java',
          lastSavedAt: now,
        });
      }
    });
  }

  const activeRound = Array.isArray(assessment.rounds)
    ? assessment.rounds.find((r) => r.roundNumber === (session.roundNumber || 1))
    : null;
  const effectiveSections = activeRound ? activeRound.sections : assessment.sections;

  if (finalMcqAnswers !== undefined && session.status === SESSION_STATUS.IN_PROGRESS && now.getTime() <= expiresAtMs) {
    const answers = validateMcqAnswers(effectiveSections, finalMcqAnswers);
    const merged = new Map((session.mcqAnswers || []).map((answer) => [answer.questionId, answer]));
    answers.forEach((answer) => merged.set(answer.questionId, { ...answer, lastSavedAt: now }));
    session.mcqAnswers = [...merged.values()];
  }

  // Clamp effective submission timestamp so late/reopen submissions never inflate duration
  const clampedSubmittedAt = now.getTime() > expiresAtMs ? new Date(expiresAtMs) : now;

  // Set termination status & timestamp
  const strikesExceeded = session.warningCount > (assessment.proctoringConfig?.maxWarnings ?? 2);
  if ((reason === 'proctoring_limit_reached' && strikesExceeded) || session.status === SESSION_STATUS.TERMINATED_PROCTOR) {
    session.status = SESSION_STATUS.TERMINATED_PROCTOR;
    session.terminationReason = session.terminationReason || 'proctoring_limit_reached';
    session.submittedAt = session.submittedAt
      ? new Date(Math.min(new Date(session.submittedAt).getTime(), expiresAtMs))
      : clampedSubmittedAt;
  } else if (session.status === SESSION_STATUS.TIMED_OUT || now.getTime() > expiresAtMs || (reason === 'timed_out' && now.getTime() >= expiresAtMs - graceWindowMs)) {
    session.status = SESSION_STATUS.TIMED_OUT;
    session.terminationReason = 'timed_out';
    session.submittedAt = new Date(expiresAtMs);
  } else {
    session.status = SESSION_STATUS.SUBMITTED;
    session.terminationReason = 'voluntary_submit';
    session.submittedAt = clampedSubmittedAt;
  }

  // Evaluate each question draft
  let totalScore = 0;
  const submissionsList = [];

  const roundProgIds = activeRound
    ? new Set(
        (activeRound.sections || [])
          .filter((s) => s.type === 'programming')
          .flatMap((s) => s.questions.map((q) => String(q.questionId)))
      )
    : null;

  const hasSnapshots = assessment.questionSnapshots && assessment.questionSnapshots.length > 0;
  const allQuestions = hasSnapshots
    ? assessment.questionSnapshots.map((s) => ({
        ...(s.frozenContent || {}),
        questionId: s.questionId,
        points: s.points,
        difficulty: s.frozenContent?.difficulty || s.difficulty,
        testCases: s.frozenContent?.testCases || s.testCases,
      }))
    : (assessment.questions || []).map((item) => ({
        ...(item.questionId?.toObject ? item.questionId.toObject() : item.questionId),
        questionId: item.questionId?._id || item.questionId,
        points: item.points,
      }));
  const questionsToEvaluate = roundProgIds
    ? allQuestions.filter((q) => roundProgIds.has(String(q.questionId)))
    : allQuestions;

  // Questions are judged concurrently (each judge run is independent), so submit time no longer grows with the question count
  const evaluated = await Promise.all(questionsToEvaluate.map(async (q) => {
    const qId = q.questionId || q._id;
    let targetQuestion = q;
    if (!targetQuestion.testCases || targetQuestion.testCases.length === 0) {
      const dbQ = await Question.findById(qId).lean();
      if (dbQ) {
        targetQuestion = { ...dbQ, ...q, testCases: dbQ.testCases };
      }
    }
    const maxQuestionPoints = targetQuestion.points || DIFFICULTY_POINTS[targetQuestion.difficulty] || 50;
    const draft = session.drafts.find((d) => d.questionId.toString() === qId.toString());
    const sourceCode = draft?.code || '';
    const language = draft?.language || 'java';
    const previous = (session.submissions || []).find((s) => s.questionId.toString() === qId.toString());
    const previousEntry = previous?.toObject ? previous.toObject() : previous;

    if (previousEntry && previousEntry.sourceCode === sourceCode && previousEntry.language === language) {
      // Same code was already judged during the exam: reuse that result instead of running it again
      return { score: previousEntry.score || 0, entry: previousEntry };
    } else if (sourceCode.trim()) {
      try {
        const evalRes = await submitAndEvaluateCode(qId, user, {
          sourceCode,
          language,
          questionOverride: targetQuestion,
        });

        const passed = evalRes.passedTests ?? evalRes.evaluation?.passedTests ?? 0;
        const total = evalRes.totalTests ?? evalRes.evaluation?.totalTests ?? (targetQuestion.testCases ? targetQuestion.testCases.length : 0);
        const questionScore = total > 0 ? Math.round((passed / total) * maxQuestionPoints) : 0;
        return { score: questionScore, entry: {
          questionId: qId,
          submissionId: evalRes.submissionId || evalRes._id || null,
          sourceCode,
          language,
          passedTests: passed,
          totalTests: total,
          score: questionScore,
        } };
      } catch (err) {
        // Judge/quota failure: keep the score the student already earned for this question, if any
        return { score: previousEntry?.score || 0, entry:
          previousEntry || {
            questionId: qId,
            sourceCode,
            language,
            passedTests: 0,
            totalTests: targetQuestion.testCases?.length || 0,
            score: 0,
          } };
      }
    } else {
      return { score: 0, entry: {
        questionId: qId,
        sourceCode: '',
        language: 'java',
        passedTests: 0,
        totalTests: targetQuestion.testCases?.length || 0,
        score: 0,
      } };
    }
  }));
  evaluated.forEach((r) => { totalScore += r.score; submissionsList.push(r.entry); });


  session.submissions = submissionsList;
  session.mcqResults = gradeMcqSections(effectiveSections, session.mcqAnswers || []);
  session.totalScore = totalScore + session.mcqResults.reduce((sum, result) => sum + result.score, 0);
  session.maxScore = questionsToEvaluate.reduce(
    (sum, item) => sum + (item.points || DIFFICULTY_POINTS[item.difficulty] || 50),
    0
  );

  session.maxScore += session.mcqResults.reduce((sum, result) => sum + result.maxScore, 0);

  session.evaluatedAt = new Date();
  const savedSession = await AssessmentSession.findOneAndUpdate(
    { _id: session._id, mutationToken },
    {
      $set: {
        drafts: session.drafts,
        mcqAnswers: session.mcqAnswers,
        mcqResults: session.mcqResults,
        status: session.status,
        terminationReason: session.terminationReason,
        submittedAt: session.submittedAt,
        submissions: session.submissions,
        totalScore: session.totalScore,
        maxScore: session.maxScore,
        evaluatedAt: session.evaluatedAt,
      },
    },
    { returnDocument: 'after' }
  );
  if (!savedSession) {
    throw new ApiError(409, 'Submission could not be finalized due to a concurrent update. Please retry.');
  }
  clearBufferedDrafts(assessmentId, studentId).catch(() => {});

  // Invalidate leaderboard cache, results cache, and student assessments list before returning
  await Promise.all([
    cacheService.del(`cache:assessment:${assessmentId}:leaderboard`),
    cacheService.del(`cache:assessment:${assessmentId}:results`),
    cacheService.delPattern(`cache:student:assessments:*:${session.studentId}`),
    cacheService.delPattern(`cache:student:dash:*${session.studentId}*`),
  ]).catch(() => {});

  return {
    message: 'Assessment submitted successfully.',
    status: session.status,
    terminationReason: session.terminationReason,
    totalScore: session.totalScore,
    maxScore: session.maxScore,
    submittedAt: session.submittedAt,
    submissions: session.submissions,
    mcqResults: session.mcqResults,
  };
};

const getAssessmentLeaderboard = async (assessmentId, userOrId) => {
  const currentUserId = userOrId?._id || userOrId;
  const caller = typeof userOrId === 'object' && userOrId !== null ? userOrId : null;

  // Enforce resultsVisibility & student eligibility outside cache
  const visibilityDoc = await Assessment.findById(assessmentId)
    .select('collegeId resultsVisibility endTime audience departmentId rounds.roundNumber rounds.resultsReleased')
    .lean();
  if (!visibilityDoc) {
    throw new ApiError(404, 'Assessment not found.');
  }

  const anyRoundReleased = Array.isArray(visibilityDoc.rounds) && visibilityDoc.rounds.some((r) => r.resultsReleased);
  if (caller && caller.role === 'student') {
    if (!isStudentEligibleForAssessment(visibilityDoc, caller)) {
      throw new ApiError(403, 'You do not have permission to view this leaderboard.');
    }
    const vis = visibilityDoc.resultsVisibility || RESULTS_VISIBILITY.IMMEDIATE;
    if (!anyRoundReleased) {
      if (vis === RESULTS_VISIBILITY.MANUAL) {
        throw new ApiError(403, 'Leaderboard results have not been released yet.');
      }
      if (vis === RESULTS_VISIBILITY.AFTER_END && new Date() < new Date(visibilityDoc.endTime)) {
        throw new ApiError(403, 'Leaderboard will be available once the assessment window ends.');
      }
    }
  }

  const cacheKey = `cache:assessment:${assessmentId}:leaderboard`;

  const rawData = await cacheService.remember(cacheKey, 15, async () => {
    const assessment = await Assessment.findById(assessmentId).lean();
    if (!assessment) {
      throw new ApiError(404, 'Assessment not found.');
    }

    // Find all finished or evaluated sessions for this assessment
    const sessions = await AssessmentSession.find({
      assessmentId,
      status: {
        $in: [
          SESSION_STATUS.SUBMITTED,
          SESSION_STATUS.TIMED_OUT,
          SESSION_STATUS.TERMINATED_PROCTOR,
        ],
      },
    })
      .populate('studentId', 'fullName name username rollNumber avatar')
      .lean();

    // Compute metrics and sort: totalScore DESC, timeTakenSeconds ASC, submittedAt ASC
    const ranked = sessions
      .map((s) => {
        const student = s.studentId || {};
        const startTime = new Date(s.startedAt).getTime();
        const expiresMs = new Date(s.expiresAt).getTime();
        const rawEnd = new Date(s.submittedAt || s.expiresAt).getTime();
        const endTime = Math.min(rawEnd, expiresMs);
        const timeTakenSeconds = Math.max(0, Math.floor((endTime - startTime) / 1000));
        const questionsSolved = [...(s.submissions || []), ...(s.mcqResults || [])].filter((sub) => (sub.score || 0) > 0).length;
        const roundNum = s.roundNumber || 1;
        const roundDoc = Array.isArray(assessment.rounds)
          ? assessment.rounds.find((r) => r.roundNumber === roundNum)
          : null;
        const effectiveSections = roundDoc ? roundDoc.sections : assessment.sections;
        const totalQuestions = effectiveSections?.reduce((sum, section) => sum + section.questions.length, 0) || (s.submissions || []).length || (assessment.questions || []).length;

        return {
          sessionId: s._id,
          roundNumber: roundNum,
          studentId: student._id,
          studentName: student.fullName
            ? (student.rollNumber ? `${student.fullName} (${student.rollNumber})` : student.fullName)
            : student.name || student.username || 'Anonymous Student',
          avatar: student.avatar || null,
          totalScore: s.totalScore || 0,
          maxScore: s.maxScore || 100,
          questionsSolved,
          totalQuestions,
          timeTakenSeconds,
          submittedAt: s.submittedAt || s.expiresAt,
          status: s.status,
        };
      })
      .sort((a, b) => {
        // 1. Total score descending
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }
        // 2. Time taken ascending (faster completion ranks higher)
        if (a.timeTakenSeconds !== b.timeTakenSeconds) {
          return a.timeTakenSeconds - b.timeTakenSeconds;
        }
        // 3. Earliest submission timestamp ascending
        return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      });

    // Assign ranks
    const leaderboard = ranked.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));

    return {
      assessmentId: assessment._id,
      title: assessment.title,
      durationMinutes: assessment.durationMinutes,
      rounds: Array.isArray(assessment.rounds) && assessment.rounds.length > 0
        ? assessment.rounds.map((r) => ({ roundNumber: r.roundNumber, title: r.title, status: r.status }))
        : undefined,
      totalParticipants: leaderboard.length,
      leaderboard,
    };
  });

  const now = new Date();
  const visibleEntries = caller && caller.role === 'student' && Array.isArray(rawData.rounds) && rawData.rounds.length > 0
    ? (rawData.leaderboard || []).filter((entry) => sectionResultsVisible(visibilityDoc, now, entry.roundNumber || 1))
    : (rawData.leaderboard || []);

  // Dynamically set isCurrentUser for the requesting user
  const leaderboardWithCurrentUser = visibleEntries.map((entry) => ({
    ...entry,
    isCurrentUser: currentUserId ? entry.studentId?.toString() === currentUserId.toString() : false,
  }));

  return {
    ...rawData,
    totalParticipants: leaderboardWithCurrentUser.length,
    leaderboard: leaderboardWithCurrentUser,
  };
};

const getStudentSession = async (studentId, assessmentId) => {
  const assessment = await Assessment.findById(assessmentId).select('startTime sections resultsVisibility endTime').lean();
  if (!assessment || new Date() < new Date(assessment.startTime)) {
    return null;
  }

  const session = await AssessmentSession.findOne({ assessmentId, studentId })
    .populate('drafts.questionId', 'title difficulty')
    .lean();

  if (!session) {
    return null;
  }

  await mergeBufferedDrafts(assessmentId, studentId, session);

  const now = new Date();
  const timeRemainingSeconds = Math.max(
    0,
    Math.floor((new Date(session.expiresAt).getTime() - now.getTime()) / 1000)
  );

  return {
    ...studentSectionResult(assessment, session),
    serverTime: now.toISOString(),
    timeRemainingSeconds,
  };
};

module.exports = {
  listStudentAssessments,
  registerForAssessment,
  startAssessment,
  autosaveDraft,
  runAssessmentQuestionSample,
  submitAssessmentQuestionCode,
  recordViolation,
  submitAssessment,
  getStudentSession,
  getAssessmentLeaderboard,
};
