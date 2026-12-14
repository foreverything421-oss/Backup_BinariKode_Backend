#!/usr/bin/env node
'use strict';
/**
 * Shared-bank index reconciliation. `plan` (default) is read-only; `apply` creates missing indexes and performs the
 * one known safe swap. Only ADDS indexes, except dropping the superseded non-partial unique savedquestions index
 * AFTER an equivalent partial unique index exists (uniqueness is never unenforced during the swap).
 *
 *   node sharedBankIndexes.js plan  --db <name> [--uri <local-uri>]
 *   node sharedBankIndexes.js apply --db <name> --confirm-database <name> [--allow-production] [--uri <uri>]
 *
 * Index builds on these collections are small (savedquestions/submissions are < 1k docs in production); builds use the
 * default (non-blocking for reads/writes on MongoDB >= 4.2) index build.
 */
const path = require('node:path');
const mongoose = require('mongoose');

const LOCAL_URI = /^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/;
const MODELS = [
  ['masterquestions', '../../../models/MasterQuestion'],
  ['legacyquestionaliases', '../../../models/LegacyQuestionAlias'],
  ['savedquestions', '../../../models/SavedQuestion'],
  ['submissions', '../../../models/Submission'],
];
const defaultName = key => Object.entries(key).map(([k, v]) => `${k}_${v}`).join('_');
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Declared (model) vs live indexes. Pure given the inputs. */
function diffIndexes(declared, live) {
  const out = { present: [], missing: [], conflicting: [] };
  const byName = new Map(live.map(i => [i.name, i]));
  for (const [key, opts = {}] of declared) {
    const name = opts.name || defaultName(key);
    const have = byName.get(name);
    if (!have) { out.missing.push({ name, key, opts: { ...opts, name } }); continue; }
    const equal = same(have.key, key) && !!have.unique === !!opts.unique && same(have.partialFilterExpression, opts.partialFilterExpression);
    (equal ? out.present : out.conflicting).push({ name, key, opts: { ...opts, name }, live: { key: have.key, unique: !!have.unique,
      partialFilterExpression: have.partialFilterExpression || null } });
  }
  return out;
}

async function inspect(db) {
  const result = {};
  const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name));
  for (const [collection, modelPath] of MODELS) {
    const Model = require(modelPath);
    const declared = Model.schema.indexes().concat([[{ _id: 1 }, { name: '_id_' }]]).filter(([k]) => !(Object.keys(k).length === 1 && k._id === 1));
    const live = existing.has(collection) ? await db.collection(collection).indexes() : [];
    result[collection] = { collectionExists: existing.has(collection), ...diffIndexes(declared, live) };
  }
  return result;
}

/** The only conflict we know how to resolve: non-partial unique -> declared partial unique, same name. */
const isKnownSwap = (collection, c) => collection === 'savedquestions' && c.live.unique && !c.live.partialFilterExpression &&
  c.opts.unique && !!c.opts.partialFilterExpression && same(c.live.key, c.key);

async function plan(db) {
  const found = await inspect(db);
  const actions = [];
  for (const [collection, r] of Object.entries(found)) {
    for (const m of r.missing) actions.push({ collection, action: 'create', name: m.name, key: m.key, unique: !!m.opts.unique });
    for (const c of r.conflicting) actions.push({ collection, action: isKnownSwap(collection, c) ? 'swap_to_partial_unique' : 'BLOCKED_conflict',
      name: c.name, live: c.live, declared: { key: c.key, unique: !!c.opts.unique, partialFilterExpression: c.opts.partialFilterExpression || null } });
  }
  return { mode: 'plan', writes: 0, actions, blocked: actions.filter(a => a.action === 'BLOCKED_conflict').length };
}

async function apply(db) {
  const before = await plan(db);
  if (before.blocked) throw new Error('Unresolvable index conflict present; nothing was changed.');
  const found = await inspect(db);
  const done = [];
  for (const [collection, r] of Object.entries(found)) {
    const col = db.collection(collection);
    if (!r.collectionExists && (r.missing.length || r.conflicting.length)) await db.createCollection(collection);
    for (const m of r.missing) {
      const { name, ...rest } = m.opts; await col.createIndex(m.key, { ...rest, name }); done.push(`create ${collection}.${name}`);
    }
    for (const c of r.conflicting) {
      // MongoDB forbids two indexes with identical key+options under different names, so the swap has a brief
      // (milliseconds, <1k documents) window without uniqueness. Guard it: refuse if duplicates already exist, restore
      // the old index if the new build fails, and re-scan for duplicates afterwards.
      const { name, ...rest } = c.opts;
      const dupFilter = { [Object.keys(rest.partialFilterExpression)[0]]: { $type: 'objectId' } };
      const dupGroup = Object.fromEntries(Object.keys(c.key).map(k => [k, `$${k}`]));
      const dups = await col.aggregate([{ $match: dupFilter }, { $group: { _id: dupGroup, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }, { $limit: 1 }]).toArray();
      if (dups.length) throw new Error(`Duplicate documents exist for ${collection}.${name}; resolve them before swapping.`);
      await col.dropIndex(name);
      try { await col.createIndex(c.key, { ...rest, name }); }
      catch (err) { await col.createIndex(c.key, { unique: true, name }).catch(() => {}); throw new Error(`Swap failed and the previous index was restored: ${err.message}`); }
      const late = await col.aggregate([{ $match: dupFilter }, { $group: { _id: dupGroup, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }, { $limit: 1 }]).toArray();
      if (late.length) throw new Error(`Duplicates appeared during the swap of ${collection}.${name}; investigate.`);
      done.push(`swap ${collection}.${name}`);
    }
  }
  const after = await plan(db);
  return { mode: 'apply', done, remaining: after.actions, ok: after.actions.length === 0 };
}

async function main() {
  const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const mode = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'plan';
  const dbName = arg('--db'); if (!dbName) throw new Error('--db required');
  const uri = arg('--uri') || (require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true }), process.env.MONGODB_URI);
  if (mode === 'apply') {
    if (arg('--confirm-database') !== dbName) throw new Error('--confirm-database must equal the target database name.');
    if (!LOCAL_URI.test(uri) && !process.argv.includes('--allow-production')) throw new Error('Non-local target requires --allow-production.');
  }
  mongoose.set('autoIndex', false); mongoose.set('autoCreate', false);
  await mongoose.connect(uri, { dbName, autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 30000,
    ...(LOCAL_URI.test(uri) ? { directConnection: true } : {}) });
  try {
    const db = mongoose.connection.db;
    console.log(JSON.stringify(mode === 'apply' ? await apply(db) : await plan(db), null, 2));
  } finally {
    await mongoose.disconnect().catch(() => {});
    const redisPath = require.resolve('../../../shared/config/redis');
    if (require.cache[redisPath]) { const { redis } = require.cache[redisPath].exports; redis.disconnect(); }
  }
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { diffIndexes, inspect, plan, apply };
