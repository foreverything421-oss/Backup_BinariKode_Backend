#!/usr/bin/env node
/**
 * READ-ONLY behavioural check of shared-bank access for ONE college, using the real services against the live database
 * (autoIndex/autoCreate off, no writes). `--mode shared` simulates activation (pre-flight); omit to use the college's real mode.
 *   node verifyCollegeSharedActivation.js --db college-coding-platform --college ocdsnk [--mode shared] [--students 40]
 */
const mongoose = require('mongoose');
const crypto = require('node:crypto');
require('dotenv').config({ path: require('node:path').join(__dirname, '../../../../.env'), quiet: true });
const mapLimit = async (items, limit, fn) => {
  const out = new Array(items.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) { const i = next++; if (i >= items.length) return; out[i] = await fn(items[i], i); }
  }));
  return out;
};
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

(async () => {
  const dbName = arg('--db'); const code = arg('--college');
  if (!dbName || !code) throw new Error('--db and --college required');
  mongoose.set('autoIndex', false); mongoose.set('autoCreate', false);
  await mongoose.connect(process.env.MONGODB_URI, { dbName, autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 30000 });
  const { runWithTenantContext, runAsPlatform } = require('../../../shared/context/tenantContext');
  const College = require('../../../models/College'); const User = require('../../../models/User');
  const Question = require('../../../models/Question'); const Submission = require('../../../models/Submission');
  const SavedQuestion = require('../../../models/SavedQuestion'); const Assessment = require('../../../models/Assessment');
  const LegacyQuestionAlias = require('../../../models/LegacyQuestionAlias');
  const { list } = require('../../../student/features/problem-catalog/services/sharedCatalog.service');
  const { resolveQuestion, sharedBankEnabled } = require('../../../shared/services/questionResolver');
  const { buildStudentQuestionFilter } = require('../../../shared/policies/questionPolicy');

  const college = await runAsPlatform(async () => await College.findOne({ code }).lean());
  if (!college) throw new Error(`college ${code} not found`);
  const mode = arg('--mode') || college.questionBankMode || 'legacy';
  const ctxCollege = { ...college, questionBankMode: mode };
  const failures = []; const report = { college: code, realMode: college.questionBankMode || 'legacy', checkedMode: mode };
  const fail = m => failures.push(m);
  await runWithTenantContext({ collegeId: college._id, college: ctxCollege }, async () => {
    report.sharedActive = sharedBankEnabled();
    if (mode === 'shared' && !report.sharedActive) fail('shared mode not active in tenant context');
    const students = await User.find({ collegeId: college._id, role: 'student' }).select('_id collegeId role department departmentId section passingYear').lean();
    const cap = Number(arg('--students') || 1000);
    const subCounts = await Submission.aggregate([{ $match: { collegeId: college._id } }, { $group: { _id: '$studentId', n: { $sum: 1 } } }]);
    const rank = new Map(subCounts.map(r => [String(r._id), r.n]));
    const sample = [...students].sort((a, b) => (rank.get(String(b._id)) || 0) - (rank.get(String(a._id)) || 0)).slice(0, cap);
    report.students = students.length; report.sampled = sample.length;
    const probe = sample[0] || { _id: new mongoose.Types.ObjectId(), collegeId: college._id, role: 'student' };

    const fetchAll = async user => {
      const rows = []; let page = 1; let total = 0;
      for (;;) { const r = await list(user, { page, limit: 200 }); rows.push(...r.questions); total = r.pagination.total; if (page >= r.pagination.totalPages) break; page += 1; }
      return { rows, total };
    };
    const keyOf = q => q.questionRef.masterQuestionId || String(q._id);
    const baseline = await fetchAll(probe);
    const keys = baseline.rows.map(keyOf);
    report.catalog = { total: baseline.total, rows: baseline.rows.length, global: baseline.rows.filter(q => q.questionRef.kind === 'global').length,
      faculty: baseline.rows.filter(q => q.questionRef.kind === 'faculty').length, legacyUnresolved: baseline.rows.filter(q => q.questionRef.kind === 'legacy').length };
    if (new Set(keys).size !== keys.length) fail('duplicate catalog entries');
    if (baseline.rows.length !== baseline.total) fail('pagination rows != total');

    // Faculty questions: every faculty question the legacy filter would show is still shown.
    if (sample[0]) {
      const expected = await Question.find({ collegeId: college._id, createdBy: { $ne: null }, $and: [buildStudentQuestionFilter(sample[0], {})] }).select('_id').lean();
      const have = new Set(baseline.rows.filter(q => q.questionRef.kind === 'faculty').map(q => String(q._id)));
      const missing = expected.filter(q => !have.has(String(q._id)));
      report.faculty = { expected: expected.length, shown: have.size, missing: missing.length };
      if (missing.length) fail(`${missing.length} faculty questions missing from catalog`);
    }
    // Tenant isolation: every non-global row belongs to this college.
    const tenantIds = baseline.rows.filter(q => q.questionRef.kind !== 'global').map(q => q._id);
    const foreign = tenantIds.length ? await runAsPlatform(async () => await Question.countDocuments({ _id: { $in: tenantIds }, collegeId: { $ne: college._id } })) : 0;
    report.tenantIsolation = { nonGlobalRows: tenantIds.length, foreign };
    if (foreign) fail('catalog contains another college\'s questions');

    // Legacy ID -> master resolution for every verified alias in this college.
    const aliases = await runAsPlatform(async () => await LegacyQuestionAlias.find({ collegeId: college._id, verifiedAt: { $ne: null } }).select('legacyQuestionId masterQuestionId kind compatibility').lean());
    // EVERY verified alias is resolved through the real resolver, 24 at a time (bounded concurrency).
    const toCheck = aliases;
    let resolved = 0; let bad = 0; const badSample = [];
    await mapLimit(toCheck, 24, async a => {
      try { if (await resolveQuestion(String(a.legacyQuestionId), { user: probe, allowHistoricalGlobal: true })) resolved += 1; }
      catch (e) { bad += 1; if (badSample.length < 3) badSample.push(`${a.kind}:${e.message}`); }
    });
    report.legacyResolution = { aliases: aliases.length, checked: toCheck.length, resolved, failed: bad, badSample };
    if (bad) fail(`${bad} legacy ids failed to resolve`);

    // Solved history preserved for every student in the sample.
    const aliasMap = new Map(aliases.map(a => [String(a.legacyQuestionId), a.masterQuestionId]));
    let lost = 0; let solvedTotal = 0; let studentsChecked = 0; const lostDetail = []; const inactiveHistorical = [];
    const acceptedBy = new Map((await Submission.aggregate([{ $match: { studentId: { $in: sample.map(x => x._id) }, status: 'accepted', questionId: { $ne: null } } },
      { $group: { _id: '$studentId', ids: { $addToSet: '$questionId' } } }])).map(r => [String(r._id), r.ids]));
    await mapLimit(sample.filter(x => acceptedBy.get(String(x._id))?.length), 4, async s => {
      const accepted = acceptedBy.get(String(s._id));
      studentsChecked += 1; solvedTotal += accepted.length;
      const cat = await fetchAll(s);
      const acceptedKeys = new Set(cat.rows.filter(q => q.userStatus === 'accepted').map(keyOf));
      for (const id of accepted) {
        if (acceptedKeys.has(aliasMap.get(String(id)) || String(id))) continue;
        try { await resolveQuestion(String(id), { user: s, allowHistoricalGlobal: true }); }
        catch (e) {
          // A solved question that was later archived/unpublished is unavailable in legacy mode too: report, don't fail.
          const q = await runAsPlatform(async () => await Question.findOne({ _id: id }).select('status').lean());
          if (q && q.status !== 'published') inactiveHistorical.push({ questionId: String(id), status: q.status });
          else { lost += 1; lostDetail.push({ questionId: String(id), reason: e.message }); }
        }
      }
    });
    const students_checked = studentsChecked;
    report.solvedHistory = { studentsWithSolves: students_checked, solvedLegacyQuestions: solvedTotal, unresolvable: lost, lostDetail, inactiveHistorical };
    if (lost) fail(`${lost} solved questions can no longer be resolved`);

    // Bookmarks and assessments (read-only).
    const marks = await SavedQuestion.find({ collegeId: college._id }).lean();
    let markBad = 0;
    for (const m of marks) {
      const ref = m.masterQuestionId || String(m.questionId);
      try { const u = students.find(x => String(x._id) === String(m.studentId)) || probe; await resolveQuestion(ref, { user: u, allowHistoricalGlobal: true }); } catch { markBad += 1; }
    }
    report.bookmarks = { total: marks.length, unresolvable: markBad };
    if (markBad) fail('bookmark(s) cannot be resolved');
    const assessments = await Assessment.find({ collegeId: college._id }).lean();
    const qIds = [...new Set(assessments.flatMap(a => (a.questions || []).map(q => String(q.questionId || q.question || q._id || q))))].filter(x => /^[a-f0-9]{24}$/.test(x));
    const present = qIds.length ? await Question.countDocuments({ _id: { $in: qIds } }) : 0;
    report.assessments = { count: assessments.length, referencedQuestions: qIds.length, present,
      digest: crypto.createHash('sha256').update(JSON.stringify(assessments)).digest('hex').slice(0, 16) };
    if (present !== qIds.length) fail('assessment references a missing question');
  });
  report.ok = failures.length === 0; report.failures = failures;
  console.log(JSON.stringify(report, null, 2));
  await mongoose.disconnect();
  try { const r = require.cache[require.resolve('../../../shared/config/redis')]; if (r) r.exports.redis.disconnect(); } catch { /* none */ }
  process.exit(report.ok ? 0 : 2);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
