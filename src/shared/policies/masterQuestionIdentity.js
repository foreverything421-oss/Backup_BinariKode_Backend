const { createHash } = require('node:crypto');
const { disclosureOf } = require('./testCasePolicy');

const SUPPORTED_LANGUAGES = Object.freeze(['java', 'cpp', 'c', 'python']);
const COMPARATOR_MODES = Object.freeze(['trimmed_exact', 'line_tokens', 'unordered_lines', 'float_tolerance']);

function sha256Hex(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function normalizeText(value) {
  return String(value ?? '').replace(/\r\n/g, '\n').trim();
}

function normalizeComparatorConfig(config = {}) {
  const mode = COMPARATOR_MODES.includes(config?.mode) ? config.mode : 'trimmed_exact';
  return {
    mode,
    caseSensitive: config?.caseSensitive !== false,
    floatTolerance: typeof config?.floatTolerance === 'number' && Number.isFinite(config.floatTolerance)
      ? config.floatTolerance
      : null,
  };
}

function normalizeSupportedLanguages(languages) {
  const list = Array.isArray(languages) && languages.length
    ? languages.map(lang => String(lang).toLowerCase().trim()).filter(lang => SUPPORTED_LANGUAGES.includes(lang))
    : [...SUPPORTED_LANGUAGES];
  return [...new Set(list)].sort();
}

function normalizeStarterCode(starterCode = {}) {
  const normalized = {};
  for (const lang of SUPPORTED_LANGUAGES) {
    normalized[lang] = normalizeText(starterCode?.[lang] || '');
  }
  return normalized;
}

function normalizeExamples(examples = []) {
  return (Array.isArray(examples) ? examples : []).map(ex => ({
    input: String(ex?.input ?? '').replace(/\r\n/g, '\n'),
    output: normalizeText(ex?.output),
    explanation: normalizeText(ex?.explanation),
  }));
}

function computeContentHash(question = {}) {
  if (question.kind === 'mcq' || (question.mcq && !question.starterCode)) {
    return sha256Hex({
      kind: 'mcq',
      title: normalizeText(question.title),
      description: normalizeText(question.description),
      difficulty: question.difficulty || 'Medium',
      mcq: {
        prompt: normalizeText(question.mcq?.prompt || question.description),
        options: (question.mcq?.options || []).map(opt => ({
          id: String(opt?.id || ''),
          text: normalizeText(opt?.text),
        })),
        correctOptionIds: [...(question.mcq?.correctOptionIds || [])].map(String).sort(),
        multipleCorrect: Boolean(question.mcq?.multipleCorrect),
        explanation: normalizeText(question.mcq?.explanation),
      },
    });
  }

  return sha256Hex({
    kind: 'programming',
    description: normalizeText(question.description),
    inputFormat: normalizeText(question.inputFormat),
    outputFormat: normalizeText(question.outputFormat),
    constraints: (Array.isArray(question.constraints) ? question.constraints : []).map(normalizeText),
    difficulty: question.difficulty || 'Easy',
    examples: normalizeExamples(question.examples),
    starterCode: normalizeStarterCode(question.starterCode),
    timeLimitMs: Number(question.timeLimitMs) || 5000,
    memoryLimitKb: Number(question.memoryLimitKb) || 262144,
    supportedLanguages: normalizeSupportedLanguages(question.supportedLanguages),
    comparatorConfig: normalizeComparatorConfig(question.comparatorConfig),
  });
}

function computeTestSuiteHash(question = {}) {
  if (question.kind === 'mcq' && !Array.isArray(question.testCases)) {
    return sha256Hex({ kind: 'mcq', options: question.mcq?.correctOptionIds || [] });
  }
  const normalizedCases = (Array.isArray(question.testCases) ? question.testCases : []).map(tc => ({
    input: String(tc?.input ?? '').replace(/\r\n/g, '\n'),
    expectedOutput: normalizeText(tc?.expectedOutput),
    disclosure: disclosureOf(tc || {}),
  }));
  return sha256Hex(normalizedCases);
}

function computeSpecificationHash(question = {}) {
  return sha256Hex([computeContentHash(question), computeTestSuiteHash(question)]);
}

function deriveMasterQuestionId(questionOrSlug) {
  if (typeof questionOrSlug === 'object' && questionOrSlug?.master?.masterQuestionId) {
    return questionOrSlug.master.masterQuestionId;
  }
  if (typeof questionOrSlug === 'object' && questionOrSlug?.masterQuestionId) {
    return questionOrSlug.masterQuestionId;
  }
  const raw = typeof questionOrSlug === 'string'
    ? questionOrSlug
    : (questionOrSlug?.slug || questionOrSlug?.title || '');
  const slug = String(raw)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  if (!slug) {
    throw new Error('Cannot derive masterQuestionId from empty slug or title.');
  }
  return `mq_${slug}`;
}

// Whitespace-insensitive at line level (like LeetCode): CRLF/LF, spaces at line starts/ends, repeated spaces and blank lines at either end do not matter.
function normalizeOutputText(raw) {
  return String(raw ?? '').replace(/\r\n?/g, '\n').split('\n').map(line => line.trim().replace(/[ \t]+/g, ' ')).join('\n').trim();
}

function compareOutputs(actualRaw, expectedRaw, comparatorConfig = {}) {
  const cfg = normalizeComparatorConfig(comparatorConfig);
  let actual = normalizeOutputText(actualRaw);
  let expected = normalizeOutputText(expectedRaw);
  if (!cfg.caseSensitive) {
    actual = actual.toLowerCase();
    expected = expected.toLowerCase();
  }
  if (cfg.mode === 'line_tokens') {
    const tokenize = text => text.split('\n').map(line => line.trim().split(/\s+/).filter(Boolean).join(' ')).filter(Boolean);
    const aLines = tokenize(actual);
    const eLines = tokenize(expected);
    return aLines.length === eLines.length && aLines.every((line, i) => line === eLines[i]);
  }
  if (cfg.mode === 'unordered_lines') {
    const aLines = actual.split('\n').map(l => l.trim()).filter(Boolean).sort();
    const eLines = expected.split('\n').map(l => l.trim()).filter(Boolean).sort();
    return aLines.length === eLines.length && aLines.every((line, i) => line === eLines[i]);
  }
  if (cfg.mode === 'float_tolerance') {
    const tol = typeof cfg.floatTolerance === 'number' ? cfg.floatTolerance : 1e-6;
    const aTokens = actual.split(/\s+/).filter(Boolean);
    const eTokens = expected.split(/\s+/).filter(Boolean);
    if (aTokens.length !== eTokens.length) return false;
    return aTokens.every((tok, i) => {
      const aNum = Number(tok);
      const eNum = Number(eTokens[i]);
      if (Number.isFinite(aNum) && Number.isFinite(eNum)) {
        return Math.abs(aNum - eNum) <= tol * Math.max(1, Math.abs(eNum));
      }
      return tok === eTokens[i];
    });
  }
  return actual === expected;
}

function evaluateInstitutionCopyState(institutionQuestion, masterQuestion) {
  if (!institutionQuestion) {
    return { status: 'missing', contentDrift: true, testSuiteDrift: true };
  }
  if (institutionQuestion.createdBy && !institutionQuestion.master?.masterQuestionId) {
    return { status: 'teacher_private', contentDrift: false, testSuiteDrift: false };
  }
  if (institutionQuestion.master?.institutionOverrideStatus === 'teacher_private') {
    return { status: 'teacher_private', contentDrift: false, testSuiteDrift: false };
  }
  if (!institutionQuestion.master?.masterQuestionId) {
    return { status: 'unmapped', contentDrift: true, testSuiteDrift: true };
  }
  if (!masterQuestion) {
    return {
      status: institutionQuestion.master.institutionOverrideStatus || 'unmapped',
      contentDrift: false,
      testSuiteDrift: false,
    };
  }

  const instContentHash = computeContentHash(institutionQuestion);
  const instTestHash = computeTestSuiteHash(institutionQuestion);
  const masterContentHash = masterQuestion.contentHash || computeContentHash(masterQuestion);
  const masterTestHash = masterQuestion.testSuiteHash || computeTestSuiteHash(masterQuestion);
  const recordedContentHash = institutionQuestion.master.contentHash;
  const recordedTestHash = institutionQuestion.master.testSuiteHash;

  const contentMatchesMaster = instContentHash === masterContentHash;
  const testMatchesMaster = instTestHash === masterTestHash;

  // If the institution copy was edited locally since it was synced from a master version
  const editedLocallyAfterSync =
    institutionQuestion.master.institutionOverrideStatus === 'locally_modified' ||
    (recordedContentHash && instContentHash !== recordedContentHash && !contentMatchesMaster) ||
    (recordedTestHash && instTestHash !== recordedTestHash && !testMatchesMaster);

  if (editedLocallyAfterSync) {
    return {
      status: 'locally_modified',
      contentDrift: !contentMatchesMaster,
      testSuiteDrift: !testMatchesMaster,
    };
  }

  const versionBehind =
    Number(institutionQuestion.master.lastSyncedVersion || 0) < Number(masterQuestion.version || 1);
  if (!contentMatchesMaster || !testMatchesMaster || versionBehind) {
    return {
      status: 'sync_eligible',
      contentDrift: !contentMatchesMaster,
      testSuiteDrift: !testMatchesMaster,
    };
  }

  return { status: 'synced', contentDrift: false, testSuiteDrift: false };
}

module.exports = {
  SUPPORTED_LANGUAGES,
  COMPARATOR_MODES,
  sha256Hex,
  normalizeComparatorConfig,
  normalizeSupportedLanguages,
  computeContentHash,
  computeTestSuiteHash,
  computeSpecificationHash,
  deriveMasterQuestionId,
  compareOutputs,
  normalizeOutputText,
  evaluateInstitutionCopyState,
};
