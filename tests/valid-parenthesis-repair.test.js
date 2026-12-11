const test = require('node:test');
const assert = require('node:assert/strict');
const { inputs, greedyValid, stateValid, referenceSolution, testCases } = require('../src/scripts/question-manager/repairs/validParenthesisString');
process.env.NODE_ENV = 'test';
const { runCodeDirect } = require('../src/shared/services/judgeService');
const { redis } = require('../src/shared/config/redis');

test.after(() => redis.disconnect());

test('two independent oracles agree on all short strings and prepared cases', () => {
  let layer = [''];
  for (let length = 0; length <= 7; length++) {
    for (const input of layer) assert.equal(greedyValid(input), stateValid(input), JSON.stringify(input));
    layer = layer.flatMap((s) => ['(', ')', '*'].map((char) => s + char));
  }
  for (const input of inputs) assert.equal(greedyValid(input), stateValid(input), input);
  assert.equal(new Set(inputs).size, inputs.length);
  assert.ok(testCases.some((tc) => tc.expectedOutput === 'false'));
  assert.ok(testCases.some((tc) => tc.expectedOutput === 'true'));
});

test('reference program passes every prepared case in the platform judge', async () => {
  const results = await runCodeDirect(referenceSolution, 'python', testCases.map((tc) => tc.input));
  assert.equal(results.length, testCases.length);
  for (let i = 0; i < results.length; i++) {
    assert.equal(results[i].status, 'accepted', `case ${i + 1}: ${results[i].stderr || results[i].compile_output || ''}`);
    assert.equal(results[i].stdout.trim(), testCases[i].expectedOutput, `case ${i + 1}`);
  }
});
