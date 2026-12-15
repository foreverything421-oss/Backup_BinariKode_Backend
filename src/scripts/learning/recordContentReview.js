#!/usr/bin/env node
// OWNER-RUN review recorder. Records reviewer, date and evidence ONLY when the owner runs it with --apply.
// Eligible: internally authored originals (provenance.source=original_binarikode, license=internal_original) and lessons.
// Never touches imported/unknown-license content. After recording review it re-evaluates publication eligibility from
// real validation records; masters that still have blockers stay pending_review and are reported.
//   node recordContentReview.js --target production --confirm-db <DB_NAME> --reviewer "<name>" --evidence "<what you reviewed>"
//        --scope coding|mcq|lessons|all --include-classification [--ids-file f.json] [--apply]
process.env.DISABLE_BULLMQ = 'true';
const fs = require('node:fs');
const mongoose = require('mongoose');
const arg = n => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
const has = n => process.argv.includes(n);
(async () => {
  const reviewer = arg('--reviewer'), evidence = arg('--evidence'), scope = arg('--scope') || 'all', apply = has('--apply');
  if (!reviewer || reviewer.trim().length < 3 || !evidence || evidence.trim().length < 10) throw Error('--reviewer and a meaningful --evidence are required');
  if (!has('--include-classification')) throw Error('--include-classification is required: classification review is part of approval');
  const target = arg('--target'); let uri, dbName;
  if (target === 'production') { uri = process.env.MONGODB_URI; dbName = process.env.DB_NAME; if (arg('--confirm-db') !== dbName) throw Error('--confirm-db must equal DB_NAME'); }
  else if (target === 'local') { uri = process.env.LOCAL_MONGODB_URI; dbName = arg('--local-db') || 'learning_rehearsal'; if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(uri || '')) throw Error('loopback LOCAL_MONGODB_URI required'); }
  else throw Error('--target local|production');
  await mongoose.connect(uri, { dbName, autoIndex: false, serverSelectionTimeoutMS: 15000, ...(target === 'local' ? { directConnection: true } : {}) });
  const db = mongoose.connection.db, now = new Date();
  const { evaluatePublicationEligibility } = require('../../shared/policies/questionPublicationPolicy');
  const only = arg('--ids-file') ? new Set(JSON.parse(fs.readFileSync(arg('--ids-file'), 'utf8'))) : null;
  const out = { target, db: dbName, apply, reviewer, scope };
  if (scope !== 'lessons') {
    const q = { 'provenance.source': 'original_binarikode', 'provenance.license': 'internal_original', 'provenance.reviewStatus': 'pending',
      ...(scope === 'coding' ? { kind: 'programming' } : scope === 'mcq' ? { kind: 'mcq' } : {}) };
    const docs = (await db.collection('masterquestions').find(q).toArray()).filter(d => !only || only.has(d.masterQuestionId));
    let approved = 0; const blocked = {};
    for (const d of docs) {
      const reviewed = { ...d, learning: { ...d.learning, reviewStatus: 'reviewed' },
        provenance: { ...d.provenance, reviewStatus: 'reviewed', reviewedBy: reviewer, reviewedAt: now, evidenceReference: evidence } };
      const recs = await db.collection('questionvalidationrecords').find({ masterQuestionId: d.masterQuestionId }).toArray();
      const el = evaluatePublicationEligibility(reviewed, recs, { allowDraftCandidate: true, coverageTargets: true });
      if (el.eligible) approved++; else for (const b of el.blockers) blocked[b.split(':')[0]] = (blocked[b.split(':')[0]] || 0) + 1;
      if (apply) {
        await db.collection('masterquestions').updateOne({ _id: d._id, version: d.version }, { $set: {
          'provenance.reviewStatus': 'reviewed', 'provenance.reviewedBy': reviewer, 'provenance.reviewedAt': now, 'provenance.evidenceReference': evidence,
          'learning.reviewStatus': 'reviewed', ...(el.eligible ? { publicationState: 'approved', status: 'published' } : { publicationState: 'pending_review' }) } });
      }
    }
    Object.assign(out, { masters: docs.length, wouldApprove: approved, stillBlocked: blocked });
  }
  if (scope === 'lessons' || scope === 'all') {
    const r = apply
      ? await db.collection('learninglessons').updateMany({ 'provenance.reviewStatus': 'pending', 'provenance.license': 'internal_original' },
        { $set: { 'provenance.reviewStatus': 'reviewed', 'provenance.reviewedBy': reviewer, 'provenance.reviewedAt': now, 'provenance.evidenceReference': evidence, status: 'published' } })
      : { matchedCount: await db.collection('learninglessons').countDocuments({ 'provenance.reviewStatus': 'pending' }) };
    out.lessons = r.modifiedCount ?? r.matchedCount;
  }
  console.log(JSON.stringify(out));
  await mongoose.disconnect(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
