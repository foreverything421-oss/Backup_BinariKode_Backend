/**
 * Backward-compatible migration to replace the legacy global unique `slug_1` index
 * on `questions` with the tenant-scoped `{ collegeId: 1, slug: 1 }` unique index.
 *
 * Usage (dry-run by default):
 *   node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *   APPLY=true node src/scripts/question-manager/pipeline/fixLegacySlugIndex.js
 *
 * Rollback:
 *   db.questions.createIndex({ slug: 1 }, { unique: true, name: 'slug_1' })
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../../../shared/config/db');

async function main() {
  const apply = process.env.APPLY === 'true';
  await connectDB();
  const coll = mongoose.connection.collection('questions');
  const indexes = await coll.indexes();
  console.log('Current indexes on questions:', indexes.map((i) => ({ name: i.name, key: i.key, unique: Boolean(i.unique) })));

  const hasTenantSlug = indexes.some((i) => i.key && i.key.collegeId === 1 && i.key.slug === 1 && i.unique);
  const legacySlug = indexes.find((i) => i.name === 'slug_1' && i.key && i.key.slug === 1 && !i.key.collegeId);

  if (!hasTenantSlug) {
    console.log(apply ? 'Creating tenant-scoped { collegeId: 1, slug: 1 } unique index...' : '[DRY RUN] Would create { collegeId: 1, slug: 1 } unique index.');
    if (apply) await coll.createIndex({ collegeId: 1, slug: 1 }, { unique: true, background: true });
  }

  if (legacySlug) {
    console.log(apply ? 'Dropping legacy global slug_1 index...' : '[DRY RUN] Would drop legacy global slug_1 index.');
    if (apply) await coll.dropIndex('slug_1');
  } else {
    console.log('No legacy global slug_1 index found.');
  }

  await mongoose.connection.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
