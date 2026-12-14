/**
 * Data rollback for the ADDITIVE shared-bank migration.
 *
 * The normal rollback is a feature-flag switch (legacy tenant copies were never modified). This optional tool
 * additionally removes migration-added masters and their aliases, but only when removal cannot lose anything:
 *
 *   - a master referenced by ANY live record (submission, bookmark, assessment snapshot, learning record) is RETAINED;
 *   - a master edited by a super admin (version > 1 or has version snapshots) is RETAINED;
 *   - only masters listed in the reconciliation dataset AND still marked as legacy-platform-copy imports are candidates;
 *   - aliases are removed only for masters that are removed; aliases of retained masters stay;
 *   - a restricted 0600 backup of every document is written BEFORE any delete.
 *
 * `plan` is read-only. `apply` requires the explicit database name to be repeated as `confirmDatabase`.
 */
const fs = require('node:fs');
const path = require('node:path');
const { BSON } = require('mongodb');

const REFERENCE_PATHS = [
  ['submissions', 'questionRef.masterQuestionId'],
  ['savedquestions', 'masterQuestionId'],
  ['assessments', 'questionSnapshots.questionRef.masterQuestionId'],
  ['assessmentsessions', 'submissions.questionRef.masterQuestionId'],
  ['studentroadmaps', 'assignments.masterQuestionId'],
  ['dailypracticeplans', 'tasks.masterQuestionId'],
  ['learningassessmentattempts', 'codingItems.masterQuestionId'],
  ['learningassessmentattempts', 'mcqItems.masterQuestionId'],
  ['learningprocessedevents', 'masterQuestionId'],
  ['questionavailabilityoverrides', 'masterQuestionId'],
  ['questionvalidationrecords', 'masterQuestionId'],
];
const CHUNK = 200;
const chunks = (list, n = CHUNK) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));

async function existingCollections(db) {
  return new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name));
}

async function plan({ db, masterQuestionIds }) {
  const present = await existingCollections(db);
  const ids = [...new Set(masterQuestionIds)];
  const retained = new Map();   // id -> reasons
  const note = (id, reason) => { if (!retained.has(id)) retained.set(id, new Set()); retained.get(id).add(reason); };

  const masters = [];
  for (const group of chunks(ids)) masters.push(...await db.collection('masterquestions')
    .find({ masterQuestionId: { $in: group } }).project({ masterQuestionId: 1, version: 1, originReference: 1, publicationState: 1 }).toArray());
  const byId = new Map(masters.map(m => [m.masterQuestionId, m]));
  for (const id of ids) {
    const m = byId.get(id);
    if (!m) continue;
    if (m.version > 1) note(id, 'edited_by_super_admin');
    if (!String(m.originReference || '').startsWith('legacy-platform-copy:')) note(id, 'not_a_migration_import');
  }
  if (present.has('questionversionsnapshots')) {
    for (const group of chunks(ids)) for (const row of await db.collection('questionversionsnapshots')
      .find({ masterQuestionId: { $in: group } }).project({ masterQuestionId: 1 }).toArray()) note(row.masterQuestionId, 'has_version_snapshots');
  }
  for (const [collection, field] of REFERENCE_PATHS) {
    if (!present.has(collection)) continue;
    for (const group of chunks(ids)) {
      const rows = await db.collection(collection).aggregate([{ $match: { [field]: { $in: group } } }, { $project: { _id: 0, v: `$${field}` } }]).toArray();
      for (const row of rows) for (const v of [].concat(row.v)) if (group.includes(v)) note(v, `referenced_by:${collection}`);
    }
  }
  const removable = ids.filter(id => byId.has(id) && !retained.has(id));
  const aliasCount = present.has('legacyquestionaliases')
    ? await db.collection('legacyquestionaliases').countDocuments({ masterQuestionId: { $in: removable } }) : 0;
  return { totalCandidates: ids.length, present: byId.size, removable, retained: [...retained].map(([id, r]) => ({ id, reasons: [...r].sort() })),
    aliasesToRemove: aliasCount, aliasesKept: present.has('legacyquestionaliases')
      ? await db.collection('legacyquestionaliases').countDocuments({ masterQuestionId: { $nin: removable } }) : 0, writes: 0 };
}

