#!/usr/bin/env node
// Company registry + reported-association importer.
//   (default)                    offline manifest validation
//   --apply-local                loopback MongoDB (COMPANY_LOCAL_MONGODB_URI)
//   --apply-production --confirm-db <name> [--dry-run]   MONGODB_URI/DB_NAME from the environment
//   --rollback <rollback-manifest.json> (same connection flags)
// Idempotent: re-running adds nothing. Each master is updated by one atomic updateOne.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Company = require('../../models/Company');
const MasterQuestion = require('../../models/MasterQuestion');

const registry = require('../../shared/config/companyRegistry.v1.json');
const manifest = require('../../shared/config/companyAssociations.v1.json');
const OBSERVED_AT = new Date('2026-12-15T00:00:00.000Z');
const REGISTRY_REF = registry.companies[0].sourceReference;
const bySlugName = new Map(registry.companies.flatMap(c => [c.name, ...c.aliases].map(n => [n, c])));

function validate() {
  const seen = new Set();
  for (const row of manifest.associations) {
    if (!/^mq_[a-z0-9-]+$/.test(row.masterQuestionId) || !row.sourceReferences?.length) throw Error('Invalid association row');
    if (!bySlugName.has(row.companyName)) throw Error(`Unknown company: ${row.companyName}`);
    const key = `${row.masterQuestionId}|${row.companyName}`;
    if (seen.has(key)) throw Error('Duplicate master/company row');
    seen.add(key);
  }
  if (new Set(registry.companies.map(c => c.slug)).size !== registry.companies.length) throw Error('Duplicate registry slug');
}

function localUri(uri) {
  if (!uri || !uri.startsWith('mongodb://')) return false;
  const hosts = uri.slice('mongodb://'.length).split('/')[0].split('@').pop().split(',');
  return hosts.length === 1 && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(hosts[0]);
}
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const has = n => process.argv.includes(n);
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const ELIGIBLE = { kind: 'programming', status: 'published', publicationState: { $in: ['approved', 'legacy_grandfathered'] }, accessClass: 'public_practice' };

async function rollback(file) {
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  let pulled = 0;
  for (const e of plan.added) {
    const r = await MasterQuestion.collection.updateOne({ masterQuestionId: e.masterQuestionId },
      { $pull: { companyAssociations: { companyId: { $in: e.companyIds.map(id => new mongoose.Types.ObjectId(id)) }, source: 'reported_historical' } } });
    pulled += r.modifiedCount;
  }
  const ids = plan.createdCompanyIds.map(id => new mongoose.Types.ObjectId(id));
  const still = await MasterQuestion.countDocuments({ 'companyAssociations.companyId': { $in: ids } });
  let removed = 0;
  if (!still) removed = (await Company.collection.deleteMany({ _id: { $in: ids } })).deletedCount;
  console.log(JSON.stringify({ mode: 'rollback', mastersModified: pulled, companiesRemoved: removed, stillReferenced: still }));
}

