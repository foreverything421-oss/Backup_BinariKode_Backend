/**
 * Backward-compatible migration to replace the legacy global unique `slug_1` index
 * on `questions` with the tenant-scoped `{ collegeId: 1, slug: 1 }` unique index.
 *
 * Usage (dry-run by default):
 *   node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *   APPLY=true node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *
 * Safe Rollback (dry-run by default):
 *   ROLLBACK=true node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *   ROLLBACK=true APPLY=true node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *   ROLLBACK=true ROLLBACK_NON_UNIQUE=true APPLY=true node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *
 * IMPORTANT: Recreating the old global unique `slug_1` index WILL FAIL if different
 * tenants created questions with the same slug after migration. The rollback path
 * checks for cross-tenant duplicates and multiple null/missing slugs first and aborts
 * safely unless duplicates are resolved or `ROLLBACK_NON_UNIQUE=true` is specified.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../../../shared/config/db');

async function inspectCollectionState(coll) {
  const [indexes, totalDocs, nullOrMissingCount, tenantDupes, globalDupes] = await Promise.all([
    coll.indexes(),
    coll.countDocuments({}),
    coll.countDocuments({ $or: [{ slug: null }, { slug: { $exists: false } }, { slug: '' }] }),
    coll.aggregate([
      { $match: { slug: { $type: 'string', $gt: '' } } },
      { $group: { _id: { collegeId: '$collegeId', slug: '$slug' }, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $limit: 10 },
    ]).toArray(),
    coll.aggregate([
      { $match: { slug: { $type: 'string', $gt: '' } } },
      { $group: { _id: '$slug', count: { $sum: 1 }, colleges: { $addToSet: '$collegeId' } } },
      { $match: { count: { $gt: 1 } } },
      { $limit: 10 },
    ]).toArray(),
  ]);

  return { indexes, totalDocs, nullOrMissingCount, tenantDupes, globalDupes };
}

async function runMigration(coll, { apply = false, rollback = false, rollbackNonUnique = false } = {}) {
  const state = await inspectCollectionState(coll);
  const { indexes, totalDocs, nullOrMissingCount, tenantDupes, globalDupes } = state;

  const hasTenantSlug = indexes.some((i) => i.key && i.key.collegeId === 1 && i.key.slug === 1 && i.unique);
  const legacySlug = indexes.find((i) => i.name === 'slug_1' && i.key && i.key.slug === 1 && !i.key.collegeId);

  if (rollback) {
    if (legacySlug) {
      return { action: 'noop', reason: 'Legacy slug_1 index already exists.', state };
    }
    if (!rollbackNonUnique && (globalDupes.length > 0 || nullOrMissingCount > 1)) {
      const err = new Error(
        `Cannot safely recreate unique slug_1 index: found ${globalDupes.length} cross-tenant duplicate slug(s) and ${nullOrMissingCount} null/missing slug(s). ` +
        'Restore from pre-migration mongodump backup, deduplicate slugs, or pass ROLLBACK_NON_UNIQUE=true for a non-unique query index.'
      );
      err.code = 'ROLLBACK_CONFLICT';
      err.details = { globalDupes, nullOrMissingCount };
      throw err;
    }
    if (apply) {
      await coll.createIndex(
        { slug: 1 },
        { unique: !rollbackNonUnique, name: 'slug_1', background: true }
      );
    }
    return {
      action: rollbackNonUnique ? 'rollback_non_unique' : 'rollback_unique',
      applied: apply,
      totalDocs,
    };
  }

  if (tenantDupes.length > 0) {
    const err = new Error(`Cannot create tenant-scoped unique index: found ${tenantDupes.length} duplicate (collegeId, slug) pair(s).`);
    err.code = 'TENANT_DUPLICATE_CONFLICT';
    err.details = { tenantDupes };
    throw err;
  }

  let createdTenantIndex = false;
  let droppedLegacyIndex = false;

  if (!hasTenantSlug) {
    if (apply) {
      await coll.createIndex(
        { collegeId: 1, slug: 1 },
        { unique: true, partialFilterExpression: { slug: { $type: 'string', $gt: '' } }, background: true }
      );
    }
    createdTenantIndex = true;
  }

  if (legacySlug) {
    if (apply) {
      await coll.dropIndex('slug_1');
    }
    droppedLegacyIndex = true;
  }

  return {
    action: 'migrate',
    applied: apply,
    createdTenantIndex,
    droppedLegacyIndex,
    totalDocs,
    nullOrMissingCount,
  };
}

async function main() {
  const apply = process.env.APPLY === 'true';
  const rollback = process.env.ROLLBACK === 'true';
  const rollbackNonUnique = process.env.ROLLBACK_NON_UNIQUE === 'true';

  await connectDB();
  try {
    const coll = mongoose.connection.collection('questions');
    const result = await runMigration(coll, { apply, rollback, rollbackNonUnique });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}

module.exports = { inspectCollectionState, runMigration };
