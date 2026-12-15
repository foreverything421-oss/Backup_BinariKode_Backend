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

const LESSON_FIELDS = 'lessonId topicId level stage title summary sections examples commonMistakes objectiveIds version';
const listLessons = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (typeof req.query.topicId === 'string' && /^[a-z0-9-]{1,60}$/.test(req.query.topicId)) filter.topicId = req.query.topicId;
  const lessons = await runAsPlatform(() => LearningLesson.find(filter).select(LESSON_FIELDS).sort({ level: 1, topicId: 1 }).limit(200).lean());
  res.json(new ApiResponse(200, { lessons }));
});
const getLesson = asyncHandler(async (req, res) => {
  const lesson = await runAsPlatform(() => LearningLesson.findOne({ lessonId: req.params.lessonId, status: 'published' }).select(LESSON_FIELDS).lean());
  if (!lesson) throw new ApiError(404, 'Lesson not found.');
  res.json(new ApiResponse(200, lesson));
});

const getLearningState = asyncHandler(async (req, res) => {
  // Dormant while the feature flag is off: no state document is created and no learning data is read.
  if (!LEARNING_ROLLOUT_ENABLED()) return res.json(new ApiResponse(200, { rolloutEnabled: false }));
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
  getLearningState,
  submitOnboarding,
  updateTargetCompanies,
  generateRoadmap,
  getDailyPlan,
  getDueRevisions,
};
