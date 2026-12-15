const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveMcqView, variantsConsistent } = require('../src/shared/services/mcqVariants');

const opt = (t) => ['A', 'B'].map((id) => ({ id, text: `${t}${id}` }));
const mcq = {
  prompt: 'py', options: opt('p'), explanation: 'e', baseLanguage: 'python',
  variants: [
    { language: 'pseudocode', prompt: 'ps', options: opt('s'), reviewStatus: 'reviewed' },
    { language: 'java', prompt: 'jv', options: opt('j'), reviewStatus: 'reviewed' },
    { language: 'cpp', prompt: 'cp', options: opt('c'), reviewStatus: 'pending' },
  ],
};

test('student language wins, base language uses base, others fall back to pseudocode', () => {
  assert.equal(resolveMcqView(mcq, 'java').prompt, 'jv');
  assert.equal(resolveMcqView(mcq, 'python').prompt, 'py');
  assert.equal(resolveMcqView(mcq, 'c').prompt, 'ps');
});
test('pending variants are never served', () => {
  assert.equal(resolveMcqView(mcq, 'cpp').prompt, 'ps');
  assert.equal(resolveMcqView({ ...mcq, variants: [mcq.variants[2]] }, 'cpp').prompt, 'py');
});
test('language-neutral questions are unchanged', () => {
  const v = resolveMcqView({ prompt: 'n', options: opt('n'), explanation: 'x' }, 'java');
  assert.equal(v.prompt, 'n'); assert.equal(v.language, null);
});
test('variants must keep the same option ids', () => {
  assert.ok(variantsConsistent(mcq));
  assert.ok(!variantsConsistent({ ...mcq, variants: [{ language: 'java', options: [{ id: 'A', text: 'x' }] }] }));
});
