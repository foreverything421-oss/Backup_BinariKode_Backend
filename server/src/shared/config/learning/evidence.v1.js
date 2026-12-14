module.exports = Object.freeze({
  version: 1,
  weights: Object.freeze({ correctness: 50, independence: 20, time: 15, attempts: 10 }),
  independentAssessmentRequired: true,
  minimumIndependentQuestions: 3,
  masteryThreshold: 85,
  revisionIntervalsDays: Object.freeze([1, 3, 7, 15, 30]),
});
