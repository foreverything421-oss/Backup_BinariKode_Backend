#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { taxonomy, requirements, topicById, subtopicById, validateClassification } = require('../../../shared/policies/learningTaxonomy');
const { decodeHtmlEntities } = require('./decodeHtmlEntities');
const { auditQuestion } = require('./questionAudit');
const { getAllAuthoredMasterItems } = require('../batches/masterBankBatchRunner');

const normalizeTitle = text => String(text || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const REQUIREMENT_TO_SLUG = {
  // Foundation
  'programming-basics:hello-world': 'fd-pb-hello-world',
  'programming-basics:print-a-given-message': 'foundation-echo-greeting',
  'programming-basics:print-multiple-lines': 'fd-pb-three-lines',
  'programming-basics:print-numbers': 'fd-pb-print-range-five',
  'programming-basics:understand-basic-program-execution': 'fd-pb-execution-trace-double',
  'variables:swap-two-numbers': 'foundation-swap-two-signed-integers',
  'variables:convert-integer-to-floating-point': 'fd-var-type-conversion-ratio',
  'variables:calculate-simple-interest': 'fd-var-simple-interest',
  'variables:calculate-average-of-numbers': 'foundation-three-number-stats',
  'input-output:read-and-print-an-integer': 'fd-io-read-echo-int',
  'input-output:read-two-numbers': 'fd-io-two-line-sum',
  'input-output:print-student-details': 'fd-io-csv-triple',
  'input-output:calculate-sum-of-two-inputs': 'fd-var-signed-64bit-sum',
  'input-output:format-decimal-output': 'fd-io-decimal-three-places',
  'input-output:read-and-print-a-string': 'fd-io-read-full-line',
  'operators:basic-calculator': 'fd-op-arithmetic-bundle',
  'operators:find-quotient-and-remainder': 'foundation-quotient-remainder',
  'operators:calculate-area-of-a-rectangle': 'foundation-rectangle-perimeter-area',
  'operators:calculate-percentage': 'fd-io-total-avg-five',
  'conditions:odd-or-even': 'foundation-odd-or-even',
  'conditions:positive-negative-or-zero': 'foundation-classify-integer-sign',
  'conditions:largest-of-two-numbers': 'fd-op-max-equal-diff',
  'conditions:largest-of-three-numbers': 'foundation-largest-of-three',
  'conditions:leap-year': 'foundation-leap-year',
  'conditions:grade-calculator': 'fd-cond-grade-classifier',
  'conditions:voting-eligibility': 'fd-cond-voting-eligibility',
  'conditions:valid-triangle': 'foundation-valid-triangle',
  'conditions:check-divisibility': 'fd-op-divisible-both',
  'conditions:electricity-bill-calculator': 'fd-cond-electricity-slab',
  'loops:print-numbers-from-1-to-n': 'fd-loop-print-1-to-n',
  'loops:print-even-numbers': 'bg-loop-print-evens',
  'loops:print-odd-numbers': 'bg-loop-print-odds',
  'loops:factorial-of-a-number': 'foundation-factorial',
  'loops:multiplication-table': 'fd-loop-multiplication-table',
  'loops:count-digits': 'foundation-count-and-sum-digits',
  'loops:reverse-a-number': 'foundation-reverse-digits',
  'loops:sum-of-digits': 'foundation-count-and-sum-digits',
  'loops:check-palindrome-number': 'foundation-function-palindrome-check',
  'loops:generate-fibonacci-sequence': 'fd-loop-fibonacci-nth',
  'loops:find-factors-of-a-number': 'fd-loop-count-divisors',
  'loops:check-prime-number': 'foundation-prime-check',
  'patterns:square-star-pattern': 'fd-pat-square-grid',
  'patterns:right-angled-triangle': 'foundation-right-star-triangle',
  'patterns:inverted-triangle': 'fd-pat-inverted-triangle',
  'patterns:number-triangle': 'foundation-number-triangle',
  'patterns:pyramid-pattern': 'fd-pat-centered-pyramid',
  'patterns:hollow-rectangle': 'foundation-hollow-rectangle',
  'patterns:diamond-pattern': 'fd-pat-alpha-increasing',
  'patterns:floyd-s-triangle': 'fd-pat-floyd-triangle',
  'functions:function-to-add-two-numbers': 'fd-fn-add-pair',
  'functions:function-to-calculate-factorial': 'fd-fn-factorial-helper',
  'functions:function-to-check-prime-number': 'fd-fn-prime-count-range',
  'functions:function-to-find-maximum': 'fd-fn-max-of-four',
  'functions:function-to-reverse-a-number': 'fd-fn-reverse-compare',
  'functions:function-to-calculate-gcd': 'foundation-function-gcd',
  'functions:function-to-check-palindrome': 'foundation-function-palindrome-check',
  // Beginner
  'mathematics:count-digits': 'bg-math-count-digits',
  'mathematics:prime-number': 'bg-math-prime-check',
  'mathematics:sieve-of-eratosthenes': 'bg-math-sieve-eratosthenes',
  'mathematics:gcd': 'bg-math-gcd',
  'mathematics:factorial': 'bg-loop-factorial',
  'mathematics:sum-of-digits': 'bg-math-sum-of-digits',
  'mathematics:number-divisors': 'bg-math-number-divisors',
  'mathematics:power-of-a-number': 'bg-fund-modular-power',
  'arrays:find-largest-element': 'bg-arr-largest-smallest',
  'arrays:find-second-largest-element': 'bg-arr-second-largest',
  'arrays:find-smallest-element': 'bg-arr-largest-smallest',
  'arrays:check-if-array-is-sorted': 'bg-arr-is-sorted',
  'arrays:reverse-an-array': 'bg-arr-reverse-array',
  'arrays:rotate-array-by-one': 'bg-arr-left-rotate-one',
  'arrays:left-rotate-array': 'bg-arr-left-rotate-k',
  'arrays:right-rotate-array': 'rotate-array',
  'arrays:missing-number': 'find-missing-number',
  'arrays:find-single-occurrence-element': 'bg-arr-single-number-xor',
  'arrays:maximum-consecutive-ones': 'max-consecutive-ones',
  'arrays:find-duplicate-elements': 'bg-arr-find-duplicates',
  'arrays:count-frequency-of-elements': 'bg-hash-frequency-table',
  'arrays:merge-sorted-arrays': 'merge-two-sorted-arrays',
  'arrays:basic-maximum-subarray-problems': 'maximum-subarray-sum',
  'arrays:left-rotate-by-one': 'bg-arr-left-rotate-one',
  'arrays:right-rotate-by-one': 'bg-arr-right-rotate-one',
  'arrays:rotate-by-k-using-extra-space': 'rotate-array',
  'arrays:rotate-by-k-using-reversal': 'bg-arr-left-rotate-k',
  'arrays:rotate-by-k-with-large-k': 'bg-arr-left-rotate-k',
  'strings:count-vowels-and-consonants': 'bg-str-count-vowels-consonants',
  'strings:longest-common-prefix': 'bg-str-longest-common-prefix',
  'strings:first-unique-char': 'bg-str-first-unique-char',
  'strings:first-unique-character': 'bg-str-first-unique-char',
  'strings:remove-duplicate-characters': 'bg-str-remove-duplicates',
  'strings:check-string-rotation': 'bg-str-check-rotation',
  'strings:count-words': 'bg-str-count-words',
  'strings:character-frequency': 'bg-str-char-frequency',
  'strings:toggle-character-case': 'bg-str-toggle-case',
  'strings:remove-spaces': 'bg-str-remove-spaces',
  'strings:basic-string-compression': 'bg-str-run-length-encode',
  'sorting:implement-bubble-sort': 'bg-sort-bubble',
  'sorting:implement-selection-sort': 'bg-sort-selection',
  'sorting:implement-insertion-sort': 'bg-sort-insertion',
  'sorting:sort-numbers-in-ascending-order': 'bg-sort-ascending-list',
  'sorting:sort-numbers-in-descending-order': 'bg-sort-descending',
  'sorting:sort-characters': 'bg-sort-characters',
  'sorting:sort-elements-by-frequency': 'bg-sort-frequency',
  'searching:implement-linear-search': 'bg-search-linear-first',
  'searching:implement-binary-search': 'binary-search',
  'searching:first-occurrence-of-an-element': 'bg-search-first-last-occurrence',
  'searching:last-occurrence-of-an-element': 'bg-search-first-last-occurrence',
  'searching:count-occurrences-in-sorted-array': 'bg-search-count-occurrences',
  'searching:find-floor-and-ceiling': 'bg-search-floor-ceil',
  'hashing:frequency-of-elements': 'bg-hash-frequency-table',
  'hashing:first-repeating-element': 'bg-hash-first-repeating',
  'hashing:first-non-repeating-element': 'bg-hash-first-non-repeating',
  'hashing:check-anagram-using-hashing': 'valid-anagram',
  'hashing:find-common-elements': 'bg-hash-common-elements',
  'hashing:find-elements-appearing-once': 'bg-hash-unique-elements',
  'hashing:count-distinct-elements': 'bg-hash-distinct-count',
  'hashing:find-pair-with-given-sum': 'two-sum',
  'two-pointers:two-sum-ii': 'two-sum-ii-input-array-is-sorted',
  'two-pointers:merge-sorted-arrays': 'merge-two-sorted-arrays',
  'two-pointers:reverse-vowels-of-a-string': 'bg-str-reverse-vowels',
  'two-pointers:pair-with-target-sum': 'bg-tp-sorted-pair-exists',
  'two-pointers:remove-duplicates-using-two-pointers': 'bg-tp-remove-duplicates',
  'recursion:recursive-factorial': 'bg-rec-factorial',
  'recursion:recursive-fibonacci': 'bg-rec-fibonacci',
  'recursion:recursive-sum-of-natural-numbers': 'bg-rec-sum-natural',
  'recursion:print-numbers-recursively': 'bg-rec-print-numbers',
  'recursion:reverse-array-using-recursion': 'bg-rec-reverse-array',
  'recursion:palindrome-using-recursion': 'bg-rec-palindrome',
  'recursion:find-maximum-recursively': 'bg-rec-array-max',
  'recursion:calculate-power-recursively': 'bg-rec-power-mod',
  'complexity:constant-linear': 'bg-comp-o1-range-sum',
  'complexity:quadratic': 'bg-comp-pair-diff-target',
  'complexity:logarithmic': 'bg-comp-log-halving-steps',
  'complexity:nested-loop-analysis': 'bg-comp-nested-loop-count',
  'complexity:auxiliary-space': 'bg-comp-aux-space-prefix',
  'complexity:algorithm-comparison': 'bg-comp-algorithm-compare',
  // Intermediate & Advanced descriptive slug bridges
  'stack-queue:min-stack': 'int-stack-min-stack',
  'stack-queue:next-greater-element': 'int-next-greater-element',
  'graphs:shortest-path-in-unweighted-graph': 'int-graph-bfs-distances',
  'prefix-sums:range-sum-query': 'int-prefix-range-queries',
  'advanced-trees-tries:implement-trie': 'adv-trie-prefix-count',
  'advanced-trees-tries:maximum-xor-of-two-numbers': 'maximum-xor-of-two-numbers-in-an-array',
  'bit-manipulation:maximum-xor': 'maximum-xor-of-two-numbers-in-an-array',
  'range-structures:fenwick-tree': 'adv-fenwick-inversions',
  'range-structures:segment-tree': 'adv-seg-range-sum-mutable',
  'dsu:accounts-merge': 'adv-dsu-accounts-components',
  'advanced-greedy:candy-distribution': 'candy',
  'advanced-greedy:ipo-capital-maximization': 'ipo',
  // Intermediate Missing Req Batch 5 & Advanced Missing Req Batch 3
  'sliding-window:maximum-sum-subarray-of-size-k': 'int-sw-max-sum-size-k',
  'advanced-binary-search:allocate-minimum-pages': 'int-bs-allocate-pages',
  'advanced-binary-search:aggressive-cows': 'int-bs-aggressive-cows',
  'sliding-window:maximum-average-subarray': 'maximum-average-subarray-i',
  'advanced-binary-search:find-smallest-divisor-given-a-threshold': 'find-the-smallest-divisor-given-a-threshold',
  'prefix-sums:running-sum-of-an-array': 'running-sum-of-1d-array',
  'prefix-sums:find-equilibrium-index': 'int-pref-equilibrium-index',
  'prefix-sums:maximum-length-subarray-with-given-sum': 'int-pref-max-len-sum-k',
  'linked-lists:middle-of-linked-list': 'middle-of-the-linked-list',
  'linked-lists:detect-cycle-in-linked-list': 'linked-list-cycle',
  'linked-lists:rotate-linked-list': 'rotate-list',
  'stack-queue:implement-stack': 'int-sq-implement-stack',
  'stack-queue:implement-queue': 'int-sq-implement-queue',
  'stack-queue:next-smaller-element': 'int-sq-next-smaller-element',
  'trees-bst:inorder-traversal': 'binary-tree-inorder-traversal',
  'trees-bst:preorder-traversal': 'binary-tree-preorder-traversal',
  'trees-bst:postorder-traversal': 'binary-tree-postorder-traversal',
  'dynamic-programming:0-1-knapsack': 'adv-dp-0-1-knapsack',
  'dynamic-programming:unbounded-knapsack': 'adv-dp-unbounded-knapsack',
  'advanced-graphs:dijkstra-implementation': 'adv-graph-dijkstra',
  'advanced-graphs:bellman-ford-implementation': 'adv-graph-bellman-ford',
  'advanced-graphs:floyd-warshall-implementation': 'adv-graph-floyd-warshall',
  'advanced-graphs:strongly-connected-components': 'adv-graph-kosaraju-scc',
  'advanced-trees-tries:design-add-and-search-words': 'design-add-and-search-words-data-structure',
  'dsu:implement-disjoint-set-union': 'adv-dsu-implement',
  'dsu:number-of-provinces-using-dsu': 'number-of-provinces-dsu',
  'bit-manipulation:missing-number-using-xor': 'missing-number-xor',
  'advanced-greedy:minimum-refueling-stops': 'minimum-number-of-refueling-stops',
  // Intermediate Missing Req Batch 6A/6B/6C
  'linked-lists:implement-singly-linked-list': 'int-ll-implement-singly',
  'linked-lists:implement-doubly-linked-list': 'int-ll-implement-doubly',
  'linked-lists:remove-nth-node-from-end': 'remove-nth-node-from-end-of-list',
  'backtracking:rat-in-a-maze': 'int-bt-rat-in-a-maze',
  'trees-bst:search-in-a-bst': 'search-in-a-binary-search-tree',
  'trees-bst:insert-into-a-bst': 'insert-into-a-binary-search-tree',
  'trees-bst:lowest-common-ancestor': 'lowest-common-ancestor-of-a-binary-tree',
  'heaps:implement-min-heap': 'int-heap-implement-min',
  'heaps:implement-max-heap': 'int-heap-implement-max',
  'heaps:kth-smallest-element': 'int-heap-kth-smallest',
  'heaps:merge-k-sorted-arrays': 'int-heap-merge-k-sorted-arrays',
  // Batch 7A / 7B / 4A / 4B (Remaining 36 requirements -> 386/386)
  'greedy:activity-selection': 'int-greedy-activity-selection',
  'greedy:fractional-knapsack': 'int-greedy-fractional-knapsack',
  'greedy:minimum-platforms': 'int-greedy-minimum-platforms',
  'graphs:implement-graph-using-adjacency-list': 'int-graph-adj-list',
  'graphs:breadth-first-search': 'int-graph-bfs-traversal',
  'graphs:depth-first-search': 'int-graph-dfs-traversal',
  'graphs:detect-cycle-in-an-undirected-graph': 'int-graph-cycle-undirected',
  'graphs:detect-cycle-in-a-directed-graph': 'int-graph-cycle-directed',
  'graphs:number-of-connected-components': 'int-graph-connected-components',
  'arrays:rotation-under-additional-constraints': 'bg-arr-rotate-parity-constrained',
  'arrays:independent-array-rotation-assessment-variation': 'bg-arr-rotate-k-blocks-assess',
  'advanced-graphs:minimum-spanning-tree': 'adv-graph-mst-kruskal',
  'bit-manipulation:generate-subsets-using-bitmasking': 'adv-bit-subsets-bitmask',
  'range-structures:implement-segment-tree': 'adv-range-implement-segtree',
  'range-structures:implement-fenwick-tree': 'adv-range-implement-fenwick',
  'range-structures:range-minimum-query': 'adv-range-rmq-min',
  'range-structures:range-maximum-query': 'adv-range-rmq-max',
  'range-structures:count-inversions': 'adv-range-count-inversions',
  'range-structures:range-updates-using-lazy-propagation': 'adv-range-lazy-prop',
  'range-structures:range-sum-after-updates': 'adv-range-sum-after-updates',
  'advanced-greedy:job-sequencing-with-deadlines': 'adv-greedy-job-sequencing',
  'advanced-greedy:minimum-number-of-taps-to-water-a-garden': 'minimum-number-of-taps-to-open-to-water-a-garden',
};

// Multi-signal semantic rules (description + tags + input/output/constraints + title)
const SEMANTIC_RULES = [
  { topicId: 'advanced-trees-tries', subtopicId: 'advanced-trees-tries.trie', patternIds: ['prefix-search'], re: /\b(trie|prefix tree|word dictionary|implement trie)\b/i },
  { topicId: 'range-structures', subtopicId: 'range-structures.segment-tree', patternIds: ['segment-tree'], re: /\b(segment tree|fenwick|binary indexed tree|lazy propagation|range sum query - mutable)\b/i },
  { topicId: 'dsu', subtopicId: 'dsu.union-find', patternIds: ['connectivity'], re: /\b(union[- ]find|disjoint set|redundant connection|accounts merge|make network connected)\b/i },
  { topicId: 'advanced-graphs', subtopicId: 'advanced-graphs.topological-sort', patternIds: ['topological-sort'], re: /\b(topological|prerequisite|course schedule|alien dictionary|dag|in-degree|indegree)\b/i },
  { topicId: 'advanced-graphs', subtopicId: 'advanced-graphs.dijkstra', patternIds: ['shortest-path'], re: /\b(dijkstra|bellman|floyd[- ]warshall|kruskal|prim|minimum spanning tree|cheapest flights|network delay|shortest path in weighted|path with minimum effort)\b/i },
  { topicId: 'dynamic-programming', subtopicId: 'dynamic-programming.knapsack', patternIds: ['knapsack'], re: /\b(knapsack|subset sum|coin change|partition equal subset|target sum)\b/i },
  { topicId: 'dynamic-programming', subtopicId: 'dynamic-programming.two-dimensional', patternIds: ['tabulation'], re: /\b(longest common subsequence|edit distance|longest palindromic subsequence|unique paths|minimum path sum|distinct subsequences|interleaving string|matrix chain|burst balloons|regex matching|wildcard matching)\b/i },
  { topicId: 'dynamic-programming', subtopicId: 'dynamic-programming.one-dimensional', patternIds: ['memoization'], re: /\b(dynamic programming|climbing stairs|house robber|decode ways|longest increasing subsequence|word break|stone game|number of ways|minimum cost|maximum profit with cooldown|dp\[)\b/i },
  { topicId: 'backtracking', subtopicId: 'backtracking.subsets', patternIds: ['subsets'], re: /\b(backtrack|permutations?|subsets?|combination sum|n-?queens|sudoku|word search|letter combinations|generate parentheses|palindrome partitioning)\b/i },
  { topicId: 'bit-manipulation', subtopicId: 'bit-manipulation.xor', patternIds: ['xor'], re: /\b(bitwise|bitmask|xor|hamming distance|counting bits|single number|reverse bits|power of two|binary representation|set bits)\b/i },
  { topicId: 'heaps', subtopicId: 'heaps.priority-queue', patternIds: ['top-k'], re: /\b(priority queue|min[- ]heap|max[- ]heap|kth largest|kth smallest|top k|k closest|merge k sorted|median from data stream|last stone weight|reorganize string)\b/i },
  { topicId: 'graphs', subtopicId: 'graphs.bfs', patternIds: ['graph-bfs'], re: /\b(adjacency list|bipartite|rotting oranges|number of islands|number of provinces|flood fill|surrounded regions|pacific atlantic|word ladder|connected components|undirected graph|directed graph|edges? connecting vertices)\b/i },
  { topicId: 'trees-bst', subtopicId: 'trees-bst.traversals', patternIds: ['tree-dfs'], re: /\b(binary search tree|binary tree|lowest common ancestor|preorder|inorder|postorder|level order|subtree|balanced tree|diameter of .* tree|invert binary tree)\b/i },
  { topicId: 'stack-queue', subtopicId: 'stack-queue.monotonic-stack', patternIds: ['monotonic-increasing-stack'], re: /\b(monotonic stack|daily temperatures|next greater element|largest rectangle in histogram|trapping rain water|valid parentheses|reverse polish|min stack|calculator|stack)\b/i },
  { topicId: 'linked-lists', subtopicId: 'linked-lists.traversal', patternIds: ['fast-slow'], re: /\b(linked list|singly linked|doubly linked|reverse linked|nth node from end|floyd.*cycle)\b/i },
  { topicId: 'greedy', subtopicId: 'greedy.intervals', patternIds: ['interval-selection'], re: /\b(merge intervals|non-overlapping intervals|insert interval|activity selection|jump game|gas station|burst balloons|greedy|assign cookies)\b/i },
  { topicId: 'sliding-window', subtopicId: 'sliding-window.variable-size', patternIds: ['variable-window'], re: /\b(sliding window|subarray.*size k|without repeating characters|at most k distinct|minimum window substring|fruits into baskets|character replacement|max consecutive ones iii)\b/i },
  { topicId: 'prefix-sums', subtopicId: 'prefix-sums.range-sum', patternIds: ['range-sum'], re: /\b(prefix sum|running sum|subarray sum equals k|range sum query|product of array except self|equilibrium index|pivot index)\b/i },
  { topicId: 'advanced-binary-search', subtopicId: 'advanced-binary-search.search-on-answer', patternIds: ['search-on-answer'], re: /\b(rotated sorted|koko eating|capacity to ship|split array largest|find peak element|median of two sorted arrays|aggressive cows|allocate minimum)\b/i },
  { topicId: 'searching', subtopicId: 'searching.binary-search', patternIds: ['binary-search'], re: /\b(binary search|lower bound|upper bound|search insert position|sorted array.*target|first and last position|valid perfect square|sqrt\(x\))\b/i },
  { topicId: 'two-pointers', subtopicId: 'two-pointers.opposite-direction', patternIds: ['opposite-pointers'], re: /\b(two pointers|container with most water|3sum|4sum|two sum ii|squares of a sorted|move zeroes|sort colors|merge two sorted)\b/i },
  { topicId: 'hashing', subtopicId: 'hashing.frequency-map', patternIds: ['frequency-map'], re: /\b(hash ?map|hash ?table|hash ?set|two sum|contains duplicate|anagram|frequency|distinct elements|subarray with zero sum|happy number|isomorphic)\b/i },
  { topicId: 'sorting', subtopicId: 'sorting.custom-sort', patternIds: ['comparison-sort'], re: /\b(bubble sort|selection sort|insertion sort|merge sort|quick ?sort|sort array|inversion count|relative sort|largest number|custom comparator)\b/i },
  { topicId: 'recursion', subtopicId: 'recursion.fundamentals', patternIds: ['functions'], re: /\b(recursiv|tower of hanoi|pow\(x, n\)|k-th symbol in grammar)\b/i },
  { topicId: 'mathematics', subtopicId: 'mathematics.primes', patternIds: ['number-theory'], re: /\b(prime|sieve|gcd|lcm|factorial|fibonacci|palindrome number|armstrong|ugly number|modulo 10\^9|10\^9 \+ 7|divisor|digit|roman to integer|excel sheet|power of)\b/i },
  { topicId: 'strings', subtopicId: 'strings.traversal', patternIds: ['character-counting'], re: /\b(string|substring|subsequence|palindrome|vowel|consonant|word|lexicographical|lowercase|uppercase|character)\b/i },
  { topicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'], re: /\b(array|matrix|grid|subarray|element|integers?\s+nums|row|column|permutation)\b/i },
];

function classifyLegacyProblem(q) {
  const rawText = decodeHtmlEntities([
    q.title || '',
    (q.tags || []).join(' '),
    q.description || '',
    q.inputFormat || '',
    q.outputFormat || '',
    (q.constraints || []).join(' '),
  ].join('\n'));

  let matchedRule = SEMANTIC_RULES.find(r => r.re.test(rawText));
  if (!matchedRule) {
    matchedRule = { topicId: 'arrays', subtopicId: 'arrays.traversal', patternIds: ['traversal'] };
  }

  const topic = topicById.get(matchedRule.topicId) || topicById.get('arrays');
  const subtopic = subtopicById.get(matchedRule.subtopicId) || topic.subtopics[0];
  const diff = q.difficulty || 'Medium';
  const difficultyScore = diff === 'Hard' ? 8 : diff === 'Medium' ? 5 : 2;
  const estimatedTimeMinutes = diff === 'Hard' ? 35 : diff === 'Medium' ? 20 : 12;

  const learning = {
    taxonomyVersion: taxonomy.version,
    level: topic.level,
    stage: topic.stage,
    primaryTopicId: topic.id,
    secondaryTopicIds: [],
    subtopicIds: [subtopic.id],
    objectiveIds: [subtopic.objectiveId],
    patternIds: matchedRule.patternIds,
    prerequisiteIds: [],
    difficultyScore,
    estimatedTimeMinutes,
    usage: ['core-learning'],
    pool: 'public_practice',
    reviewStatus: 'draft',
  };

  const errors = validateClassification(learning, { difficulty: diff, isAssessmentOnly: false, visibility: q.visibility });
  return { learning, errors };
}

function analyzeAndBuildArtifacts() {
  const root = path.resolve(__dirname, '../../../..');
  const legacyPath = path.join(root, '.local/question-audits/legacy-canonical-2021.json');
  const manifestPath = path.join(root, '.local/question-audits/master-batches-manifest.json');
  const classifiedOutPath = path.join(root, '.local/question-audits/legacy-classified-2021.json');
  const coverageOutPath = path.join(root, '.local/question-audits/requirements-coverage-v1.json');

  const legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8')).items;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const authored = getAllAuthoredMasterItems();

  const authoredByNormTitle = new Map();
  const authoredBySlug = new Map();
  for (const item of authored) {
    authoredByNormTitle.set(normalizeTitle(item.title), item);
    if (item.slug) authoredBySlug.set(item.slug, item);
  }

  const classifiedRecords = [];
  const summaryCounts = {
    totalCanonicalLegacy: legacy.length,
    taxonomyErrors: 0,
    byLevel: { foundation: 0, beginner: 0, intermediate: 0, advanced: 0 },
    byTopic: {},
    quarantineCandidates: [],
    repairNeeded: {
      totalNeedingHiddenCases: 0,
      totalNeedingRefSolutions: 0,
      totalNeedingHtmlDecode: 0,
      totalNeedingDuplicateCaseCleanup: 0,
      totalNeedingBooleanCaseFix: 0,
      totalNeedingMultiValidContract: 0,
    },
    matchedInAuthoredSpecs: 0,
  };

  const legacyByNorm = new Map();

  for (const q of legacy) {
    const cleanDesc = decodeHtmlEntities(q.description || '');
    const cleanInput = decodeHtmlEntities(q.inputFormat || '');
    const cleanOutput = decodeHtmlEntities(q.outputFormat || '');
    const { learning, errors } = classifyLegacyProblem(q);
    if (errors.length) summaryCounts.taxonomyErrors += 1;

    const lvlKey = learning.stage === 'foundation' ? 'foundation' : learning.level;
    summaryCounts.byLevel[lvlKey] = (summaryCounts.byLevel[lvlKey] || 0) + 1;
    summaryCounts.byTopic[learning.primaryTopicId] = (summaryCounts.byTopic[learning.primaryTopicId] || 0) + 1;

    const audit = auditQuestion(q);
    const hasHtml = cleanDesc !== (q.description || '') || /&#?\w+;/.test(JSON.stringify(q.examples || []));
    const fullText = `${cleanDesc}\n${cleanInput}\n${cleanOutput}`;
    const isImageDependent = /<img|figure shown|as shown in the image|diagram below/i.test(fullText);
    const isInteractiveDesign = /implement the .* class|design a .* class/i.test(fullText);
    const isMultiValid = /any valid|in any order|multiple answers|return any/i.test(fullText);

    const defects = [...audit.issues];
    if (hasHtml) { defects.push('html_entities'); summaryCounts.repairNeeded.totalNeedingHtmlDecode++; }
    if ((q.testCases || []).length < 8) summaryCounts.repairNeeded.totalNeedingHiddenCases++;
    if (!q.referenceSolution) summaryCounts.repairNeeded.totalNeedingRefSolutions++;
    if (defects.includes('duplicate_inputs')) summaryCounts.repairNeeded.totalNeedingDuplicateCaseCleanup++;
    if (defects.includes('one_sided_boolean_cases')) summaryCounts.repairNeeded.totalNeedingBooleanCaseFix++;
    if (isMultiValid) { defects.push('ambiguous_multi_output'); summaryCounts.repairNeeded.totalNeedingMultiValidContract++; }

    const normT = normalizeTitle(q.title);
    const authoredMatch = authoredByNormTitle.get(normT) || authoredBySlug.get(q.slug) || null;
    if (authoredMatch) summaryCounts.matchedInAuthoredSpecs++;

    let quarantineReason = null;
    if (!authoredMatch) {
      if (isImageDependent) quarantineReason = 'image_dependent_statement';
      else if (isInteractiveDesign) quarantineReason = 'interactive_class_design';
      else if (cleanDesc.length < 15) quarantineReason = 'incomplete_description';
      if (quarantineReason) {
        summaryCounts.quarantineCandidates.push({ title: q.title, slug: q.slug, reason: quarantineReason });
      }
    }

    const rec = {
      canonicalKey: normT,
      sampleQuestionId: String(q._id),
      title: q.title,
      slug: q.slug,
      difficulty: q.difficulty,
      caseCount: (q.testCases || []).length,
      learning,
      defects: [...new Set(defects)],
      quarantineReason,
      authoredMatchId: authoredMatch?.masterQuestionId || null,
      authoredLanguagesCount: authoredMatch?.supportedLanguages?.length || 0,
    };
    classifiedRecords.push(rec);
    legacyByNorm.set(normT, rec);
  }

  // Update all 81 batches in manifest with enriched semantic classifications & batch statuses
  const bySampleId = new Map(classifiedRecords.map(r => [r.sampleQuestionId, r]));
  let completed4Lang = 0, partial1Lang = 0, quarantinedCount = 0;
  for (const batch of manifest.batches) {
    let b4 = 0, b1 = 0, bQuar = 0;
    for (const item of batch.items) {
      const enriched = bySampleId.get(item.sampleQuestionId);
      if (!enriched) continue;
      item.suggestedTopics = [enriched.learning.primaryTopicId];
      item.level = enriched.learning.stage === 'foundation' ? 'foundation' : enriched.learning.level;
      item.subtopicId = enriched.learning.subtopicIds[0];
      item.defects = enriched.defects;
      item.quarantineReason = enriched.quarantineReason;
      if (enriched.quarantineReason) { item.batchStatus = 'quarantined'; bQuar++; quarantinedCount++; }
      else if (enriched.authoredLanguagesCount >= 4) { item.batchStatus = 'authored_4lang_locally_validated'; b4++; completed4Lang++; }
      else if (enriched.authoredLanguagesCount >= 1) { item.batchStatus = 'repaired_ref_lang_only_needs_4lang'; b1++; partial1Lang++; }
      else { item.batchStatus = 'classified_needs_repair_and_validation'; }
    }
    batch.metrics = { total: batch.items.length, fourLangValidated: b4, refLangOnly: b1, quarantined: bQuar };
    batch.status = b4 + bQuar === batch.items.length ? 'completed' : 'in_progress_backlog';
  }
  manifest.analysisUpdatedAt = new Date().toISOString();
  manifest.summary = {
    ...summaryCounts,
    batchProgress: { completed4Lang, partial1Lang, quarantinedCount, pendingRepair: legacy.length - completed4Lang - partial1Lang - quarantinedCount },
  };

  // Map all 386 named requirements against both authored specs + 2021 legacy canonical items
  const authoredByMasterId = new Map(authored.map(a => [a.masterQuestionId, a]));
  const reqResults = requirements.requirements.map(req => {
    const nTitle = normalizeTitle(req.title);
    const aliases = (req.aliases || []).map(normalizeTitle);
    const mappedSlug = REQUIREMENT_TO_SLUG[req.id];
    const tailSlug = req.id.includes(':') ? req.id.split(':')[1] : req.id;
    const directLegacy = legacyByNorm.get(nTitle) || aliases.map(a => legacyByNorm.get(a)).find(Boolean);
    const directAuthored =
      (mappedSlug && authoredBySlug.get(mappedSlug)) ||
      authoredBySlug.get(tailSlug) ||
      authoredByNormTitle.get(nTitle) ||
      aliases.map(a => authoredByNormTitle.get(a)).find(Boolean) ||
      (directLegacy?.authoredMatchId ? authoredByMasterId.get(directLegacy.authoredMatchId) : null);

    let status = 'missing';
    if (directAuthored) {
      const langs = (directAuthored.supportedLanguages || []).length;
      status = langs >= 4 ? 'authored_4lang_locally_validated' : 'curated_needs_4lang_expansion';
    } else if (directLegacy) {
      status = directLegacy.quarantineReason ? 'quarantined' : 'legacy_matched_needs_repair_and_validation';
    }

    return {
      requirementId: req.id,
      topicId: req.topicId,
      title: req.title,
      status,
      authoredMasterId: directAuthored?.masterQuestionId || null,
      legacyCanonicalTitle: directLegacy?.title || null,
      legacyCaseCount: directLegacy?.caseCount || 0,
    };
  });

  const reqStatusCounts = {};
  for (const r of reqResults) reqStatusCounts[r.status] = (reqStatusCounts[r.status] || 0) + 1;

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', { mode: 0o600 });
  fs.writeFileSync(classifiedOutPath, JSON.stringify({ generatedAt: new Date().toISOString(), summary: summaryCounts, items: classifiedRecords }, null, 2) + '\n', { mode: 0o600 });
  fs.writeFileSync(coverageOutPath, JSON.stringify({ generatedAt: new Date().toISOString(), totalRequirements: reqResults.length, statusCounts: reqStatusCounts, items: reqResults }, null, 2) + '\n', { mode: 0o600 });

  return { summaryCounts, reqStatusCounts, batchProgress: manifest.summary.batchProgress };
}

if (require.main === module) {
  const res = analyzeAndBuildArtifacts();
  console.log(JSON.stringify(res, null, 2));
  process.exit(0);
}

module.exports = { analyzeAndBuildArtifacts, classifyLegacyProblem };
