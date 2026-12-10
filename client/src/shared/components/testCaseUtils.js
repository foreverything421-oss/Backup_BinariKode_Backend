export const MAX_TEST_CASES = 10;

/** Builds the initial case list from a question's examples (input + expected output). */
export const casesFromExamples = (examples = []) =>
  examples.slice(0, MAX_TEST_CASES).map((ex) => ({ input: ex.input || '', expectedOutput: ex.output || '' }));

/** Equality used to avoid adding the same failing case twice. */
export const sameCase = (a, b) =>
  (a.input || '').replace(/\r\n/g, '\n').trim() === (b.input || '').replace(/\r\n/g, '\n').trim();

/**
 * Appends a case (or focuses an existing identical one). Returns { cases, index } or null when full.
 */
export const addCase = (cases, testCase) => {
  const existing = cases.findIndex((c) => sameCase(c, testCase));
  if (existing >= 0) {
    const next = [...cases];
    next[existing] = { ...next[existing], expectedOutput: testCase.expectedOutput ?? next[existing].expectedOutput };
    return { cases: next, index: existing };
  }
  if (cases.length >= MAX_TEST_CASES) return null;
  return { cases: [...cases, { input: testCase.input || '', expectedOutput: testCase.expectedOutput || '' }], index: cases.length };
};
