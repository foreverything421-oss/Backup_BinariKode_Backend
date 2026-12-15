const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const { saveOnboardingChoice, saveTargetCompanies } = require('../services/learningState.service');
const {
  generatePersonalizedSheet,
  generateOrGetDailyPlan,
  getStudentLearningDashboard,
  enrichDailyPlanWithCompanies,
  LEARNING_ROLLOUT_ENABLED,
} = require('../services/learningPipeline.service');
const RevisionSchedule = require('../models/RevisionSchedule');
const LearningLesson = require('../../../../models/LearningLesson');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const ApiError = require('../../../../shared/utils/ApiError');
const MasterQuestion = require('../../../../models/MasterQuestion');
const StudentLearningState = require('../models/StudentLearningState');
const cacheService = require('../../../../shared/services/cacheService');
// Shared, non-personalised read content (lessons, practice MCQs) is cached briefly in Redis; a cache failure never fails a request.
const cached = async (key, ttl, load) => {
  try { const hit = await cacheService.get(key); if (hit) return hit; } catch { /* fall through to DB */ }
  const val = await load();
  try { await cacheService.set(key, val, ttl); } catch { /* ignore */ }
  return val;
};
const { resolveMcqView } = require('../../../../shared/services/mcqVariants');
const LANGS = ['python', 'java', 'cpp', 'c', 'pseudocode'];
const langOf = async (req) => {
  if (LANGS.includes(req.query.language)) return req.query.language;
  const st = await runAsPlatform(async () => await StudentLearningState.findOne({ studentId: req.user._id }).select('preferredLanguage').lean());
  return st?.preferredLanguage || 'python';
};

const LESSON_FIELDS = 'lessonId topicId level stage title summary sections examples commonMistakes objectiveIds version';
const listLessons = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (typeof req.query.topicId === 'string' && /^[a-z0-9-]{1,60}$/.test(req.query.topicId)) filter.topicId = req.query.topicId;
  const lessons = await cached(`cache:learning:lessons:${filter.topicId || 'all'}`, 300, () => runAsPlatform(() => LearningLesson.find(filter).select(LESSON_FIELDS).sort({ level: 1, topicId: 1 }).limit(200).lean()));
  res.json(new ApiResponse(200, { lessons }));
});
const getLesson = asyncHandler(async (req, res) => {
  const lesson = /^lesson_[a-z0-9_-]{1,100}$/.test(req.params.lessonId)
    ? await cached(`cache:learning:lesson:${req.params.lessonId}`, 300, () => runAsPlatform(() => LearningLesson.findOne({ lessonId: req.params.lessonId, status: 'published' }).select(LESSON_FIELDS).lean()))
    : null;
  if (!lesson) throw new ApiError(404, 'Lesson not found.');
  res.json(new ApiResponse(200, lesson));
});

// Practice MCQs: ONLY approved public-practice items. Reserved assessment items are never served here, and the correct
// answer is revealed only after the student has answered (practice items are public by definition).
const PRACTICE_MCQ_FILTER = { kind: 'mcq', status: 'published', publicationState: 'approved', accessClass: 'public_practice', 'learning.pool': 'public_practice', 'learning.reviewStatus': 'reviewed' };
const listPracticeMcqs = asyncHandler(async (req, res) => {
  const filter = { ...PRACTICE_MCQ_FILTER };
  if (typeof req.query.topicId === 'string' && /^[a-z0-9-]{1,60}$/.test(req.query.topicId)) filter['learning.primaryTopicId'] = req.query.topicId;
  const language = await langOf(req);
  const questions = await cached(`cache:learning:pmcq:${filter['learning.primaryTopicId'] || 'all'}:${language}`, 300, async () => {
  const docs = await runAsPlatform(() => MasterQuestion.find(filter).select('masterQuestionId title difficulty mcq.prompt mcq.options mcq.variants mcq.multipleCorrect learning.primaryTopicId learning.level').sort({ masterQuestionId: 1 }).limit(100).lean());
  return docs.map(d => { const v = resolveMcqView(d.mcq, language); return ({ id: d.masterQuestionId, title: d.title, difficulty: d.difficulty, topicId: d.learning?.primaryTopicId, level: d.learning?.level, prompt: v.prompt, language: v.language, options: v.options.map(o => ({ id: o.id, text: o.text })), multipleCorrect: Boolean(d.mcq?.multipleCorrect) }); });
  });
  res.json(new ApiResponse(200, { questions }));
});
const answerPracticeMcq = asyncHandler(async (req, res) => {
  const doc = await runAsPlatform(() => MasterQuestion.findOne({ ...PRACTICE_MCQ_FILTER, masterQuestionId: req.params.masterQuestionId }).select('mcq').lean());
  const language = doc ? await langOf(req) : null;
  if (!doc) throw new ApiError(404, 'Practice question not found.');
  const chosen = Array.isArray(req.body?.selectedOptionIds) ? req.body.selectedOptionIds.map(String).slice(0, 8) : [];
  const correct = (doc.mcq.correctOptionIds || []).map(String);
  const isCorrect = chosen.length === correct.length && correct.every(c => chosen.includes(c));
  res.json(new ApiResponse(200, { correct: isCorrect, correctOptionIds: correct, explanation: resolveMcqView(doc.mcq, language).explanation }));
});

const getLearningState = asyncHandler(async (req, res) => {
  // Dormant while the feature flag is off: no state document is created and no learning data is read.
  if (!(await LEARNING_ROLLOUT_ENABLED(req.user))) return res.json(new ApiResponse(200, { rolloutEnabled: false }));
  const dashboard = await getStudentLearningDashboard(req.user);
  res.json(new ApiResponse(200, dashboard));
});

const submitOnboarding = asyncHandler(async (req, res) => {
  const updated = await saveOnboardingChoice(req.user, req.body);
  res.json(new ApiResponse(200, updated, 'Onboarding preferences saved.'));
});

const updateTargetCompanies = asyncHandler(async (req, res) => {
  const updated = await saveTargetCompanies(req.user, req.body);
  res.json(new ApiResponse(200, updated, 'Target companies saved.'));
});

const generateRoadmap = asyncHandler(async (req, res) => {
  const { state } = await getStudentLearningDashboard(req.user);
  const roadmap = await generatePersonalizedSheet(req.user, state);
  res.json(new ApiResponse(200, roadmap, 'Personalized practice roadmap generated.'));
});

const getDailyPlan = asyncHandler(async (req, res) => {
  const plan = await generateOrGetDailyPlan(req.user, {
    forceRegenerate: req.query.regenerate === 'true',
  });
  res.json(new ApiResponse(200, await enrichDailyPlanWithCompanies(plan)));
});

const getDueRevisions = asyncHandler(async (req, res) => {
  const revisions = await RevisionSchedule.find({
    collegeId: req.user.collegeId,
    studentId: req.user._id,
    dueAt: { $lte: new Date() },
  }).sort({ dueAt: 1 }).limit(25).lean();
  res.json(new ApiResponse(200, { revisions }));
});

module.exports = {
  listLessons,
  getLesson,
  listPracticeMcqs,
  answerPracticeMcq,
  getLearningState,
  submitOnboarding,
  updateTargetCompanies,
  generateRoadmap,
  getDailyPlan,
  getDueRevisions,
};
