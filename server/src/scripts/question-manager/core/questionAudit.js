const { isPublicSample } = require('../../../shared/policies/testCasePolicy');
const normalize = (value) => String(value || '').replace(/\r\n/g, '\n').trim();

const auditQuestion = (question) => {
  const issues = [];
  const cases = Array.isArray(question.testCases) ? question.testCases : [];
  const examples = Array.isArray(question.examples) ? question.examples : [];
  const seen = new Set();
  let duplicates = 0;
  let hiddenDistinct = 0;

  for (const tc of cases) {
    const input = normalize(tc.input);
    const output = normalize(tc.expectedOutput);
    if (typeof tc.input !== 'string' || tc.input.length === 0 || !output) issues.push('empty_case');
    if (seen.has(input)) duplicates++;
    else {
      seen.add(input);
      if (!isPublicSample(tc)) hiddenDistinct++;
    }
  }

  if (/&(?:#\d+|#x[\da-f]+|[a-z]+);/i.test([question.description, question.inputFormat, question.outputFormat, ...(question.constraints || [])].join(' '))) issues.push('html_entities');
  if (examples.some((ex) => /&(?:#\d+|#x[\da-f]+|[a-z]+);/i.test(ex.input || ''))) issues.push('encoded_example_input');
  if (!normalize(question.inputFormat)) issues.push('missing_input_format');
  if (!normalize(question.outputFormat) || /print the required result/i.test(question.outputFormat)) issues.push('vague_output_format');
  if (!cases.length) issues.push('no_cases');
  if (duplicates) issues.push('duplicate_inputs');
  if (hiddenDistinct < 5) issues.push('few_distinct_hidden_cases');
  if (cases.length && cases.every((tc) => examples.some((ex) => normalize(ex.input) === normalize(tc.input)))) issues.push('examples_only');
  const boolOutputs = cases.map((tc) => normalize(tc.expectedOutput).toLowerCase());
  if (boolOutputs.length && boolOutputs.every((out) => out === 'true' || out === 'false') && new Set(boolOutputs).size === 1) issues.push('one_sided_boolean_cases');

  return { id: String(question._id || question.id || ''), title: question.title || '', issues: [...new Set(issues)], caseCount: cases.length, distinctInputs: seen.size, hiddenDistinct };
};

module.exports = { auditQuestion };