async function main() {
  validate();
  const prod = has('--apply-production');
  const local = has('--apply-local');
  if (!prod && !local && !has('--rollback')) {
    console.log(JSON.stringify({ mode: 'offline-dry-run', associations: manifest.associations.length,
      masters: new Set(manifest.associations.map(r => r.masterQuestionId)).size, registryEntries: registry.companies.length }));
    return;
  }
  let uri, dbName;
  if (prod) {
    uri = process.env.MONGODB_URI; dbName = process.env.DB_NAME;
    if (!uri || !dbName || arg('--confirm-db') !== dbName) throw Error('--confirm-db must equal DB_NAME');
  } else {
    uri = process.env.COMPANY_LOCAL_MONGODB_URI;
    if (!localUri(uri)) throw Error('Only a loopback mongodb:// URI in COMPANY_LOCAL_MONGODB_URI is permitted');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000, ...(dbName ? { dbName } : {}), autoIndex: false });
  try {
    if (has('--rollback')) return await rollback(arg('--rollback'));
    const dry = has('--dry-run');
    const ids = [...new Set(manifest.associations.map(r => r.masterQuestionId))];
    const masters = await MasterQuestion.collection.find({ masterQuestionId: { $in: ids }, ...ELIGIBLE }).toArray();
    if (masters.length !== ids.length) {
      const have = new Set(masters.map(m => m.masterQuestionId));
      throw Error(`Missing or ineligible master question(s): ${ids.filter(i => !have.has(i)).join(',')}; no writes made`);
    }
    const out = { mode: dry ? 'dry-run' : (prod ? 'production-applied' : 'local-applied'), db: mongoose.connection.name, masters: masters.length };
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = path.join(__dirname, '../../../.local/company-audit/runs');
    fs.mkdirSync(dir, { recursive: true });
    const backup = JSON.stringify(masters.map(m => ({ _id: m._id, masterQuestionId: m.masterQuestionId, companyAssociations: m.companyAssociations || [], updatedAt: m.updatedAt })));
    const backupFile = path.join(dir, `masters-backup-${stamp}.json`);
    if (!dry) { fs.writeFileSync(backupFile, backup, { mode: 0o600 }); out.backup = backupFile; out.backupSha256 = sha(backup); }
    const existing = new Set((await Company.collection.find({ slug: { $in: registry.companies.map(c => c.slug) } }).project({ slug: 1 }).toArray()).map(c => c.slug));
    const createdSlugs = registry.companies.filter(c => !existing.has(c.slug)).map(c => c.slug);
    out.companiesToCreate = createdSlugs.length;
    if (dry) {
      const have = new Map(masters.map(m => [m.masterQuestionId, new Set((m.companyAssociations || []).map(a => String(a.companyId)))]));
      out.preexistingAssociationRows = [...have.values()].reduce((n, s) => n + s.size, 0);
      console.log(JSON.stringify(out)); return;
    }
    await Company.collection.createIndex({ slug: 1 }, { unique: true });
    await Company.collection.createIndex({ aliases: 1 });
    await MasterQuestion.collection.createIndex({ 'companyAssociations.companyId': 1, status: 1, accessClass: 1 }, { background: true });
    const now = new Date();
    for (const slug of createdSlugs) {
      const c = registry.companies.find(x => x.slug === slug);
      await Company.collection.updateOne({ slug }, { $setOnInsert: { ...c, createdAt: now, updatedAt: now } }, { upsert: true });
    }
    let logosSet = 0;
    for (const c of registry.companies.filter(x => x.logoPath)) {
      logosSet += (await Company.collection.updateOne({ slug: c.slug, logoPath: { $ne: c.logoPath } }, { $set: { logoPath: c.logoPath, updatedAt: now } })).modifiedCount;
    }
    out.logosSet = logosSet;
    const docs = await Company.collection.find({ slug: { $in: registry.companies.map(c => c.slug) } }).project({ slug: 1 }).toArray();
    const idBySlug = new Map(docs.map(c => [c.slug, c._id]));
    const createdIds = createdSlugs.map(s => String(idBySlug.get(s)));
    const added = new Map(); let pairsAdded = 0, refsMerged = 0;
    for (const row of manifest.associations) {
      const companyId = idBySlug.get(bySlugName.get(row.companyName).slug);
      if (!companyId) throw Error(`Company missing after upsert: ${row.companyName}`);
      const ref = `${REGISTRY_REF}|${row.sourceReferences.join('|')}`.slice(0, 500);
      const push = await MasterQuestion.collection.updateOne(
        { masterQuestionId: row.masterQuestionId, ...ELIGIBLE, 'companyAssociations.companyId': { $ne: companyId } },
        { $push: { companyAssociations: { companyId, source: 'reported_historical', sourceReference: ref, sourceReferences: row.sourceReferences, observedAt: OBSERVED_AT } } });
      if (push.modifiedCount) {
        pairsAdded++;
        if (!added.has(row.masterQuestionId)) added.set(row.masterQuestionId, []);
        added.get(row.masterQuestionId).push(String(companyId));
      } else {
        const merge = await MasterQuestion.collection.updateOne({ masterQuestionId: row.masterQuestionId },
          { $addToSet: { 'companyAssociations.$[a].sourceReferences': { $each: row.sourceReferences } } }, { arrayFilters: [{ 'a.companyId': companyId }] });
        refsMerged += merge.modifiedCount;
      }
    }
    const rollbackFile = path.join(dir, `rollback-${stamp}.json`);
    fs.writeFileSync(rollbackFile, JSON.stringify({ db: out.db, createdCompanyIds: createdIds,
      added: [...added].map(([masterQuestionId, companyIds]) => ({ masterQuestionId, companyIds })), backupFile }), { mode: 0o600 });
    Object.assign(out, { companiesCreated: createdIds.length, pairsAdded, refsMerged, rollbackManifest: rollbackFile });
    console.log(JSON.stringify(out));
  } finally { await mongoose.disconnect(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
