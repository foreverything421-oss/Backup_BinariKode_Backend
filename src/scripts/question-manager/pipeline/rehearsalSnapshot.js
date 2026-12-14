#!/usr/bin/env node
/**
 * Snapshot export (READ-ONLY on the source) and restore (LOCAL targets only).
 *
 *   export:  node rehearsalSnapshot.js export --db college-coding-platform --dir .local/rehearsal/<name>
 *   restore: node rehearsalSnapshot.js restore --dir .local/rehearsal/<name> --uri mongodb://127.0.0.1:27020 --db <newdb>
 *   verify:  node rehearsalSnapshot.js verify --dir .local/rehearsal/<name>
 *
 * The snapshot holds question/assessment/submission data needed to rehearse the shared-bank migration.
 * It deliberately excludes users, credentials and sessions. Files are 0600 in a 0700 directory, checksummed,
 * and live under the git-ignored .local tree.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const readline = require('node:readline');
const { MongoClient, BSON } = require('mongodb');

const COLLECTIONS = ['colleges', 'departments', 'questions', 'submissions', 'savedquestions', 'assessments',
  'assessmentsessions', 'assessmentregistrations'];
const arg = name => { const i = process.argv.indexOf(name); return i === -1 ? null : process.argv[i + 1]; };
const LOCAL = /^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/?(\?.*)?$/;

async function exportSnapshot({ uri, db, dir }) {
  if (!db || !dir) throw new Error('--db and --dir are required.');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 30000, readPreference: 'secondaryPreferred' });
  const manifest = { createdAt: new Date().toISOString(), sourceDatabase: db, readOnly: true, files: {} };
  try {
    await client.connect();
    const database = client.db(db);
    for (const name of COLLECTIONS) {
      const file = path.join(dir, `${name}.ndjson`);
      const out = fs.createWriteStream(file, { mode: 0o600 });
      const hash = crypto.createHash('sha256');
      let count = 0;
      for await (const doc of database.collection(name).find({}).sort({ _id: 1 })) {
        const line = `${BSON.EJSON.stringify(doc, { relaxed: false })}\n`;
        hash.update(line); count++;
        if (!out.write(line)) await new Promise(resolve => out.once('drain', resolve));
      }
      await new Promise(resolve => out.end(resolve));
      fs.chmodSync(file, 0o600);
      manifest.files[name] = { count, sha256: hash.digest('hex') };
    }
  } finally { await client.close(); }
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2), { mode: 0o600 });
  return manifest;
}

async function verifySnapshot(dir) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  for (const [name, meta] of Object.entries(manifest.files)) {
    const hash = crypto.createHash('sha256');
    let count = 0;
    const rl = readline.createInterface({ input: fs.createReadStream(path.join(dir, `${name}.ndjson`)), crlfDelay: Infinity });
    for await (const line of rl) { hash.update(`${line}\n`); count++; }
    if (count !== meta.count || hash.digest('hex') !== meta.sha256) throw new Error(`Checksum mismatch for ${name}.`);
  }
  return manifest;
}

async function restoreSnapshot({ uri, db, dir }) {
  if (!LOCAL.test(uri || '')) throw new Error('Restore is only permitted to a local isolated MongoDB.');
  if (!db) throw new Error('--db is required.');
  await verifySnapshot(dir);
  const client = new MongoClient(uri, { directConnection: true, serverSelectionTimeoutMS: 15000 });
  const restored = {};
  try {
    await client.connect();
    const database = client.db(db);
    if ((await database.listCollections({}, { nameOnly: true }).toArray()).length) throw new Error('Target database must be empty.');
    for (const name of COLLECTIONS) {
      const rl = readline.createInterface({ input: fs.createReadStream(path.join(dir, `${name}.ndjson`)), crlfDelay: Infinity });
      let batch = []; let count = 0;
      for await (const line of rl) {
        batch.push(BSON.EJSON.parse(line, { relaxed: false }));
        if (batch.length >= 500) { await database.collection(name).insertMany(batch, { ordered: true }); count += batch.length; batch = []; }
      }
      if (batch.length) { await database.collection(name).insertMany(batch, { ordered: true }); count += batch.length; }
      restored[name] = count;
    }
  } finally { await client.close(); }
  return restored;
}

async function main() {
  const [command] = process.argv.slice(2);
  const dir = arg('--dir');
  if (command === 'export') {
    require('dotenv').config({ path: path.join(__dirname, '../../../../.env'), quiet: true });
    const manifest = await exportSnapshot({ uri: process.env.MONGODB_URI, db: arg('--db'), dir });
    console.log(JSON.stringify(manifest.files));
  } else if (command === 'verify') console.log(JSON.stringify((await verifySnapshot(dir)).files));
  else if (command === 'restore') console.log(JSON.stringify(await restoreSnapshot({ uri: arg('--uri'), db: arg('--db'), dir })));
  else throw new Error('Usage: export | verify | restore');
}
if (require.main === module) main().then(() => { process.exitCode = 0; }, err => { console.error(err.message); process.exitCode = 1; });
module.exports = { exportSnapshot, verifySnapshot, restoreSnapshot, COLLECTIONS };
