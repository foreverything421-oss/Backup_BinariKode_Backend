const config = require('../../../../shared/config/learning/evidence.v1');
const TECHNICAL = new Set(['compile_error', 'runtime_error', 'time_limit_exceeded', 'internal_error', 'queued', 'running']);
const clamp = value => Math.max(0, Math.min(1, value));

function scoreVerifiedAttempt(input) {
  if (!input || !['accepted', 'wrong_answer', ...TECHNICAL].includes(input.status)) throw new TypeError('Verified status required');
  if (TECHNICAL.has(input.status)) return { score: null, usableForMastery: false, reason: 'technical_or_incomplete', version: config.version };
  if (input.status !== 'accepted') return { score: 0, usableForMastery: false, reason: 'not_accepted', version: config.version };
  const assisted = input.assistedDebugging === true || input.solutionViewed === true || Number(input.hintsUsed || 0) > 0;
  const components = { correctness: 1, independence: assisted ? 0 : 1 };
  if (Number.isFinite(input.activeTimeSeconds) && Number.isFinite(input.estimatedTimeMinutes) &&
      input.activeTimeSeconds >= 0 && input.estimatedTimeMinutes > 0) {
    // Generous tolerance avoids treating slower students as incorrect.
    components.time = clamp((input.estimatedTimeMinutes * 180) / Math.max(input.activeTimeSeconds, 1));
  }
  if (Number.isInteger(input.submissionCount) && input.submissionCount >= 1) {
    components.attempts = clamp(1 - (input.submissionCount - 1) * 0.1);
  }
  const weight = Object.keys(components).reduce((sum, key) => sum + config.weights[key], 0);
  const score = Math.round(100 * Object.entries(components).reduce((sum, [key, value]) => sum + config.weights[key] * value, 0) / weight);
  return { score, provisional: weight < 95, usableForMastery: !assisted && input.unseenAssessment === true,
    reason: assisted ? 'assisted_practice' : input.unseenAssessment === true ? 'independent_assessment' : 'practice_evidence', version: config.version };
}

function masteryEstimate({ practiceScore, assessmentScore, revisionScore, independentQuestions = 0, assessmentPassed = false }) {
  const weights = { practiceScore: 40, assessmentScore: 40, revisionScore: 20 };
  const values = { practiceScore, assessmentScore, revisionScore };
  const available = Object.entries(weights).filter(([key]) => Number.isFinite(values[key]) && values[key] >= 0 && values[key] <= 100);
  if (!available.length) return { score: null, status: 'not_assessed', provisional: true, version: config.version };
  const total = available.reduce((sum, [, weight]) => sum + weight, 0);
  const score = Math.round(available.reduce((sum, [key, weight]) => sum + values[key] * weight, 0) / total);
  return { score, status: score >= config.masteryThreshold && independentQuestions >= config.minimumIndependentQuestions && assessmentPassed ? 'mastered' :
    score < 40 ? 'weak' : score < 60 ? 'learning' : score < 75 ? 'developing' : 'proficient',
  provisional: available.length < 3 || independentQuestions < config.minimumIndependentQuestions || !assessmentPassed, version: config.version };
}

module.exports = { scoreVerifiedAttempt, masteryEstimate };
