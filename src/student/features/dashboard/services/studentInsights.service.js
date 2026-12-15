const Submission = require('../../../../models/Submission');
const cacheService = require('../../../../shared/services/cacheService');
const { sharedBankEnabled } = require('../../../../shared/services/questionResolver');
const { SUBMISSION_STATUS } = require('../../../../shared/utils/constants');
const { listStudentAssessments } = require('../../assessment/services/studentAssessment.service');
const learningPipeline = require('../../learning/services/learningPipeline.service');
const learningPolicy = require('../../learning/services/learningProgressPolicy');
const taxonomy = require('../../../../shared/config/learning/taxonomy.v1.json');

const HEATMAP_DAYS = 371;                 // 53 weeks (52 full + current partial)
const TOPIC_TITLES = new Map(taxonomy.topics.map(t => [t.id, t.title]));
const MASTERED_SOON = new Set(['not_assessed']);

/** Daily activity + per-language performance from the student's own submissions only (one aggregation each, indexed by studentId+createdAt). */
async function submissionActivity(user, timezone) {
  const since = new Date(Date.now() - HEATMAP_DAYS * 86400000);
  const match = { studentId: user._id, createdAt: { $gte: since } };
  const [daily, languages] = await Promise.all([
    Submission.aggregate([{ $match: match }, { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone } },
      attempted: { $sum: 1 }, accepted: { $sum: { $cond: [{ $eq: ['$status', SUBMISSION_STATUS.ACCEPTED] }, 1, 0] } } } }, { $sort: { _id: 1 } }]),
    Submission.aggregate([{ $match: { studentId: user._id } }, { $group: { _id: '$language', submissions: { $sum: 1 },
      accepted: { $sum: { $cond: [{ $eq: ['$status', SUBMISSION_STATUS.ACCEPTED] }, 1, 0] } } } }, { $sort: { submissions: -1 } }]),
  ]);
  return {
    heatmap: daily.map(d => ({ date: d._id, attempted: d.attempted, accepted: d.accepted })),
    languages: languages.filter(l => l._id).map(l => ({ language: l._id, submissions: l.submissions, accepted: l.accepted,
      acceptanceRate: l.submissions ? Math.round((l.accepted / l.submissions) * 100) : 0 })),
  };
}

/** Real college-assessment results only (respects each assessment's result-visibility setting). */
async function assessmentSummary(user) {
  const { upcoming = [], live = [], past = [] } = await listStudentAssessments(user);
  const scored = past.filter(a => a.finalScore !== null && a.maxScore > 0)
    .map(a => ({ id: String(a._id), title: a.title, endTime: a.endTime, score: a.finalScore, maxScore: a.maxScore,
      percentage: Math.round((a.finalScore / a.maxScore) * 100) }))
    .sort((x, y) => new Date(x.endTime) - new Date(y.endTime));
  const attempted = past.filter(a => a.sessionStatus);
  return {
    completed: attempted.length,
    averagePercentage: scored.length ? Math.round(scored.reduce((n, a) => n + a.percentage, 0) / scored.length) : null,
    recent: scored.slice(-8),
    upcoming: [...live, ...upcoming].slice(0, 5).map(a => ({ id: String(a._id), title: a.title, startTime: a.startTime, endTime: a.endTime,
      durationMinutes: a.durationMinutes, live: live.includes(a), isRegistered: a.isRegistered })),
  };
}

/** Compact learning summary — only when personalized learning is enabled; detailed tasks stay in Practice → Learning Path. */
async function learningSummary(user) {
  if (!(await learningPipeline.LEARNING_ROLLOUT_ENABLED(user))) return { enabled: false };
  const d = await learningPipeline.getStudentLearningDashboard(user);
  const plan = d.dailyPlan;
  const tasks = plan?.tasks || [];
  const topicRows = new Map();
  for (const sp of d.skillProfiles || []) {
    const row = topicRows.get(sp.topicId) || { scores: [], statuses: [] };
    if (sp.masteryScore !== null && sp.masteryScore !== undefined && !MASTERED_SOON.has(sp.masteryStatus)) { row.scores.push(sp.masteryScore); row.statuses.push(sp.masteryStatus); }
    topicRows.set(sp.topicId, row);
  }
  const onSheet = new Set((d.topicProgress || []).map(t => t.topicId));
  const mastery = [...new Set([...onSheet, ...topicRows.keys()])].map(topicId => {
    const r = topicRows.get(topicId);
    const score = r?.scores.length ? Math.round(r.scores.reduce((n, x) => n + x, 0) / r.scores.length) : null;
    return { topicId, title: TOPIC_TITLES.get(topicId) || topicId, score, status: score === null ? 'not_assessed' : r.statuses.at(-1) };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const state = d.state || {};
  const onboarded = state.onboardingStatus === 'completed' && Boolean(state.currentLevel);
  return {
    enabled: true, onboarded,
    level: state.currentLevel || null, stage: state.learningStage || null,
    levelProgress: d.levelProgress, activeTopic: d.activeTopic ? { topicId: d.activeTopic.topicId, title: d.activeTopic.title, percent: d.activeTopic.percent } : null,
    badges: d.badges, dueRevisions: d.dueRevisionsCount,
    plan: plan ? { targetMinutes: plan.targetMinutes, allocation: plan.allocation,
      total: tasks.length, completed: tasks.filter(t => t.status === 'completed').length,
      plannedMinutes: tasks.reduce((n, t) => n + (t.estimatedMinutes || 0), 0),
      completedMinutes: tasks.filter(t => t.status === 'completed').reduce((n, t) => n + (t.estimatedMinutes || 0), 0) } : null,
    mastery,
    // Personalized recommendations only from real evidence (assessed topics); otherwise the UI keeps its general ones.
    recommendations: mastery.filter(m => m.score !== null && m.score < 60).slice(0, 3)
      .map(m => ({ topicId: m.topicId, title: m.title, reason: `Mastery ${m.score}% — practice this topic next` })),
  };
}

async function getStudentInsights(user) {
  const mode = sharedBankEnabled() ? 'shared' : 'legacy';
  // Key includes college, student and question-bank mode; the `cache:student:dash:` prefix means existing invalidation
  // (submissions, assessments, ranks, learning evidence, promotions) clears it.
  const key = `cache:student:dash:insights:v1:${user.collegeId}:${user._id}:${mode}`;
  return cacheService.remember(key, 60, async () => {
    const timezone = 'Asia/Kolkata';
    const [activity, assessments, learning] = await Promise.all([submissionActivity(user, timezone), assessmentSummary(user), learningSummary(user)]);
    return { ...activity, assessments, learning, generatedAt: new Date().toISOString() };
  });
}

module.exports = { getStudentInsights };
