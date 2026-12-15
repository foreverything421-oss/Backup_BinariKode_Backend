'use strict';
/**
 * Pure, server-authoritative learning rules (no I/O): topic progress and locks, assessment eligibility,
 * badge derivation and daily-time allocation. Every client-visible "locked / eligible / earned" flag comes from here.
 */
const taxonomy = require('../../../../shared/config/learning/taxonomy.v1.json');

const TOPICS = new Map(taxonomy.topics.map(t => [t.id, t]));
const OFFICIAL_BADGE_LEVELS = ['beginner', 'intermediate', 'advanced'];   // Foundation is remedial, never a badge
const BADGE_META = {
  beginner: { level: 'beginner', name: 'Newbie', tier: 'bronze' },
  intermediate: { level: 'intermediate', name: 'Intermediate', tier: 'silver' },
  advanced: { level: 'advanced', name: 'Pro', tier: 'gold' },
};
const SUPPORTED_TARGET_MINUTES = [30, 45, 60, 90, 120];
const ALLOCATION = { current: 0.5, revision: 0.2, weak: 0.2, assessment: 0.1 };
const REGULAR_STATUSES = new Set(['pending', 'in_progress', 'completed']);

/** Per-topic progress for one roadmap. Locks come from taxonomy prerequisites among topics that are on the sheet. */
function computeTopicProgress(roadmap) {
  const byTopic = new Map();
  for (const a of roadmap?.assignments || []) {
    if (!REGULAR_STATUSES.has(a.status) && a.status !== 'waived') continue;
    const row = byTopic.get(a.topicId) || { total: 0, completed: 0, inProgress: 0 };
    if (a.status === 'waived') { row.completed += 1; row.total += 1; }
    else { row.total += 1; if (a.status === 'completed') row.completed += 1; else if (a.status === 'in_progress') row.inProgress += 1; }
    byTopic.set(a.topicId, row);
  }
  const isDone = id => { const r = byTopic.get(id); return !r || (r.total > 0 && r.completed >= r.total); };
  const rows = [...byTopic.entries()].map(([topicId, r]) => {
    const meta = TOPICS.get(topicId) || { title: topicId, order: 9999, prerequisites: [] };
    const prerequisitesMet = (meta.prerequisites || []).every(isDone);
    const done = r.total > 0 && r.completed >= r.total;
    const started = r.completed > 0 || r.inProgress > 0;
    const status = done ? 'completed' : !prerequisitesMet ? 'locked' : started ? 'in_progress' : 'available';
    return { topicId, title: meta.title || topicId, order: meta.order ?? 9999, total: r.total, completed: r.completed,
      percent: r.total ? Math.round((r.completed / r.total) * 100) : 0, status,
      prerequisites: meta.prerequisites || [] };
  }).sort((a, b) => a.order - b.order);
  return rows;
}

const lockedTopicIds = roadmap => new Set(computeTopicProgress(roadmap).filter(t => t.status === 'locked').map(t => t.topicId));

/** First unlocked topic that still has pending work. */
function activeTopic(progress) {
  return progress.find(t => t.status === 'in_progress') || progress.find(t => t.status === 'available') || null;
}

function levelProgress(roadmap) {
  const list = roadmap?.assignments || [];
  const counted = list.filter(a => REGULAR_STATUSES.has(a.status) || a.status === 'waived');
  const completed = counted.filter(a => a.status === 'completed' || a.status === 'waived').length;
  return { total: counted.length, completed, percent: counted.length ? Math.round((completed / counted.length) * 100) : 0 };
}

/** Earned badges are read only from the server-written roadmap records; the client never supplies them. */
function deriveBadges(roadmaps) {
  const earned = new Map();
  for (const r of roadmaps || []) for (const b of r.earnedBadges || []) {
    if (OFFICIAL_BADGE_LEVELS.includes(b.level) && !earned.has(b.level)) earned.set(b.level, b);
  }
  return OFFICIAL_BADGE_LEVELS.map(level => ({ ...BADGE_META[level], earned: earned.has(level),
    earnedAt: earned.get(level)?.earnedAt || null }));
}

function failedUnresolved(attempts, predicate) {
  const done = attempts.filter(a => ['completed', 'submitted'].includes(a.status) && predicate(a))
    .sort((a, b) => new Date(a.submittedAt || 0) - new Date(b.submittedAt || 0));
  const last = done.at(-1);
  return Boolean(last && last.evaluation && last.evaluation.passed === false);
}

/**
 * The only assessments a student may start right now. Used both to render the list and to authorize `start`.
 * Returns descriptors: { assessmentType, targetLevel, topicId?, subtopicIds?, label }.
 */
