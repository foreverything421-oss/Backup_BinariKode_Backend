const { validateClassification } = require('./learningTaxonomy');
const { disclosureOf, DISCLOSURE } = require('./testCasePolicy');
const {
  computeContentHash,
  computeTestSuiteHash,
  normalizeSupportedLanguages,
  normalizeComparatorConfig,
} = require('./masterQuestionIdentity');
const { auditQuestion } = require('../../scripts/question-manager/core/questionAudit');

const HIDDEN_TARGETS = Object.freeze({ Easy: 15, Medium: 25, Hard: 40 });
const PASSING_LOCAL_STATUSES = new Set(['locally_execution_validated', 'judge0_execution_validated', 'approved_for_publication']);
const PASSING_JUDGE0_STATUSES = new Set(['judge0_execution_validated', 'approved_for_publication']);

// MasterQuestion has no isAssessmentOnly field; reserved masters are identified by accessClass (set from learning.pool).
const assessmentOnly = q => Boolean(q?.isAssessmentOnly || q?.accessClass === 'reserved_assessment');

function hasReviewedProvenance(question = {}) {
  const p = question.provenance;
  return Boolean(
    p &&
    p.source &&
    p.source !== 'unknown' &&
    typeof p.license === 'string' &&
    p.license.trim() &&
    p.license.toLowerCase() !== 'unknown' &&
    typeof p.evidenceReference === 'string' &&
    p.evidenceReference.trim().length >= 5 &&
    p.reviewStatus === 'reviewed' &&
    p.reviewedBy &&
    p.reviewedAt
  );
}

function isMatchingValidationRecord(record, question, expectedContentHash, expectedTestHash) {
  if (!record || ['expired', 'rejected', 'quarantined'].includes(record.validationStatus)) {
    return false;
  }
  const qLimitMs = Number(question.timeLimitMs) || 5000;
  const qMemKb = Number(question.memoryLimitKb) || 262144;
  const qComp = normalizeComparatorConfig(question.comparatorConfig);
  const rComp = normalizeComparatorConfig(record.comparatorConfig);
  return (
    record.contentHash === expectedContentHash &&
    record.testSuiteHash === expectedTestHash &&
    Number(record.timeLimitMs) === qLimitMs &&
    Number(record.memoryLimitKb) === qMemKb &&
    rComp.mode === qComp.mode &&
    rComp.caseSensitive === qComp.caseSensitive
  );
}

/**
 * Centralized publication eligibility policy for both MasterQuestion and tenant Question records.
 * Never approves solely from metadata checkboxes or exposes raw protected cases.
 */
