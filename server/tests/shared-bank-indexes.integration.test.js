process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});

test('index tool: plans, swaps the non-partial savedquestions unique index safely, is idempotent, and fails loudly on pre-existing duplicates', { skip: !uri }, async () => {
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  mongoose.set('autoIndex', false); mongoose.set('autoCreate', false);
  await mongoose.connect(uri, { dbName: `idx_${process.pid}_${Date.now()}`, directConnection: true, autoIndex: false, autoCreate: false });
  const db = mongoose.connection.db;
  const tool = require('../src/scripts/question-manager/pipeline/sharedBankIndexes');
  assert.deepEqual(tool.diffIndexes([[{ a: 1 }, { unique: true }]], [{ name: 'a_1', key: { a: 1 }, unique: true }]).present.length, 1);
  assert.equal(tool.diffIndexes([[{ a: 1 }, { unique: true }]], []).missing.length, 1);
  assert.equal(tool.diffIndexes([[{ a: 1 }, { unique: true, partialFilterExpression: { a: { $type: 'string' } } }]],
    [{ name: 'a_1', key: { a: 1 }, unique: true }]).conflicting.length, 1);

  // Production's earlier state: non-partial unique on (collegeId, studentId, questionId), no submissions index.
  const sq = db.collection('savedquestions');
  await sq.createIndex({ collegeId: 1, studentId: 1, questionId: 1 }, { unique: true, name: 'collegeId_1_studentId_1_questionId_1' });
  await db.collection('submissions').createIndex({ studentId: 1, createdAt: -1 });
  const [c, s] = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
  await sq.insertOne({ collegeId: c, studentId: s, masterQuestionId: 'mq_a' });
  await assert.rejects(sq.insertOne({ collegeId: c, studentId: s, masterQuestionId: 'mq_b' }), /E11000/, 'hazard reproduced');

  const before = await tool.plan(db);
  assert.equal(before.writes, 0);
  assert.ok(before.actions.some(a => a.action === 'swap_to_partial_unique' && a.collection === 'savedquestions'));
  assert.ok(before.actions.some(a => a.action === 'create' && a.collection === 'submissions'));
  assert.equal(before.blocked, 0);

  // Duplicates already present and no old unique index => the new unique build fails loudly (nothing is dropped or hidden).
  await sq.dropIndex('collegeId_1_studentId_1_questionId_1');
  const q = new mongoose.Types.ObjectId();
  await sq.insertMany([{ collegeId: c, studentId: s, questionId: q }, { collegeId: c, studentId: s, questionId: q }]);
  await assert.rejects(tool.apply(db), /E11000|Index build failed/);
  await sq.deleteMany({ questionId: q });
  await sq.createIndex({ collegeId: 1, studentId: 1, questionId: 1 }, { unique: true, name: 'collegeId_1_studentId_1_questionId_1' });
  await sq.deleteMany({ masterQuestionId: 'mq_a' });

  const applied = await tool.apply(db);
  assert.equal(applied.ok, true);
  assert.deepEqual((await tool.plan(db)).actions, [], 'idempotent: nothing left to do');
  assert.equal((await tool.apply(db)).done.length, 0);
  await sq.insertOne({ collegeId: c, studentId: s, masterQuestionId: 'mq_a' });
  await sq.insertOne({ collegeId: c, studentId: s, masterQuestionId: 'mq_b' });          // fixed: second global bookmark
  await sq.insertOne({ collegeId: c, studentId: s, questionId: q });
  await assert.rejects(sq.insertOne({ collegeId: c, studentId: s, questionId: q }), /E11000/, 'legacy uniqueness preserved');
});
