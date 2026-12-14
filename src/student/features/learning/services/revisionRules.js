const { revisionIntervalsDays } = require('../../../../shared/config/learning/evidence.v1');

function nextRevision(previous, score, at = new Date()) {
  if (!Number.isFinite(score) || score < 0 || score > 100 || !(at instanceof Date) || Number.isNaN(at.getTime())) throw new TypeError('Valid verified score and time required');
  const oldStage = Number.isInteger(previous?.stage) ? previous.stage : -1;
  const stage = score >= 75 ? Math.min(oldStage + 1, revisionIntervalsDays.length - 1) : 0;
  const intervalDays = revisionIntervalsDays[stage];
  return { stage, intervalDays, dueAt: new Date(at.getTime() + intervalDays * 86400000),
    lastScore: score, lastPracticedAt: new Date(at), status: 'pending' };
}

module.exports = { nextRevision };
