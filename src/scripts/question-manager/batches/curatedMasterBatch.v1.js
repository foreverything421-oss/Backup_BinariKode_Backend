const { CURATED_QUESTIONS } = require('../seed/curatedQuestions');
const { getStarterTemplates } = require('../templates/starterTemplates');
const { specifications: fiveSimple } = require('../repairs/fiveSimpleProblems');
const { specifications: verified25 } = require('../repairs/verifiedBatch25');
const { specifications: nextBatch } = require('../repairs/nextCuratedBatch');
const { specifications: secondBatch } = require('../repairs/secondCuratedBatch');
const { specifications: fiveInt } = require('../repairs/fiveIntegerProblems');
const { specifications: fiveMix } = require('../repairs/fiveMixedProblems');
const { specifications: quoted } = require('../repairs/quotedInputProblems');
const palindromeRepair = require('../repairs/palindromeNumber');
const validParenRepair = require('../repairs/validParentheses');
const { EXPANDED_TESTS, SOLUTIONS_4LANG } = require('./curated4LangUpgrade.v1');

const DEFAULT_C_STARTER = `#include <stdio.h>\n\nint main(void) {\n    // Write your solution here\n    return 0;\n}\n`;

// Taxonomy v1 classifications for the 39 consolidated curated/repair master problems
const TAXONOMY_MAP = {
  'fibonacci-number': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.fibonacci'], patternIds: ['loops'], difficultyScore: 2, usage: ['core-learning'] },
  'power-of-two': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.powers'], patternIds: ['divisibility'], difficultyScore: 2, usage: ['core-learning'] },
  'sqrt-x': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'searching', subtopicIds: ['searching.binary-search'], patternIds: ['binary-search'], difficultyScore: 3, usage: ['core-learning'] },
  'search-insert-position': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'searching', subtopicIds: ['searching.lower-upper-bound'], patternIds: ['boundary-search'], difficultyScore: 3, usage: ['core-learning'] },
  'valid-perfect-square': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'searching', subtopicIds: ['searching.binary-search'], patternIds: ['binary-search'], difficultyScore: 3, usage: ['core-learning'] },
  'two-sum': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'hashing', subtopicIds: ['hashing.complement-lookup'], patternIds: ['complement-lookup'], difficultyScore: 2, usage: ['core-learning'] },
  'palindrome-number': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.digits'], patternIds: ['digit-processing'], difficultyScore: 2, usage: ['core-learning'] },
  'valid-parentheses': { level: 'intermediate', stage: 'core_learning', primaryTopicId: 'stack-queue', subtopicIds: ['stack-queue.stack'], patternIds: ['expression-parsing'], difficultyScore: 3, usage: ['core-learning'] },
  'maximum-subarray-sum': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', subtopicIds: ['arrays.basic-subarrays'], patternIds: ['subarray-processing'], difficultyScore: 5, usage: ['core-learning'] },
  'reverse-a-string': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.reversal'], patternIds: ['opposite-pointers'], difficultyScore: 2, usage: ['core-learning'] },
  'binary-search': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'searching', subtopicIds: ['searching.binary-search'], patternIds: ['binary-search'], difficultyScore: 2, usage: ['core-learning'] },
  'find-missing-number': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', subtopicIds: ['arrays.traversal'], patternIds: ['traversal'], difficultyScore: 2, usage: ['core-learning'] },
  'contains-duplicate': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'hashing', subtopicIds: ['hashing.duplicate-detection'], patternIds: ['duplicate-detection'], difficultyScore: 2, usage: ['core-learning'] },
  'best-time-to-buy-and-sell-stock': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', subtopicIds: ['arrays.min-max'], patternIds: ['traversal'], difficultyScore: 3, usage: ['core-learning'] },
  'valid-anagram': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.anagrams'], patternIds: ['anagram'], difficultyScore: 2, usage: ['core-learning'] },
  'merge-two-sorted-arrays': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'two-pointers', subtopicIds: ['two-pointers.sorted-merging'], patternIds: ['merging'], difficultyScore: 3, usage: ['core-learning'] },
  'move-zeroes': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'two-pointers', subtopicIds: ['two-pointers.in-place'], patternIds: ['in-place'], difficultyScore: 3, usage: ['core-learning'] },
  'climbing-stairs': { level: 'advanced', stage: 'core_learning', primaryTopicId: 'dynamic-programming', subtopicIds: ['dynamic-programming.one-dimensional'], patternIds: ['tabulation'], difficultyScore: 3, usage: ['core-learning'] },
  'majority-element': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', subtopicIds: ['arrays.frequency'], patternIds: ['frequency-map'], difficultyScore: 3, usage: ['core-learning'] },
  'valid-palindrome': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.palindromes'], patternIds: ['palindrome'], difficultyScore: 3, usage: ['core-learning'] },
  'product-of-array-except-self': { level: 'intermediate', stage: 'core_learning', primaryTopicId: 'prefix-sums', subtopicIds: ['prefix-sums.prefix-suffix-products'], patternIds: ['prefix-suffix'], difficultyScore: 6, usage: ['core-learning'] },
  'rotate-array': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', subtopicIds: ['arrays.rotation'], patternIds: ['rotation'], difficultyScore: 5, usage: ['core-learning'] },
  'container-with-most-water': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'two-pointers', subtopicIds: ['two-pointers.opposite-direction'], patternIds: ['opposite-pointers'], difficultyScore: 6, usage: ['core-learning'] },
  'coin-change': { level: 'advanced', stage: 'core_learning', primaryTopicId: 'dynamic-programming', subtopicIds: ['dynamic-programming.knapsack'], patternIds: ['knapsack'], difficultyScore: 7, usage: ['core-learning'] },
  'find-peak-element': { level: 'intermediate', stage: 'core_learning', primaryTopicId: 'advanced-binary-search', subtopicIds: ['advanced-binary-search.boundary-search'], patternIds: ['boundary-search'], difficultyScore: 6, usage: ['core-learning'] },
  'trapping-rain-water': { level: 'intermediate', stage: 'core_learning', primaryTopicId: 'stack-queue', subtopicIds: ['stack-queue.monotonic-stack'], patternIds: ['opposite-pointers'], difficultyScore: 9, usage: ['core-learning'] },
  'longest-palindromic-substring': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.palindromes'], patternIds: ['palindrome'], difficultyScore: 7, usage: ['core-learning'] },
  'reverse-integer': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.digits'], patternIds: ['digit-processing'], difficultyScore: 5, usage: ['core-learning'] },
  'happy-number': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'hashing', subtopicIds: ['hashing.hashset'], patternIds: ['digit-processing'], difficultyScore: 3, usage: ['core-learning'] },
  'ugly-number': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.divisibility'], patternIds: ['divisibility'], difficultyScore: 3, usage: ['core-learning'] },
  'hamming-distance': { level: 'advanced', stage: 'core_learning', primaryTopicId: 'bit-manipulation', subtopicIds: ['bit-manipulation.bit-counting'], patternIds: ['xor'], difficultyScore: 3, usage: ['core-learning'] },
  'number-of-steps-to-reduce-a-number-to-zero': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.divisibility'], patternIds: ['loops'], difficultyScore: 2, usage: ['core-learning'] },
  'fizz-buzz': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'loops-patterns', subtopicIds: ['loops-patterns.iteration'], patternIds: ['loops', 'divisibility'], difficultyScore: 1, usage: ['core-learning'] },
  'plus-one': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'arrays', subtopicIds: ['arrays.traversal'], patternIds: ['traversal'], difficultyScore: 2, usage: ['core-learning'] },
  'add-binary': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.traversal'], patternIds: ['traversal'], difficultyScore: 3, usage: ['core-learning'] },
  'count-primes': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.sieve'], patternIds: ['number-theory'], difficultyScore: 6, usage: ['core-learning'] },
  'is-subsequence': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.subsequences'], patternIds: ['same-direction-pointers'], difficultyScore: 3, usage: ['core-learning'] },
  'length-of-last-word': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'strings', subtopicIds: ['strings.word-processing'], patternIds: ['traversal'], difficultyScore: 2, usage: ['core-learning'] },
  'excel-sheet-column-number': { level: 'beginner', stage: 'core_learning', primaryTopicId: 'mathematics', subtopicIds: ['mathematics.powers'], patternIds: ['number-theory'], difficultyScore: 3, usage: ['core-learning'] },
};

