// Disclosure is independent of whether a case contributes to evaluation.
const DISCLOSURE = Object.freeze({ SAMPLE: 'public_sample', DEBUG: 'debugging', PROTECTED: 'protected' });

function disclosureOf(testCase) {
  if (testCase.disclosure !== undefined && testCase.disclosure !== null) {
    return Object.values(DISCLOSURE).includes(testCase.disclosure) ? testCase.disclosure : DISCLOSURE.PROTECTED;
  }
  // Missing legacy flags are never considered public.
  return testCase.isHidden === false ? DISCLOSURE.SAMPLE : DISCLOSURE.PROTECTED;
}

const isPublicSample = (testCase) => disclosureOf(testCase) === DISCLOSURE.SAMPLE;
const canRevealCase = (testCase, mode) => isPublicSample(testCase) || (mode === 'practice' && disclosureOf(testCase) === DISCLOSURE.DEBUG);

function publicQuestion(question, { includeSamples = true } = {}) {
  const dto = {};
  for (const key of ['_id', 'collegeId', 'departmentId', 'title', 'slug', 'description', 'difficulty', 'tags',
    'inputFormat', 'outputFormat', 'constraints', 'version', 'status', 'timeLimitMs', 'memoryLimitKb', 'createdAt', 'updatedAt']) {
    if (question[key] !== undefined) dto[key] = question[key];
  }
  dto.examples = (question.examples || []).map(({ input, output, explanation }) => ({ input, output, explanation }));
  dto.starterCode = Object.fromEntries(['java', 'cpp', 'c', 'python'].map(language => [language, question.starterCode?.[language] || '']));
  if (question.createdBy) {
    const author = question.createdBy;
    dto.createdBy = author.fullName !== undefined
      ? { _id: author._id, fullName: author.fullName, role: author.role }
      : author._id || author;
  }
  if (includeSamples) dto.testCases = (question.testCases || []).filter(isPublicSample)
    .map(({ input, expectedOutput }) => ({ input, expectedOutput }));
  return dto;
}

module.exports = { DISCLOSURE, disclosureOf, isPublicSample, canRevealCase, publicQuestion };
