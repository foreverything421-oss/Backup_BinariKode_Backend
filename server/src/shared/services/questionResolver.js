const mongoose = require('mongoose');
const MasterQuestion = require('../../models/MasterQuestion');
const Question = require('../../models/Question');
const LegacyQuestionAlias = require('../../models/LegacyQuestionAlias');
const QuestionAvailabilityOverride = require('../../models/QuestionAvailabilityOverride');
const QuestionVersionSnapshot = require('../../models/QuestionVersionSnapshot');
const Submission = require('../../models/Submission');
const SavedQuestion = require('../../models/SavedQuestion');
const { runAsPlatform } = require('../context/tenantContext');
const { canStudentSeeQuestion } = require('../policies/questionPolicy');
const { publicQuestion } = require('../policies/testCasePolicy');
const ApiError = require('../utils/ApiError');
const { canAccessPublicBank } = require('../policies/learnerEntitlement');
const { isPracticeState } = require('../policies/practiceAccess');

const { getTenantContext } = require('../context/tenantContext');
/**
 * Global flag, OR the active tenant was created without legacy copies (questionBankMode 'shared').
 * The second clause is what keeps zero-copy institutions working when the flag is rolled back.
 */
const sharedBankEnabled = () => process.env.ENABLE_SHARED_QUESTION_BANK === 'true' ||
  getTenantContext()?.college?.questionBankMode === 'shared';
const isObjectId = value => mongoose.Types.ObjectId.isValid(value) && String(value).length === 24;
const isGlobalPublic = master => master?.kind === 'programming' && master.status === 'published' &&
  isPracticeState(master.publicationState) && master.accessClass === 'public_practice' &&
  master.learning?.pool !== 'reserved_assessment';

function requirePrincipal(user) {
  if (!user?._id) throw new ApiError(401, 'Authentication required.');
}

async function hasHistoricalGlobalActivity(user, masterQuestionId) {
  if (!user?.collegeId) return false;
  const [submission, bookmark] = await Promise.all([
    Submission.exists({ studentId: user._id, 'questionRef.masterQuestionId': masterQuestionId }),
    SavedQuestion.exists({ studentId: user._id, masterQuestionId }),
  ]);
  return Boolean(submission || bookmark);
}

async function availableToCollege(masterQuestionId, collegeId) {
  if (!collegeId) return true;
  const override = await runAsPlatform(() => QuestionAvailabilityOverride.findOne({ collegeId, masterQuestionId }).lean());
  return override?.available !== false;
}

async function masterAtVersion(master, version) {
  if (!version || Number(version) === master.version) return master;
  const snapshot = await runAsPlatform(() => QuestionVersionSnapshot.findOne({
    targetType: 'master_question', targetId: master._id, version: Number(version),
  }).lean());
  return snapshot?.snapshot || null;
}

function toSafeDTO(resolved, { assessment = false } = {}) {
  const question = publicQuestion(resolved.question?.toObject ? resolved.question.toObject() : resolved.question);
  delete question.referenceSolutions;
  if (!assessment) {
    delete question.mcq?.correctOptionIds;
    if (question.mcq) delete question.mcq.explanation;
  }
  return {
    ...question,
    _id: resolved.routeId,
    questionRef: resolved.questionRef,
    isFaculty: resolved.source === 'faculty',
    postedBy: resolved.source === 'global' ? { name: 'BinariKode' } : undefined,
  };
}

