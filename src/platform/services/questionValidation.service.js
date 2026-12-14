const QuestionValidationRecord = require('../../models/QuestionValidationRecord');
const { evaluatePublicationEligibility } = require('../../shared/policies/questionPublicationPolicy');

const DEFAULT_LANGUAGE_VALIDATORS = Object.freeze({
  listSafeByMaster: async (masterQuestionId) => {
    const records = await QuestionValidationRecord.find({ masterQuestionId }).sort({ validatedAt: -1 });
    return records.map(r => r.toSafeSummary());
  },
});

async function getValidationSummaries({ masterQuestionId = null, questionId = null } = {}) {
  const filter = {};
  if (masterQuestionId) filter.masterQuestionId = masterQuestionId;
  if (questionId) filter.questionId = questionId;
  if (!filter.masterQuestionId && !filter.questionId) {
    throw new TypeError('masterQuestionId or questionId is required');
  }
  const records = await QuestionValidationRecord.find(filter).sort({ validatedAt: -1 });
  return records.map(r => r.toSafeSummary());
}

async function upsertValidationRecord(payload) {
  const key = {
    masterQuestionId: payload.masterQuestionId || null,
    questionId: payload.questionId || null,
    questionVersion: payload.questionVersion,
    contentHash: payload.contentHash,
    testSuiteHash: payload.testSuiteHash,
    language: payload.language,
    environment: payload.environment,
  };

  return QuestionValidationRecord.findOneAndUpdate(
    key,
    { $set: payload },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
}

async function expireStaleValidationRecords({ masterQuestionId = null, questionId = null, currentContentHash, currentTestSuiteHash, reason = 'specification_changed' }) {
  const filter = {
    validationStatus: { $nin: ['expired', 'rejected', 'quarantined'] },
    $or: [
      { contentHash: { $ne: currentContentHash } },
      { testSuiteHash: { $ne: currentTestSuiteHash } },
    ],
  };
  if (masterQuestionId) filter.masterQuestionId = masterQuestionId;
  if (questionId) filter.questionId = questionId;
  return QuestionValidationRecord.updateMany(filter, {
    $set: { validationStatus: 'expired', invalidatedReason: reason, invalidatedAt: new Date() },
  });
}

async function checkQuestionPublicationReadiness(question, options = {}) {
  const filter = question.masterQuestionId
    ? { masterQuestionId: question.masterQuestionId }
    : question.master?.masterQuestionId
      ? { masterQuestionId: question.master.masterQuestionId }
      : { questionId: question._id };
  const records = await QuestionValidationRecord.find(filter).sort({ validatedAt: -1 }).lean();
  return evaluatePublicationEligibility(question, records, options);
}

module.exports = {
  DEFAULT_LANGUAGE_VALIDATORS,
  getValidationSummaries,
  upsertValidationRecord,
  expireStaleValidationRecords,
  checkQuestionPublicationReadiness,
};
