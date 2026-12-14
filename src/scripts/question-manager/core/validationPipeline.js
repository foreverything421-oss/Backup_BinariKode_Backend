const { disclosureOf, DISCLOSURE } = require('../../../shared/policies/testCasePolicy');
const {
  SUPPORTED_LANGUAGES,
  computeContentHash,
  computeTestSuiteHash,
  normalizeComparatorConfig,
  normalizeSupportedLanguages,
  compareOutputs,
} = require('../../../shared/policies/masterQuestionIdentity');
const { checkJudge0Health, runCodeDirect } = require('../../../shared/services/judgeService');
const { upsertValidationRecord, expireStaleValidationRecords } = require('../../../platform/services/questionValidation.service');
const { SUBMISSION_STATUS } = require('../../../shared/utils/constants');

const VALIDATOR_VERSION = '1.0.0';

function buildHardcodedFirstSampleCode(language, expectedSample) {
  const sampleText = String(expectedSample ?? '').replace(/\r\n/g, '\n').trim();
  const escaped = JSON.stringify(sampleText);
  if (language === 'python') {
    return `print(${escaped})\n`;
  }
  if (language === 'java') {
    return `public class Solution { public static void main(String[] args) { System.out.println(${escaped}); } }\n`;
  }
  if (language === 'cpp') {
    return `#include <iostream>\nint main() { std::cout << ${escaped} << "\\n"; return 0; }\n`;
  }
  if (language === 'c') {
    return `#include <stdio.h>\nint main(void) { puts(${escaped}); return 0; }\n`;
  }
  return '';
}

function buildEmptyOutputCode(language) {
  if (language === 'python') return 'pass\n';
  if (language === 'java') return 'public class Solution { public static void main(String[] args) {} }\n';
  if (language === 'cpp') return 'int main() { return 0; }\n';
  if (language === 'c') return 'int main(void) { return 0; }\n';
  return '';
}

function getLanguageReference(question, language) {
  if (question.referenceSolutions?.[language]) return question.referenceSolutions[language];
  if (question.referenceSolution && (!question.referenceLanguage || question.referenceLanguage === language)) {
    return question.referenceSolution;
  }
  return '';
}

/**
 * Validates one question + one language across starter compile, full test suite, and incorrect-solution rejection.
 * Never returns raw protected case inputs, expected outputs, actual outputs, or runtime stderr.
 */
