const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeSections, studentSections, gradeMcq, validateMcqAnswers, gradeMcqSections } = require('../src/shared/policies/assessmentSections');
const Assessment = require('../src/models/Assessment');

const fixture = () => [{ id: 'section1', title: 'Aptitude', type: 'mcq', questions: [{
  id: 'q1', text: 'Choose the even numbers.', answerMode: 'multiple',
  options: [{ id: 'a', text: '2' }, { id: 'b', text: '4' }, { id: 'c', text: '3' }],
  correctOptionIds: ['a', 'b'],
}] }];

test('normalization defaults marks, preserves order, and does not mutate input', () => {
  const input = fixture();
  const copy = structuredClone(input);
  input.push({ title: 'Coding', type: 'programming', questions: [{ questionId: 'abcdefabcdefabcdefabcdef', points: 50 }] });
  const result = normalizeSections(input);
  assert.equal(result[0].questions[0].points, 20);
  assert.equal(result[1].questions[0].points, 50);
  assert.deepEqual(input[0], copy[0]);
  assert.ok(result[1].id);
});

test('student projection strips answer keys and unexpected private fields', () => {
  const sections = normalizeSections(fixture());
  sections[0].questions[0].secret = 'answer';
  const question = studentSections(sections)[0].questions[0];
  assert.equal(question.correctOptionIds, undefined);
  assert.equal(question.secret, undefined);
  assert.equal(question.options.length, 3);
});

test('multiple-answer grading requires the exact set, regardless of ordering', () => {
  const question = normalizeSections(fixture())[0].questions[0];
  assert.equal(gradeMcq(question, ['b', 'a']), 20);
  for (const selected of [[], ['a'], ['c'], ['a', 'b', 'c']]) assert.equal(gradeMcq(question, selected), 0);
  for (const selected of [['a', 'a'], ['forged'], null]) assert.throws(() => gradeMcq(question, selected));
});

test('single-answer grading and custom marks', () => {
  const input = fixture();
  Object.assign(input[0].questions[0], { answerMode: 'single', correctOptionIds: ['a'], points: 10 });
  const question = normalizeSections(input)[0].questions[0];
  assert.equal(gradeMcq(question, ['a']), 10);
  assert.equal(gradeMcq(question, ['b']), 0);
  assert.throws(() => gradeMcq(question, ['a', 'b']));
});

test('reject malformed content, marks, keys, identifiers, and modes', () => {
  const changes = [
    (q) => { q.points = -1; }, (q) => { q.points = '20'; },
    (q) => { q.points = 1.5; }, (q) => { q.points = Infinity; },
    (q) => { q.text = ' '; }, (q) => { q.options = [null, null]; },
    (q) => { q.options[1].text = '2'; }, (q) => { q.options[1].id = 'a'; },
    (q) => { q.correctOptionIds = ['fake']; }, (q) => { q.correctOptionIds = []; },
    (q) => { q.correctOptionIds = ['a', 'a']; },
    (q) => { q.answerMode = 'single'; }, (q) => { q.answerMode = 'other'; },
  ];
  for (const change of changes) {
    const input = fixture(); change(input[0].questions[0]);
    assert.throws(() => normalizeSections(input));
  }
});

test('enforce assessment size and programming uniqueness', () => {
  for (const input of [null, [], [{ type: 'other' }], [{ title: 'Empty', type: 'mcq', questions: [] }], Array(21).fill(fixture()[0])]) {
    assert.throws(() => normalizeSections(input));
  }
  assert.throws(() => normalizeSections([{ title: 'Coding', type: 'programming', questions: [
    { questionId: 'abcdefabcdefabcdefabcdef' }, { questionId: 'ABCDEFABCDEFABCDEFABCDEF' },
  ] }]));
});

test('assessment schema preserves section answer keys and rejects invalid MCQs', () => {
  const sections = normalizeSections(fixture());
  const assessment = new Assessment({ sections });
  assert.equal(assessment.validateSync('sections'), undefined);
  assert.deepEqual(assessment.sections[0].questions[0].correctOptionIds.toObject(), ['a', 'b']);
  assessment.sections[0].questions[0].correctOptionIds = ['unknown'];
  assert.ok(assessment.validateSync('sections'));
});

test('legacy assessment schema does not invent sections', () => {
  const assessment = new Assessment({ questions: [] });
  assert.equal(assessment.sections, undefined);
  assert.equal(assessment.validateSync('sections'), undefined);
});

test('final MCQ grading counts unanswered questions and uses server marks', () => {
  const sections = normalizeSections(fixture());
  assert.deepEqual(gradeMcqSections(sections, []), [{ sectionId: 'section1', questionId: 'q1', score: 0, maxScore: 20 }]);
  const answers = [{ questionId: 'q1', selectedOptionIds: ['b', 'a'], score: 999, points: 999 }];
  assert.deepEqual(gradeMcqSections(sections, answers), [{ sectionId: 'section1', questionId: 'q1', score: 20, maxScore: 20 }]);
  assert.deepEqual(gradeMcqSections(undefined, []), []);
});

test('answer validation rejects foreign questions, duplicates, and malformed payloads', () => {
  const sections = normalizeSections(fixture());
  const valid = { questionId: 'q1', selectedOptionIds: ['a'] };
  for (const answers of [null, [null], [{ questionId: 'foreign', selectedOptionIds: [] }], [valid, valid], [{ questionId: 'q1', selectedOptionIds: ['foreign'] }]]) {
    assert.throws(() => validateMcqAnswers(sections, answers));
  }
  assert.deepEqual(validateMcqAnswers(sections, [valid]), [valid]);
});

test('session schema persists MCQ answers separately from source code', () => {
  const Session = require('../src/models/AssessmentSession');
  const session = new Session({ mcqAnswers: [{ questionId: 'q1', selectedOptionIds: ['a', 'b'] }] });
  assert.equal(session.mcqAnswers[0].questionId, 'q1');
  assert.equal(session.drafts.length, 0);
  assert.deepEqual(session.mcqAnswers[0].selectedOptionIds.toObject(), ['a', 'b']);
});


test('scheduled result visibility and mixed section totals', () => {
  const { sectionResultsVisible, studentSectionResult, sectionScores } = require('../src/shared/policies/assessmentSections');
  const sections = normalizeSections(fixture());
  assert.equal(sectionResultsVisible({ sections, resultsVisibility: 'after_end', endTime: new Date(200) }, new Date(100)), false);
  assert.equal(sectionResultsVisible({ sections, resultsVisibility: 'after_end', endTime: new Date(200) }, new Date(200)), true);
  const hidden = studentSectionResult({ sections, resultsVisibility: 'manual' }, { totalScore: 20, mcqResults: [], submissions: [], status: 'submitted' });
  assert.deepEqual(hidden, { status: 'submitted', resultsPending: true });
  sections.push({ id: 'code', title: 'Coding', type: 'programming', questions: [{ questionId: 'coding1', points: 50 }] });
  const scores = sectionScores(sections, [{ questionId: 'coding1', score: 25 }], [{ questionId: 'q1', score: 20 }]);
  assert.deepEqual(scores.map((section) => [section.score, section.maxScore]), [[20, 20], [25, 50]]);
});

test('reserved identifiers cannot become object prototype keys in the workspace', () => {
  const input = fixture(); input[0].questions[0].id = '__proto__';
  assert.throws(() => normalizeSections(input));
});
