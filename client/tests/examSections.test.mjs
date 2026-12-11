import { test } from 'node:test';
import assert from 'node:assert/strict';

test('student workspace preserves section order and coding content', async () => {
  const { workspaceQuestions } = await import('../src/student/features/assessments/components/examSections.mjs');
  const coding = { _id: 'coding1', title: 'Coding', savedCode: 'print(1)' };
  const data = { questions: [coding], sections: [
    { id: 'mcqs', title: 'Aptitude', type: 'mcq', questions: [{ id: 'q1', text: 'Question', options: [], points: 20 }] },
    { id: 'code', title: 'Programming', type: 'programming', questions: [{ questionId: 'coding1' }] },
  ] };
  const questions = workspaceQuestions(data);
  assert.deepEqual(questions.map((question) => question._id), ['q1', 'coding1']);
  assert.equal(questions[0].type, 'mcq');
  assert.equal(questions[1].savedCode, 'print(1)');
  assert.equal(questions[1].sectionId, 'code');
  assert.deepEqual(workspaceQuestions({ questions: [coding] }), [coding]);
});