async function apply({ db, databaseName, confirmDatabase, masterQuestionIds, backupDir }) {
  if (!databaseName || confirmDatabase !== databaseName) throw new Error('confirmDatabase must repeat the exact database name.');
  if (!backupDir) throw new TypeError('backupDir required.');
  const result = await plan({ db, masterQuestionIds });
  fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
  const writeBackup = async (name, cursor) => {
    const file = path.join(backupDir, `${name}.ndjson`);
    const fd = fs.openSync(file, 'wx', 0o600);
    let count = 0;
    try { for await (const doc of cursor) { fs.writeSync(fd, `${BSON.EJSON.stringify(doc, { relaxed: false })}\n`); count++; } } finally { fs.closeSync(fd); }
    return count;
  };
  const backedUp = {};
  for (const group of chunks(result.removable)) {
    backedUp.masterquestions = (backedUp.masterquestions || 0) + await writeBackup(`masterquestions-${group[0]}`.replace(/[^a-zA-Z0-9._-]/g, '_'),
      db.collection('masterquestions').find({ masterQuestionId: { $in: group } }));
    backedUp.legacyquestionaliases = (backedUp.legacyquestionaliases || 0) + await writeBackup(`legacyquestionaliases-${group[0]}`.replace(/[^a-zA-Z0-9._-]/g, '_'),
      db.collection('legacyquestionaliases').find({ masterQuestionId: { $in: group } }));
  }
  let removedAliases = 0; let removedMasters = 0;
  for (const group of chunks(result.removable)) {
    removedAliases += (await db.collection('legacyquestionaliases').deleteMany({ masterQuestionId: { $in: group } })).deletedCount;
    removedMasters += (await db.collection('masterquestions').deleteMany({ masterQuestionId: { $in: group },
      version: 1, originReference: { $regex: '^legacy-platform-copy:' } })).deletedCount;
  }
  return { ...result, writes: removedAliases + removedMasters, removedAliases, removedMasters, backedUp, backupDir };
}
async function main() {
  const arg = name => { const i = process.argv.indexOf(name); return i === -1 ? null : process.argv[i + 1]; };
  const [command] = process.argv.slice(2);
  const dbName = arg('--db'); const manifestPath = arg('--manifest');
  if (!['plan', 'apply'].includes(command) || !dbName || !manifestPath) {
    throw new Error('Usage: sharedBankRollback.js plan|apply --db <name> --manifest <reconciliation.json> [--backup-dir <dir> --confirm-database <name>] [--uri mongodb://...]');
  }
  const { MongoClient } = require('mongodb');
  const uri = arg('--uri') || (require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true }), process.env.MONGODB_URI);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const ids = manifest.canonicals.map(c => c.masterQuestionId);
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 30000,
    ...(/^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(uri) ? { directConnection: true } : {}) });
  try {
    await client.connect();
    const db = client.db(dbName);
    const result = command === 'plan' ? await plan({ db, masterQuestionIds: ids })
      : await apply({ db, databaseName: dbName, confirmDatabase: arg('--confirm-database'), masterQuestionIds: ids, backupDir: arg('--backup-dir') });
    console.log(JSON.stringify({ command, database: dbName, removable: result.removable?.length, retained: result.retained,
      aliasesToRemove: result.aliasesToRemove, aliasesKept: result.aliasesKept, writes: result.writes, backedUp: result.backedUp }, null, 2));
  } finally { await client.close(); }
}
if (require.main === module) main().then(() => { process.exitCode = 0; }, err => { console.error(err.message); process.exitCode = 1; });
module.exports = { plan, apply, REFERENCE_PATHS };