function evaluatePublicationEligibility(question, validationRecords = [], options = {}) {
  const {
    // Judge0 is optional: provider-independent evidence (below) is the default for every pool.
    requireJudge0 = false,
    // coverageTargets: per-difficulty hidden-case minimums for curriculum content (Easy 15, Medium 25, Hard 40). Default keeps the legacy floor of 8.
    coverageTargets = false,
    minHiddenCases = coverageTargets ? (HIDDEN_TARGETS[question?.difficulty] || HIDDEN_TARGETS.Medium) : 8,
    allowDraftCandidate = false,
  } = options;

  const blockers = [];
  if (!question || typeof question !== 'object') {
    return { eligible: false, status: 'blocked', blockers: ['missing_question'], languages: {} };
  }

  if (question.status === 'archived' || question.status === 'quarantined' || question.publicationState === 'quarantined' || question.publicationState === 'rejected') {
    blockers.push('question_inactive_or_quarantined');
  }
  if (!allowDraftCandidate && question.status !== 'published') {
    blockers.push('not_published');
  }

  // 1. Classification gate
  if (!question.learning) {
    blockers.push('missing_classification');
  } else {
    const classErrors = validateClassification(question.learning, question);
    if (classErrors.length) blockers.push('invalid_classification');
    if (question.learning.reviewStatus !== 'reviewed') blockers.push('classification_review_required');
  }

  // 2. Provenance / license gate
  if (!hasReviewedProvenance(question)) {
    blockers.push('provenance_review_required');
  }

  // 3. Visibility / pool consistency gate
  const pool = question.learning?.pool;
  if (pool === 'public_practice') {
    if (assessmentOnly(question)) blockers.push('assessment_only_flag_conflict');
    if (question.visibility?.scope === 'private') blockers.push('private_visibility_conflict');
  } else if (pool === 'reserved_assessment') {
    if (!assessmentOnly(question)) blockers.push('reserved_assessment_must_be_assessment_only');
  }

  // MCQ path checks options/answers cleanly
  if (question.kind === 'mcq') {
    if (!question.mcq?.prompt || !Array.isArray(question.mcq?.options) || question.mcq.options.length < 2 || !Array.isArray(question.mcq?.correctOptionIds) || !question.mcq.correctOptionIds.length) {
      blockers.push('incomplete_mcq_specification');
    }
    const status = blockers.length === 0 ? 'approved' : blockers.every(b => b.endsWith('_review_required')) ? 'pending_review' : 'blocked';
    return { eligible: blockers.length === 0, status, blockers: [...new Set(blockers)], languages: {} };
  }

  // 4. Problem specification & structural quality gate
  if (!question.description || String(question.description).trim().length < 10) blockers.push('incomplete_description');
  if (!String(question.inputFormat || '').trim()) blockers.push('missing_input_format');
  if (!String(question.outputFormat || '').trim()) blockers.push('missing_output_format');
  if (!Array.isArray(question.constraints) || question.constraints.length === 0) blockers.push('missing_constraints');
  if (!Array.isArray(question.examples) || question.examples.length === 0) blockers.push('missing_examples');

  const qualityAudit = auditQuestion(question);
  if (qualityAudit.issues.length) {
    blockers.push(...qualityAudit.issues.map(issue => `quality:${issue}`));
  }

  // 5. Test case distribution & uniqueness
  const cases = Array.isArray(question.testCases) ? question.testCases : [];
  const sampleCount = cases.filter(tc => disclosureOf(tc) === DISCLOSURE.SAMPLE).length;
  const hiddenCount = cases.filter(tc => disclosureOf(tc) !== DISCLOSURE.SAMPLE).length;
  const distinctInputs = new Set(cases.map(tc => String(tc.input ?? '')));
  if (sampleCount < 1) blockers.push('missing_public_sample_case');
  if (hiddenCount < minHiddenCases) blockers.push('insufficient_hidden_cases');
  if (distinctInputs.size !== cases.length) blockers.push('duplicate_test_inputs');

  // 6. Supported languages & starter code
  const supportedLanguages = normalizeSupportedLanguages(question.supportedLanguages);
  for (const lang of supportedLanguages) {
    if (!question.starterCode?.[lang] || !String(question.starterCode[lang]).trim()) {
      blockers.push(`missing_starter_code:${lang}`);
    }
  }

  // 7. Execution validation records bound to exact current hashes & configuration
  const contentHash = computeContentHash(question);
  const testSuiteHash = computeTestSuiteHash(question);
  const records = (Array.isArray(validationRecords) ? validationRecords : []).filter(r =>
    isMatchingValidationRecord(r, question, contentHash, testSuiteHash)
  );

  const languageSummary = {};
  let anyJudge0Missing = false;
  for (const lang of supportedLanguages) {
    const langRecords = records.filter(r => r.language === lang);
    const judge0Record = langRecords.find(r => r.environment === 'judge0' && PASSING_JUDGE0_STATUSES.has(r.validationStatus));
    const localRecord = langRecords.find(r => PASSING_LOCAL_STATUSES.has(r.validationStatus));
    const active = judge0Record || localRecord;

    if (!active) {
      blockers.push(`missing_execution_validation:${lang}`);
      languageSummary[lang] = { validated: false, environment: null };
      continue;
    }

    if (!active.starterCodeValidation?.compiles) {
      blockers.push(`starter_compile_failed:${lang}`);
    }
    if ((active.publicTestSummary?.total || 0) < 1 || (active.publicTestSummary?.failedCount || 0) > 0) {
      blockers.push(`public_tests_unverified:${lang}`);
    }
    if ((active.protectedTestSummary?.total || 0) < 1 || (active.protectedTestSummary?.failedCount || 0) > 0) {
      blockers.push(`protected_tests_unverified:${lang}`);
    }
    if ((active.incorrectSolutionRejection?.rejectedCount || 0) < 1) {
      blockers.push(`incorrect_solution_rejection_missing:${lang}`);
    }

    if (requireJudge0 && !judge0Record) {
      anyJudge0Missing = true;
      blockers.push(`judge0_validation_required:${lang}`);
    }

    if (pool === 'reserved_assessment' && !active.independentVerification?.passed) {
      blockers.push(`independent_verification_required:${lang}`);
    }

    if (pool === 'reserved_assessment') {
      // Provider-independent execution evidence: any approved executor, but it must be recorded, within limits, and bound to hashes.
      if (!['judge0', 'local_sandbox'].includes(active.runtimeConfig?.executor || active.environment)) {
        blockers.push(`execution_provider_evidence_required:${lang}`);
      }
      if (!active.performanceValidation?.passed) blockers.push(`performance_validation_required:${lang}`);
    }

    languageSummary[lang] = {
      validated: true,
      environment: judge0Record ? 'judge0' : active.environment,
      validationStatus: active.validationStatus,
      validatedAt: active.validatedAt,
    };
  }

  const uniqueBlockers = [...new Set(blockers)];
  let status = 'approved';
  if (uniqueBlockers.length > 0) {
    const onlyPendingReview = uniqueBlockers.every(b =>
      b === 'provenance_review_required' || b === 'classification_review_required' || b === 'not_published'
    );
    const onlyPendingJudge0 = uniqueBlockers.every(b => b.startsWith('judge0_validation_required:'));
    if (onlyPendingJudge0 && anyJudge0Missing) {
      status = 'pending_judge0_validation';
    } else if (onlyPendingReview) {
      status = 'pending_review';
    } else {
      status = 'blocked';
    }
  }

  return {
    eligible: uniqueBlockers.length === 0,
    status,
    contentHash,
    testSuiteHash,
    blockers: uniqueBlockers,
    languages: languageSummary,
  };
}

module.exports = {
  assessmentOnly,
  evaluatePublicationEligibility,
  hasReviewedProvenance,
  isMatchingValidationRecord,
};