function listEligibleAssessments({ state, roadmaps = [], attempts = [] }) {
  if (!state) return [];
  const out = [];
  const onboarded = state.onboardingStatus === 'completed' && Boolean(state.currentLevel);
  if (!onboarded) {
    for (const level of ['beginner', 'intermediate', 'advanced', 'unsure']) {
      out.push({ assessmentType: 'diagnostic', targetLevel: level, label: `${level === 'unsure' ? 'Placement' : level[0].toUpperCase() + level.slice(1)} diagnostic` });
    }
    return out;
  }
  const level = state.currentLevel;
  const stage = state.learningStage;
  if (stage === 'unrestricted_practice') return out;
  // One-time placement retake: a student who has taken exactly one placement diagnostic and has not completed any learning
  // task yet may take one more (any level). Placement never demotes, so a weaker second result cannot lower the level.
  const diagnostics = attempts.filter(a => a.assessmentType === 'diagnostic');
  const hasProgress = roadmaps.some(r => (r.assignments || []).some(a => a.status === 'completed'));
  if (diagnostics.length === 1 && !hasProgress) {
    for (const lv of ['beginner', 'intermediate', 'advanced', 'unsure']) {
      out.push({ assessmentType: 'diagnostic', targetLevel: lv, label: `${lv === 'unsure' ? 'Placement' : lv[0].toUpperCase() + lv.slice(1)} placement retake (one-time)`, oneTimeRetake: true });
    }
  }
  const levelRoadmaps = roadmaps.filter(r => r.level === level && r.stage === stage);
  const sheet = levelRoadmaps[0] || null;
  const progress = levelProgress(sheet);
  const allDone = Boolean(sheet) && progress.total > 0 && progress.completed >= progress.total;
  if (stage === 'foundation') {
    if (allDone) out.push({ assessmentType: 'foundation_completion', targetLevel: 'foundation', label: 'Foundation completion exam' });
  } else if (allDone) {
    out.push({ assessmentType: 'level_promotion', targetLevel: level, label: `${BADGE_META[level]?.name || level} promotion exam` });
  }
  const failedScope = failedUnresolved(attempts, a => ['foundation_completion', 'level_promotion', 'topic_mastery', 'remedial'].includes(a.assessmentType)
    && (a.targetLevel === level || (stage === 'foundation' && a.targetLevel === 'foundation')));
  if (failedScope) out.push({ assessmentType: 'remedial', targetLevel: level, label: 'Remedial reassessment' });
  for (const t of computeTopicProgress(sheet).filter(t => t.status !== 'locked' && t.completed > 0)) {
    const sub = (sheet.assignments || []).filter(a => a.topicId === t.topicId && a.status === 'completed').map(a => a.subtopicId);
    out.push({ assessmentType: 'topic_mastery', targetLevel: level, topicId: t.topicId, subtopicIds: [...new Set(sub)], label: `${t.title} mastery check` });
  }
  return out;
}

/** True when the requested start matches an eligible descriptor exactly (type, level, topic; subtopics must be a subset). */
function isStartAllowed(eligible, { assessmentType, targetLevel, topicId = null, subtopicIds = [] }) {
  return eligible.some(e => e.assessmentType === assessmentType && e.targetLevel === targetLevel &&
    (e.topicId || null) === (topicId || null) &&
    (assessmentType !== 'topic_mastery' || (subtopicIds.length > 0 && subtopicIds.every(s => (e.subtopicIds || []).includes(s)))));
}

/** A promotion may only be awarded for the student's own current level/stage; Foundation never awards a badge. */
function isPromotionAllowed(state, level) {
  if (!state) return false;
  if (level === 'foundation') return state.learningStage === 'foundation';
  return state.learningStage === 'core_learning' && state.currentLevel === level && OFFICIAL_BADGE_LEVELS.includes(level);
}

/**
 * Split a daily target across current-topic study (50%), revision (20%), weak-topic practice (20%) and a mini assessment (10%).
 * Minutes of an unavailable category are redistributed to the available ones, current-topic study first.
 * Returns whole minutes that sum exactly to `target`.
 */
function allocateMinutes(target, available) {
  const total = Math.max(1, Math.round(Number(target) || 30));
  const cats = Object.keys(ALLOCATION).filter(c => available[c]);
  if (!cats.length) return { current: 0, revision: 0, weak: 0, assessment: 0 };
  const weightSum = cats.reduce((s, c) => s + ALLOCATION[c], 0);
  const out = { current: 0, revision: 0, weak: 0, assessment: 0 };
  let used = 0;
  for (const c of cats) { out[c] = Math.floor((ALLOCATION[c] / weightSum) * total); used += out[c]; }
  const order = ['current', 'revision', 'weak', 'assessment'].filter(c => cats.includes(c));
  for (let i = 0; used < total; i = (i + 1) % order.length, used++) out[order[i]] += 1;
  return out;
}

module.exports = { OFFICIAL_BADGE_LEVELS, BADGE_META, SUPPORTED_TARGET_MINUTES, ALLOCATION, computeTopicProgress, lockedTopicIds, activeTopic,
  levelProgress, deriveBadges, listEligibleAssessments, isStartAllowed, isPromotionAllowed, allocateMinutes };