async function validateLanguageExecution(question, language, options = {}) {
  const executor = options.executor || runCodeDirect;
  const environment = options.environment || ((await checkJudge0Health()) ? 'judge0' : 'local_sandbox');
  const timeLimitMs = Number(question.timeLimitMs) || 5000;
  const memoryLimitKb = Number(question.memoryLimitKb) || 262144;
  const comparatorConfig = normalizeComparatorConfig(question.comparatorConfig);
  const contentHash = computeContentHash(question);
  const testSuiteHash = computeTestSuiteHash(question);
  const masterQuestionId = question.masterQuestionId || question.master?.masterQuestionId || null;
  const questionId = question._id || null;
  const questionVersion = Number(question.version) || 1;

  const starterCode = question.starterCode?.[language] || '';
  const referenceCode = getLanguageReference(question, language);
  const cases = Array.isArray(question.testCases) ? question.testCases : [];
  const publicCases = cases.filter(tc => disclosureOf(tc) === DISCLOSURE.SAMPLE);
  const nonSampleCases = cases.filter(tc => disclosureOf(tc) !== DISCLOSURE.SAMPLE);

  const baseRecord = {
    masterQuestionId,
    questionId,
    questionVersion,
    contentHash,
    testSuiteHash,
    referenceSolutionVersion: Number(question.referenceSolutions?.version) || 1,
    language,
    runtimeVersion: `node-${process.version}/${environment}`,
    runtimeConfig: { executor: environment },
    comparatorConfig,
    timeLimitMs,
    memoryLimitKb,
    environment,
    validatorVersion: VALIDATOR_VERSION,
    validatedAt: new Date(),
  };

  if (!referenceCode.trim()) {
    return {
      ...baseRecord,
      validationStatus: 'rejected',
      failureCategory: 'missing_reference_solution',
      publicTestSummary: { total: publicCases.length, passed: 0, failedCount: publicCases.length },
      protectedTestSummary: { total: nonSampleCases.length, passed: 0, failedCount: nonSampleCases.length },
      starterCodeValidation: { compiles: false, status: 'skipped_missing_reference', failureCategory: null },
      incorrectSolutionRejection: { testedCount: 0, rejectedCount: 0, details: [] },
      performanceValidation: { passed: false, maxTimeMs: null, maxMemoryKb: null },
    };
  }

  let starterCompiles = false;
  let starterStatus = 'not_checked';
  let starterFailure = null;
  if (!starterCode.trim()) {
    starterStatus = 'missing_starter_code';
    starterFailure = 'missing_starter_code';
  } else {
    try {
      const sampleInput = cases[0]?.input || '';
      const starterRes = await executor(starterCode, language, sampleInput, timeLimitMs, memoryLimitKb);
      starterCompiles = starterRes?.status === SUBMISSION_STATUS.ACCEPTED;
      starterStatus = starterRes?.status || 'unknown';
      if (!starterCompiles) starterFailure = starterRes?.status || 'compile_error';
    } catch {
      starterCompiles = false;
      starterStatus = 'execution_error';
      starterFailure = 'starter_execution_error';
    }
  }

  // Execute reference solution on all cases (sanitized)
  let publicPassed = 0;
  let protectedPassed = 0;
  let maxTimeMs = 0;
  let failureCategory = starterFailure;

  const inputs = cases.map(tc => String(tc.input ?? ''));
  let refRuns = [];
  try {
    const rawRuns = await executor(referenceCode, language, inputs, timeLimitMs, memoryLimitKb);
    refRuns = Array.isArray(rawRuns) ? rawRuns : [rawRuns];
  } catch {
    refRuns = cases.map(() => ({ status: SUBMISSION_STATUS.INTERNAL_ERROR }));
    failureCategory = failureCategory || 'execution_error';
  }

  cases.forEach((tc, index) => {
    const run = refRuns[index] || {};
    if (typeof run.executionTimeMs === 'number' && run.executionTimeMs > maxTimeMs) {
      maxTimeMs = run.executionTimeMs;
    }
    const isPublic = disclosureOf(tc) === DISCLOSURE.SAMPLE;
    const matched = run.status === SUBMISSION_STATUS.ACCEPTED &&
      compareOutputs(run.stdout, tc.expectedOutput, comparatorConfig);
    if (matched) {
      if (isPublic) publicPassed++;
      else protectedPassed++;
    } else if (!failureCategory) {
      failureCategory = isPublic
        ? `public_${run.status || 'wrong_answer'}`
        : `protected_${run.status || 'wrong_answer'}`;
    }
  });

  // Incorrect-solution rejection tests (hardcoded sample + empty output + problem-specific mutants)
  const wrongCandidates = [
    ...(publicCases[0] ? [{ name: 'hardcoded_first_sample', code: buildHardcodedFirstSampleCode(language, publicCases[0].expectedOutput) }] : []),
    { name: 'empty_output', code: buildEmptyOutputCode(language) },
    ...(Array.isArray(question.extraWrongSolutions?.[language]) ? question.extraWrongSolutions[language] : []),
    ...(Array.isArray(options.extraWrongSolutions?.[language]) ? options.extraWrongSolutions[language] : []),
  ].filter(w => w.code && w.code.trim());

  const wrongDetails = [];
  for (const mutant of wrongCandidates) {
    try {
      const mRunsRaw = await executor(mutant.code, language, inputs, timeLimitMs, memoryLimitKb);
      const mRuns = Array.isArray(mRunsRaw) ? mRunsRaw : [mRunsRaw];
      const allPassed = mRuns.length === cases.length && cases.every((tc, idx) =>
        mRuns[idx]?.status === SUBMISSION_STATUS.ACCEPTED &&
        compareOutputs(mRuns[idx].stdout, tc.expectedOutput, comparatorConfig)
      );
      wrongDetails.push({
        name: mutant.name,
        rejected: !allPassed,
        actualVerdict: allPassed ? 'accepted_unexpectedly' : 'rejected',
      });
    } catch {
      wrongDetails.push({ name: mutant.name, rejected: true, actualVerdict: 'rejected_error' });
    }
  }
  const rejectedCount = wrongDetails.filter(d => d.rejected).length;
  if (wrongDetails.length > 0 && rejectedCount < wrongDetails.length && !failureCategory) {
    failureCategory = 'weak_test_suite_failed_to_reject_mutant';
  }

  const allCasesPassed = publicPassed === publicCases.length && protectedPassed === nonSampleCases.length;
  const allWrongRejected = wrongDetails.length > 0 && rejectedCount === wrongDetails.length;
  const passed = starterCompiles && allCasesPassed && allWrongRejected;

  return {
    ...baseRecord,
    validationStatus: !passed
      ? 'rejected'
      : environment === 'judge0'
        ? 'judge0_execution_validated'
        : 'locally_execution_validated',
    publicTestSummary: {
      total: publicCases.length,
      passed: publicPassed,
      failedCount: publicCases.length - publicPassed,
    },
    protectedTestSummary: {
      total: nonSampleCases.length,
      passed: protectedPassed,
      failedCount: nonSampleCases.length - protectedPassed,
    },
    starterCodeValidation: {
      compiles: starterCompiles,
      status: starterStatus,
      failureCategory: starterFailure,
    },
    incorrectSolutionRejection: {
      testedCount: wrongDetails.length,
      rejectedCount,
      details: wrongDetails,
    },
    independentVerification: options.independentVerification || { method: 'none', passed: false, casesChecked: 0 },
    performanceValidation: {
      passed: allCasesPassed && maxTimeMs <= timeLimitMs,
      maxTimeMs,
      maxMemoryKb: null,
    },
    failureCategory,
    restrictedEvidenceRef: options.restrictedEvidenceRef || null,
  };
}

/**
 * Validates all requested/supported languages for a MasterQuestion or Question document.
 */
async function validateQuestionSuite(question, options = {}) {
  const languages = Array.isArray(options.languages) && options.languages.length
    ? options.languages.filter(lang => SUPPORTED_LANGUAGES.includes(lang))
    : normalizeSupportedLanguages(question.supportedLanguages);

  const records = [];
  for (const lang of languages) {
    const record = await validateLanguageExecution(question, lang, options);
    if (options.persist !== false) {
      const saved = await upsertValidationRecord(record);
      records.push(saved);
    } else {
      records.push(record);
    }
  }

  if (options.persist !== false && (question.masterQuestionId || question._id)) {
    await expireStaleValidationRecords({
      masterQuestionId: question.masterQuestionId || question.master?.masterQuestionId || null,
      questionId: question._id && !question.masterQuestionId ? question._id : null,
      currentContentHash: computeContentHash(question),
      currentTestSuiteHash: computeTestSuiteHash(question),
    });
  }

  return records;
}

module.exports = {
  VALIDATOR_VERSION,
  validateLanguageExecution,
  validateQuestionSuite,
};
