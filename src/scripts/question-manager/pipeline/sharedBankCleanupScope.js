const mongoose = require('mongoose');
const College = require('../../../models/College');
const Question = require('../../../models/Question');
const LegacyQuestionAlias = require('../../../models/LegacyQuestionAlias');
const Submission = require('../../../models/Submission');
const SavedQuestion = require('../../../models/SavedQuestion');
const Assessment = require('../../../models/Assessment');
const AssessmentSession = require('../../../models/AssessmentSession');
const QuestionVersionSnapshot = require('../../../models/QuestionVersionSnapshot');
const QuestionValidationRecord = require('../../../models/QuestionValidationRecord');
const StudentRoadmap = require('../../../student/features/learning/models/StudentRoadmap');
const DailyPracticePlan = require('../../../student/features/learning/models/DailyPracticePlan');
const RevisionSchedule = require('../../../student/features/learning/models/RevisionSchedule');
const LearningAssessmentAttempt = require('../../../student/features/learning-assessments/models/LearningAssessmentAttempt');
const { LearningProcessedEvent } = require('../../../student/features/learning/models/StudentSkillProfile');
const { runAsPlatform } = require('../../../shared/context/tenantContext');

const REAL_INSTITUTION_CODE = '0105';
const VERIFIED_COMPATIBILITY = ['exact', 'semantically_equivalent'];

function referenceSources(collegeId, scoped) {
  return [
    ['practiceSubmission', Submission, 'questionId', { ...scoped, mode: 'practice' }],
    ['unclassifiedSubmission', Submission, 'questionId', { ...scoped, mode: { $nin: ['practice', 'assessment'] } }],
    ['assessmentCodeSubmission', Submission, 'questionId', { ...scoped, mode: 'assessment' }],
    ['typedLegacyPracticeSubmission', Submission, 'questionRef.legacyQuestionId', { ...scoped, mode: 'practice' }],
    ['typedLegacyUnclassifiedSubmission', Submission, 'questionRef.legacyQuestionId',
      { ...scoped, mode: { $nin: ['practice', 'assessment'] } }],
    ['typedLegacyAssessmentSubmission', Submission, 'questionRef.legacyQuestionId', { ...scoped, mode: 'assessment' }],
    ['bookmark', SavedQuestion, 'questionId', scoped],
    ['assessmentQuestion', Assessment, 'questions.questionId', scoped],
    ['assessmentSection', Assessment, 'sections.questions.questionId', scoped],
    ['assessmentSnapshot', Assessment, 'questionSnapshots.questionId', scoped],
    ['assessmentDraft', AssessmentSession, 'drafts.questionId', scoped],
    ['assessmentSubmission', AssessmentSession, 'submissions.questionId', scoped],
    ['roadmap', StudentRoadmap, 'assignments.questionId', scoped],
    ['dailyPlan', DailyPracticePlan, 'tasks.questionId', scoped],
    ['revision', RevisionSchedule, 'sourceQuestionId', scoped],
    ['learningAttempt', LearningAssessmentAttempt, 'codingItems.questionId', scoped],
    ['learningEvidence', LearningProcessedEvent, 'questionId', scoped],
    ['versionSnapshot', QuestionVersionSnapshot, 'targetId', { collegeId, targetType: 'tenant_question' }],
    ['validationRecord', QuestionValidationRecord, 'questionId', {}],
  ];
}