/** Resolve an authorized question. Internal callers may use raw content only for judging. */
async function resolveQuestion(reference, { user, collegeSettings = {}, purpose = 'practice', version = null,
  allowHistoricalGlobal = false } = {}) {
  requirePrincipal(user);
  if (purpose === 'practice' && !canAccessPublicBank(user)) throw new ApiError(403, 'Question-bank access denied.');
  const input = typeof reference === 'object' && reference !== null
    ? reference.masterQuestionId || reference.facultyQuestionId || reference.legacyQuestionId || reference.id
    : reference;
  if (!input || typeof input !== 'string' && !isObjectId(input)) throw new ApiError(404, 'Question not found.');
  const id = String(input);
  const collegeId = user.collegeId || null;
  if ((sharedBankEnabled() || allowHistoricalGlobal) && (id.startsWith('mq_') || (!isObjectId(id) && !id.startsWith('faculty:')))) {
    const master = await runAsPlatform(() => MasterQuestion.findOne(id.startsWith('mq_') ? { masterQuestionId: id } : { slug: id }).lean());
    if (isGlobalPublic(master) && (sharedBankEnabled() || await hasHistoricalGlobalActivity(user, master.masterQuestionId)) &&
      await availableToCollege(master.masterQuestionId, collegeId)) {
      const content = await masterAtVersion(master, version);
      if (!content) throw new ApiError(404, 'Question version not found.');
      return { source: 'global', question: content, routeId: master.masterQuestionId,
        questionRef: { kind: 'global', masterQuestionId: master.masterQuestionId, version: content.version,
          contentHash: content.contentHash, testSuiteHash: content.testSuiteHash } };
    }
  }

  // Existing aliases are scoped to their original college. Unknown or divergent IDs use original content.
  if (sharedBankEnabled() && isObjectId(id) && collegeId) {
    const alias = await runAsPlatform(() => LegacyQuestionAlias.findOne({ legacyQuestionId: id, collegeId }).lean());
    if (alias && alias.verifiedAt && ['exact', 'semantically_equivalent'].includes(alias.compatibility)) {
      const master = await runAsPlatform(() => MasterQuestion.findOne({ masterQuestionId: alias.masterQuestionId }).lean());
      if (isGlobalPublic(master) && await availableToCollege(master.masterQuestionId, collegeId)) {
        // A legacy URL retains the version that was verified against its original content.
        // If that version is unavailable, fall through to the intact tenant record.
        const content = await masterAtVersion(master, version || alias.masterVersion);
        if (content) return { source: 'global', question: content, routeId: id,
          questionRef: { kind: 'global', masterQuestionId: master.masterQuestionId, legacyQuestionId: alias.legacyQuestionId,
            version: content.version, contentHash: content.contentHash, testSuiteHash: content.testSuiteHash } };
      }
    }
  }

  if ((sharedBankEnabled() || allowHistoricalGlobal) && isObjectId(id)) {
    const master = await runAsPlatform(() => MasterQuestion.findById(id).lean());
    if (isGlobalPublic(master) && (sharedBankEnabled() || await hasHistoricalGlobalActivity(user, master.masterQuestionId)) &&
      await availableToCollege(master.masterQuestionId, collegeId)) {
      const content = await masterAtVersion(master, version);
      if (!content) throw new ApiError(404, 'Question version not found.');
      return { source: 'global', question: content, routeId: master.masterQuestionId,
        questionRef: { kind: 'global', masterQuestionId: master.masterQuestionId,
          version: content.version, contentHash: content.contentHash, testSuiteHash: content.testSuiteHash } };
    }
  }

  const isSuperAdmin = user.role === 'super_admin';
  if (!collegeId && !isSuperAdmin) throw new ApiError(404, 'Question not found.');
  const filter = isObjectId(id) ? { _id: id } : { slug: id };
  const question = isSuperAdmin
    ? await runAsPlatform(() => Question.findOne(filter).lean())
    : await Question.findOne(filter).lean();
  if (!question || (!isSuperAdmin && String(question.collegeId) !== String(collegeId))) {
    throw new ApiError(404, 'Question not found.');
  }
  if (purpose === 'practice') {
    if (user.role === 'student') {
      if (!canStudentSeeQuestion(question, user, collegeSettings)) throw new ApiError(404, 'Question not found.');
    } else if (!['super_admin', 'college_admin', 'admin'].includes(user.role)) {
      const isAuthor = String(question.createdBy) === String(user._id);
      const isHodDept = user.role === 'hod' && user.departmentId && String(question.departmentId) === String(user.departmentId);
      const isCollegePublished = question.status === 'published' && question.visibility?.scope !== 'private';
      if (!isAuthor && !isHodDept && !isCollegePublished) {
        throw new ApiError(404, 'Question not found.');
      }
    }
  }
  return { source: question.origin === 'faculty' || Boolean(question.createdBy) ? 'faculty' : 'legacy',
    question, routeId: String(question._id), questionRef: {
      kind: question.origin === 'faculty' || question.createdBy ? 'faculty' : 'legacy',
      facultyQuestionId: question.origin === 'faculty' || question.createdBy ? question._id : undefined,
      legacyQuestionId: question._id, masterQuestionId: question.master?.masterQuestionId || undefined,
      version: question.version || 1, contentHash: question.master?.contentHash,
      testSuiteHash: question.master?.testSuiteHash,
    } };
}

module.exports = { sharedBankEnabled, isGlobalPublic, resolveQuestion, toSafeDTO, availableToCollege };
