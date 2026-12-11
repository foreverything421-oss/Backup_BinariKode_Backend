const test = require('node:test');
const assert = require('node:assert/strict');
const { auditQuestion } = require('../src/scripts/question-manager/core/questionAudit');
const { cleanHtml, extractExamples } = require('../src/scripts/question-manager/adapters/huggingfaceAdapter');
const { makePatch } = require('../src/scripts/question-manager/repairs/decodeQuestionText');
const { decodeHtmlEntities } = require('../src/scripts/question-manager/core/decodeHtmlEntities');

test('decodes numeric apostrophes in imported statements', () => {
  assert.equal(cleanHtml('<p>Use <code>&#39;(&#39;</code> and &#x2A;.</p>'), "Use `'('` and *.");
  assert.equal(decodeHtmlEntities('&times; &radic; &oplus; &emsp;'), '× √ ⊕  ');
});

test('parses and decodes published examples', () => {
  const html = '<pre><strong>Input:</strong> s = "(&#42;)"\n<strong>Output:</strong> true</pre>';
  assert.deepEqual(extractExamples(html).map(({ stdin, stdout }) => ({ stdin, stdout })), [{ stdin: '(*)\n', stdout: 'true' }]);
});

test('text repair leaves example inputs and judge cases unchanged', () => {
  const doc = {
    description: 'Use &#39;(&#39; and &lt;.',
    constraints: ['s[i] is &#39;*&#39;'],
    examples: [{ input: '&lt;', output: 'true', explanation: 'Treat &#39;*&#39; as empty.' }],
    testCases: [{ input: '&lt;', expectedOutput: 'true' }],
  };
  const patch = makePatch(doc);
  assert.equal(patch.description, "Use '(' and <.");
  assert.equal(patch.constraints[0], "s[i] is '*'");
  assert.equal(patch.examples[0].input, '&lt;');
  assert.equal(patch.examples[0].explanation, "Treat '*' as empty.");
  assert.equal(patch.testCases, undefined);
});

test('flags example only, duplicated, and one-sided boolean cases', () => {
  const question = {
    title: 'Valid Parenthesis String',
    description: 'Use &#39;*&#39;.',
    inputFormat: 'String s',
    outputFormat: 'Print the required result to standard output (stdout).',
    examples: [{ input: '(*)', output: 'true' }],
    testCases: [
      { input: '(*)', expectedOutput: 'true', isHidden: false },
      { input: '(*)', expectedOutput: 'true', isHidden: true },
    ],
  };
  assert.deepEqual(auditQuestion(question).issues, [
    'html_entities', 'vague_output_format', 'duplicate_inputs',
    'few_distinct_hidden_cases', 'examples_only', 'one_sided_boolean_cases',
  ]);
});

test('flags encoded example inputs without rewriting judge input', () => {
  assert.ok(auditQuestion({ examples: [{ input: '&quot;race a car&quot;', output: 'false' }], testCases: [] }).issues.includes('encoded_example_input'));
});

test('a whitespace-only stdin line is a valid test input', () => {
  const issues = auditQuestion({ inputFormat: 'One line of text', outputFormat: 'Print true or false',
    testCases: [{ input: ' \n', expectedOutput: 'true', isHidden: true }] }).issues;
  assert.ok(!issues.includes('empty_case'));
});