// All queries are read-only and bounded to one page of legacy platform copies.
// This is a scope preview, never authority to delete a record.
async function previewCleanupScope({ collegeCode, collegeId, afterId = null, limit = 100 } = {}) {
  if ((!collegeCode || typeof collegeCode !== 'string') && !collegeId) {
    throw new TypeError('An exact institution code or ID is required.');
  }
  if (collegeId && !mongoose.Types.ObjectId.isValid(collegeId)) throw new TypeError('Invalid institution ID.');
  if (afterId && !mongoose.Types.ObjectId.isValid(afterId)) throw new TypeError('Invalid cursor.');
  const size = Math.min(250, Math.max(1, Number(limit) || 100));
  const college = await runAsPlatform(() => College.findOne(collegeId ? { _id: collegeId } : { code: collegeCode })
    .select('_id code name').lean());
  if (!college || collegeCode && college.code !== collegeCode) throw new Error('Institution not found or code mismatch.');
  const preserveAllHistory = college.code === REAL_INSTITUTION_CODE;
  const questions = await runAsPlatform(async () => Question.find({ collegeId: college._id, createdBy: null,
    origin: { $in: ['legacy_platform_copy', null] },
    ...(afterId ? { _id: { $gt: new mongoose.Types.ObjectId(afterId) } } : {}) })
    .select('_id collegeId origin master.masterQuestionId version').sort({ _id: 1 }).limit(size).lean());
  const ids = questions.map(question => question._id);
  const scoped = { collegeId: college._id };
  const sources = referenceSources(college._id, scoped);
  const [aliases, ...referenceValues] = await runAsPlatform(() => Promise.all([
    LegacyQuestionAlias.find({ collegeId: college._id, legacyQuestionId: { $in: ids } })
      .select('legacyQuestionId masterQuestionId masterVersion compatibility verifiedAt').lean(),
    ...sources.map(([, model, field, scope]) => model.distinct(field, { ...scope, [field]: { $in: ids } })),
  ]));
  const aliasesById = new Map(aliases.map(alias => [String(alias.legacyQuestionId), alias]));
  const references = new Map(sources.map(([name], index) => [name,
    new Set(referenceValues[index].map(value => String(value)))]));
  const assessmentKinds = new Set(['assessmentCodeSubmission', 'typedLegacyAssessmentSubmission',
    'unclassifiedSubmission', 'typedLegacyUnclassifiedSubmission',
    'assessmentQuestion', 'assessmentSection', 'assessmentSnapshot', 'assessmentDraft',
    'assessmentSubmission', 'learningAttempt']);
  const rows = questions.map(question => {
    const id = String(question._id);
    const alias = aliasesById.get(id);
    const referenceKinds = [...references].filter(([, set]) => set.has(id)).map(([name]) => name);
    const protectedAssessmentReference = referenceKinds.some(kind => assessmentKinds.has(kind));
    const verifiedAlias = Boolean(alias?.verifiedAt && VERIFIED_COMPATIBILITY.includes(alias.compatibility));
    return {
      legacyQuestionId: id,
      collegeId: String(college._id),
      collegeCode: college.code,
      preservationPolicy: preserveAllHistory ? 'preserve_all_student_history' : 'test_practice_history_optional',
      verifiedAlias,
      masterQuestionId: verifiedAlias ? alias.masterQuestionId : null,
      referenceKinds,
      protectedAssessmentReference,
      preliminaryReviewClass: !verifiedAlias ? 'retain_unresolved' : protectedAssessmentReference
        ? 'retain_assessment_dependency' : referenceKinds.length ? 'verify_reference_compatibility' : 'unreferenced_verified_copy',
      eligibleForDeletion: false,
    };
  });
  return { institution: { collegeId: String(college._id), code: college.code, name: college.name,
    preservationPolicy: preserveAllHistory ? 'preserve_all_student_history' : 'test_practice_history_optional' },
  rows, nextCursor: rows.length === size ? rows.at(-1).legacyQuestionId : null,
  writes: 0, deletionAuthorized: false,
  note: 'Assessment records, accounts, faculty content and institutional configuration are outside cleanup scope. Full dependency verification and separate authorization are required.' };
}

/** Ids (strings) among `ids` that any protected record still references. Read-only. */
async function referencedLegacyIds(collegeId, ids) {
  const sources = referenceSources(collegeId, { collegeId });
  const values = await runAsPlatform(() => Promise.all(sources.map(([, model, field, scope]) =>
    model.distinct(field, { ...scope, [field]: { $in: ids } }))));
  return new Set(values.flat().map(String));
}

module.exports = { REAL_INSTITUTION_CODE, previewCleanupScope, referencedLegacyIds };