const toSlug = title => String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function mergeTestCases(baseCases = [], extraCases = []) {
  const seen = new Set();
  const merged = [];
  for (const tc of [...baseCases, ...extraCases]) {
    const key = String(tc?.input ?? '').replace(/\r\n/g, '\n');
    if (seen.has(key) || typeof tc?.expectedOutput !== 'string') continue;
    seen.add(key);
    merged.push({
      input: String(tc.input ?? ''),
      expectedOutput: String(tc.expectedOutput),
      disclosure: tc.disclosure || (tc.isHidden === false ? 'public_sample' : 'protected'),
      isHidden: tc.disclosure ? tc.disclosure !== 'public_sample' : tc.isHidden !== false,
    });
  }
  if (merged.length > 0 && !merged.some(tc => tc.disclosure === 'public_sample')) {
    merged[0].disclosure = 'public_sample';
    merged[0].isHidden = false;
  }
  return merged;
}

function buildCuratedMasterSpecs() {
  const templates = { ...getStarterTemplates(), c: DEFAULT_C_STARTER };
  const repairMap = new Map();

  for (const [title, spec] of Object.entries(fiveSimple)) repairMap.set(toSlug(title), { title, ...spec, refLang: 'python' });
  for (const [slug, spec] of Object.entries(verified25)) repairMap.set(slug, { ...spec, refLang: 'java' });
  for (const [slug, spec] of Object.entries(nextBatch)) repairMap.set(slug, { ...spec, refLang: 'java' });
  for (const [slug, spec] of Object.entries(secondBatch)) repairMap.set(slug, { ...spec, refLang: 'java' });
  for (const [title, spec] of Object.entries(fiveInt)) repairMap.set(toSlug(title), { title, ...spec, refLang: 'python' });
  for (const [title, spec] of Object.entries(fiveMix)) repairMap.set(toSlug(title), { title, ...spec, refLang: 'python' });
  for (const [title, spec] of Object.entries(quoted)) repairMap.set(toSlug(title), { title, ...spec, refLang: 'python' });
  repairMap.set('palindrome-number', { title: 'Palindrome Number', ...palindromeRepair, refLang: 'java' });
  repairMap.set('valid-parentheses', { title: 'Valid Parentheses', ...validParenRepair, refLang: 'java' });

  const curatedBySlug = new Map(CURATED_QUESTIONS.map(q => [q.slug, q]));
  const allSlugs = [...new Set([...curatedBySlug.keys(), ...repairMap.keys()])];

  return allSlugs.map(slug => {
    const base = curatedBySlug.get(slug);
    const rep = repairMap.get(slug);
    const title = rep?.title || base?.title || slug;
    const tax = TAXONOMY_MAP[slug] || {
      level: 'beginner',
      stage: 'core_learning',
      primaryTopicId: 'arrays',
      subtopicIds: ['arrays.traversal'],
      patternIds: ['traversal'],
      difficultyScore: 4,
      usage: ['core-learning'],
    };

    const refLang = rep?.refLang || 'java';
    const refCode = rep?.referenceSolution || base?.referenceSolution || '';
    const extraLangs = SOLUTIONS_4LANG[slug] || {};
    const referenceSolutions = { [refLang]: refCode, ...extraLangs, version: 1 };
    const sampleExamples = base?.examples?.length ? base.examples : [{ input: String(rep?.testCases?.[0]?.input || '1\n'), output: String(rep?.testCases?.[0]?.expectedOutput || '1'), explanation: 'Sample case' }];
    const testCases = EXPANDED_TESTS[slug]
      ? EXPANDED_TESTS[slug].map(tc => ({ ...tc }))
      : mergeTestCases(
          base?.testCases || sampleExamples.map(ex => ({ input: ex.input, expectedOutput: ex.output, isHidden: false, disclosure: 'public_sample' })),
          rep?.testCases || []
        );
    // Ensure up to 2 debugging cases are marked cleanly alongside protected cases
    let debugAssigned = testCases.filter(tc => tc.disclosure === 'debugging').length;
    for (const tc of testCases) {
      if (debugAssigned >= 2) break;
      if (tc.disclosure === 'protected') {
        tc.disclosure = 'debugging';
        debugAssigned++;
      }
    }

    const score = tax.difficultyScore;
    const difficulty = score >= 9 ? 'Hard' : score >= 5 ? 'Medium' : 'Easy';
    let outputFormat = rep?.outputFormat || base?.outputFormat || 'Print the computed answer to standard output.';
    if (slug === 'two-sum') outputFormat = 'Print the two 0-based indices separated by a space (smaller index first).';
    if (slug === 'find-peak-element') outputFormat = 'Print the 0-based index of the peak element.';

    return {
      masterQuestionId: `mq_${slug}`,
      kind: 'programming',
      title,
      slug,
      description: rep?.description || base?.description || `Solve ${title} reading from standard input and printing to standard output.`,
      inputFormat: rep?.inputFormat || base?.inputFormat || 'Read input from standard input as shown in the example.',
      outputFormat,
      constraints: base?.constraints?.length ? base.constraints : ['Constraints fit within 32-bit/64-bit integer and 256 MB memory limits.'],
      examples: sampleExamples,
      difficulty,
      tags: base?.tags || [],
      starterCode: base?.starterCode ? { c: DEFAULT_C_STARTER, ...base.starterCode } : templates,
      referenceSolutions,
      supportedLanguages: ['java', 'cpp', 'c', 'python'],
      testCases,
      status: 'draft',
      sourceType: 'master_curated',
      originReference: `batches/curatedMasterBatch.v1.js:${slug}`,
      provenance: {
        source: 'imported',
        license: 'unknown',
        evidenceReference: 'repository:curatedQuestions+repairs (pending source review)',
        reviewStatus: 'pending',
      },
      learning: {
        taxonomyVersion: 1,
        level: tax.level,
        stage: tax.stage,
        primaryTopicId: tax.primaryTopicId,
        secondaryTopicIds: [],
        subtopicIds: tax.subtopicIds,
        objectiveIds: tax.subtopicIds.map(s => `${s}.apply`),
        patternIds: tax.patternIds,
        prerequisiteIds: [],
        difficultyScore: score,
        estimatedTimeMinutes: score >= 7 ? 30 : score >= 4 ? 20 : 12,
        usage: tax.usage,
        pool: 'public_practice',
        reviewStatus: 'draft',
      },
      timeLimitMs: 5000,
      memoryLimitKb: 262144,
    };
  });
}

module.exports = { buildCuratedMasterSpecs, TAXONOMY_MAP };
