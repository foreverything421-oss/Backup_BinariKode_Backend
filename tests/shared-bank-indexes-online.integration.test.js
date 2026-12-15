process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const uri = process.env.SHARED_BANK_TEST_MONGODB_URI;
after(async () => {
  if (mongoose.connection.readyState) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
  try { require('../src/shared/config/redis').redis.disconnect(); } catch {}
});
const OLD = 'collegeId_1_studentId_1_questionId_1';
const TEMP = `tmp_swap_${OLD}`;
const idx = async col => Object.fromEntries((await col.indexes()).map(i => [i.name, i]));
const ensureProductionShape = async db => {
  const sq = db.collection('savedquestions');
  await sq.createIndex({ collegeId: 1, studentId: 1, questionId: 1 }, { unique: true, name: OLD });
  await sq.createIndex({ collegeId: 1, studentId: 1, masterQuestionId: 1 }, { unique: true, name: 'collegeId_1_studentId_1_masterQuestionId_1', partialFilterExpression: { masterQuestionId: { $type: 'string' } } });
  await sq.createIndex({ studentId: 1, masterQuestionId: 1 }, { unique: true, name: 'studentId_1_masterQuestionId_1', partialFilterExpression: { ownerType: 'independent', masterQuestionId: { $type: 'string' } } });
  await db.collection('submissions').createIndex({ studentId: 1, createdAt: -1 });
  return sq;
};

test('online create-before-drop swap: concurrent bookmark writers, duplicate rejection, interruption recovery, failure keeps uniqueness', { skip: !uri }, async () => {
  assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?$/);
  mongoose.set('autoIndex', false); mongoose.set('autoCreate', false);
  await mongoose.connect(uri, { dbName: `idxonline_${process.pid}_${Date.now()}`, directConnection: true, autoIndex: false, autoCreate: false });
  const db = mongoose.connection.db;
  const tool = require('../src/scripts/question-manager/pipeline/sharedBankIndexes');
  const sq = await ensureProductionShape(db);
  const college = new mongoose.Types.ObjectId();
  const students = Array.from({ length: 5 }, () => new mongoose.Types.ObjectId());
  const questions = Array.from({ length: 10 }, () => new mongoose.Types.ObjectId());
  const keys = students.flatMap(s => questions.map(q => ({ collegeId: college, studentId: s, questionId: q })));
  const assertNoDuplicates = async () => {
    const dup = await sq.aggregate([{ $group: { _id: { s: '$studentId', q: '$questionId' }, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }]).toArray();
    assert.equal(dup.length, 0, 'no duplicate bookmark ever exists');
  };

  // 1. Concurrent legacy bookmark writers hammer the same keys while the migration runs.
  let running = true; let attempts = 0; const wins = new Map();
  const writer = async () => {
    while (running) {
      const k = keys[Math.floor(Math.random() * keys.length)];
      attempts += 1;
      try { await sq.insertOne({ ...k }); const id = `${k.studentId}:${k.questionId}`; wins.set(id, (wins.get(id) || 0) + 1); }
      catch (e) { if (e.code !== 11000) throw e; }
    }
  };
  const writers = Array.from({ length: 8 }, writer);
  await new Promise(r => setTimeout(r, 150));
  const result = await tool.apply(db);
  await new Promise(r => setTimeout(r, 150));
  running = false; await Promise.all(writers);
  assert.equal(result.ok, true);
  assert.ok(attempts > 200, `writers were active (${attempts} attempts)`);
  assert.ok([...wins.values()].every(n => n === 1), 'every key was inserted successfully exactly once');
  await assertNoDuplicates();
  let i = await idx(sq);
  assert.equal(i[TEMP], undefined, 'temporary index removed after confirmation');
  assert.deepEqual(i[OLD].partialFilterExpression, { questionId: { $type: 'objectId' } });
  assert.ok(i[OLD].unique);
  assert.ok((await idx(db.collection('submissions')))['studentId_1_questionRef.masterQuestionId_1_status_1_createdAt_-1']);
  await assert.rejects(sq.insertOne({ ...keys[0] }), /E11000/, 'duplicate rejected after migration');
  await sq.insertOne({ collegeId: college, studentId: students[0], masterQuestionId: 'mq_x' });
  await sq.insertOne({ collegeId: college, studentId: students[0], masterQuestionId: 'mq_y' });   // shared bookmarks no longer collide

  // 1b. Interruption right after the temporary index was created (old index still present): re-run resumes.
  await sq.deleteMany({}); await sq.dropIndexes(); await ensureProductionShape(db);
  await sq.createIndex({ questionId: 1, studentId: 1, collegeId: 1 }, { unique: true, name: TEMP });
  assert.equal((await tool.apply(db)).ok, true);
  assert.equal((await idx(sq))[TEMP], undefined); assert.ok((await idx(sq))[OLD].partialFilterExpression);

  // 2. Interruption after the old index was dropped (temp present, partial missing): re-run resumes and finishes.
  await sq.deleteMany({}); await sq.dropIndexes(); await ensureProductionShape(db);
  await sq.createIndex({ questionId: 1, studentId: 1, collegeId: 1 }, { unique: true, name: TEMP });
  await sq.dropIndex(OLD);
  await assert.rejects(sq.insertMany([{ ...keys[1] }, { ...keys[1] }]), /E11000/, 'uniqueness still enforced by the temporary index');
  const resumed = await tool.apply(db);
  assert.equal(resumed.ok, true);
  i = await idx(sq);
  assert.equal(i[TEMP], undefined); assert.ok(i[OLD].partialFilterExpression);

  // 3. Interruption after the partial index exists but before the temp index was dropped: re-run only cleans up.
  await sq.createIndex({ questionId: 1, studentId: 1, collegeId: 1 }, { unique: true, name: TEMP });
  const cleaned = await tool.apply(db);
  assert.ok(cleaned.done.some(d => d.startsWith('drop leftover')));
  assert.equal((await idx(sq))[TEMP], undefined);
  assert.equal((await tool.apply(db)).done.length, 0, 'idempotent');

  // 4. Failure while building the partial index: protection is retained and the tool stops.
  await sq.deleteMany({}); await sq.dropIndexes(); await ensureProductionShape(db);
  await sq.insertOne({ ...keys[2] });
  const failing = new Proxy(db, { get: (t, p) => (p === 'collection' ? name => {
    const col = t.collection(name);
    return name === 'savedquestions' ? new Proxy(col, { get: (c, q) => (q === 'createIndex' ? async (key, opts) => {
      if (opts?.name === OLD && opts.partialFilterExpression) throw new Error('simulated interruption');
      return c.createIndex(key, opts);
    } : (typeof c[q] === 'function' ? c[q].bind(c) : c[q])) }) : col;
  } : (typeof t[p] === 'function' ? t[p].bind(t) : t[p])) });
  await assert.rejects(tool.apply(failing), /uniqueness protection retained/);
  i = await idx(sq);
  assert.ok(i[TEMP] && i[TEMP].unique, 'temporary protective index retained');
  assert.ok(i[OLD] && !i[OLD].partialFilterExpression, 'previous unique index restored');
  await assert.rejects(sq.insertOne({ ...keys[2] }), /E11000/, 'uniqueness never lapsed');
  const recovered = await tool.apply(db);                                   // a clean re-run completes the migration
  assert.equal(recovered.ok, true);
  assert.equal((await idx(sq))[TEMP], undefined);
});
