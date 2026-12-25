process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { runMigration, inspectCollectionState } = require('../src/scripts/question-manager/pipeline/fixLegacySlugIndex');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27019/binarikode_slug_migration_test';

let coll;

before(async () => {
  await mongoose.connect(MONGO_URI);
  coll = mongoose.connection.collection('questions_migration_test');
  await coll.drop().catch(() => {});
  // Simulate legacy production state: both legacy global slug_1 and tenant-scoped index exist
  await coll.createIndex({ slug: 1 }, { unique: true, name: 'slug_1' });
});

after(async () => {
  if (coll) await coll.drop().catch(() => {});
  await mongoose.disconnect();
});

test('migration replaces legacy slug_1, allows cross-tenant duplicates & null slugs, and blocks unsafe rollback', async () => {
  const collegeA = new mongoose.Types.ObjectId();
  const collegeB = new mongoose.Types.ObjectId();

  // Seed initial doc
  await coll.insertOne({ collegeId: collegeA, title: 'Two Sum', slug: 'two-sum' });

  // Cross-tenant duplicate must fail under legacy slug_1
  await assert.rejects(
    coll.insertOne({ collegeId: collegeB, title: 'Two Sum', slug: 'two-sum' }),
    (err) => err.code === 11000
  );

  // Dry-run does not drop slug_1
  const dry = await runMigration(coll, { apply: false });
  assert.equal(dry.applied, false);
  assert.equal(dry.droppedLegacyIndex, true);
  let state = await inspectCollectionState(coll);
  assert.ok(state.indexes.some((i) => i.name === 'slug_1'));

  // Apply migration
  const applied = await runMigration(coll, { apply: true });
  assert.equal(applied.applied, true);
  assert.equal(applied.createdTenantIndex, true);
  assert.equal(applied.droppedLegacyIndex, true);

  // Clean rollback succeeds BEFORE cross-tenant duplicates exist
  const cleanRollback = await runMigration(coll, { apply: true, rollback: true });
  assert.equal(cleanRollback.action, 'rollback_unique');

  // Re-apply migration
  await runMigration(coll, { apply: true });

  // Now create cross-tenant duplicate slug AND multiple null/missing slugs (same & different colleges)
  await coll.insertOne({ collegeId: collegeB, title: 'Two Sum', slug: 'two-sum' });
  await coll.insertOne({ collegeId: collegeA, title: 'Null Slug 1', slug: null });
  await coll.insertOne({ collegeId: collegeA, title: 'Null Slug 2' });

  // Same-college duplicate non-empty slug MUST still be rejected
  await assert.rejects(
    coll.insertOne({ collegeId: collegeA, title: 'Two Sum Dup', slug: 'two-sum' }),
    (err) => err.code === 11000
  );

  // Unsafe unique rollback MUST abort with ROLLBACK_CONFLICT instead of crashing mid-operation
  await assert.rejects(
    runMigration(coll, { apply: true, rollback: true }),
    (err) => err.code === 'ROLLBACK_CONFLICT'
  );

  // Non-unique rollback succeeds for query compatibility when explicitly requested
  const nonUniqueRollback = await runMigration(coll, { apply: true, rollback: true, rollbackNonUnique: true });
  assert.equal(nonUniqueRollback.action, 'rollback_non_unique');
});
