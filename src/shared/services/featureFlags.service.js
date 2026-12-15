// Centralized feature management. Source of truth: MongoDB (FeatureFlag). Redis holds a short-lived copy that is replaced
// synchronously on every write, so all replicas (sharing Redis) see the change immediately; the TTL only bounds staleness if
// Redis is unreachable during a write. Every failure path resolves to "disabled" (fail closed).
const mongoose = require('mongoose');
const FeatureFlag = require('../../models/FeatureFlag');
const AuditLog = require('../../models/AuditLog');
const College = require('../../models/College');
const User = require('../../models/User');
const cacheService = require('./cacheService');
const ApiError = require('../utils/ApiError');
const { runAsPlatform } = require('../context/tenantContext');

const CACHE_TTL_SECONDS = 30;
const cacheKey = key => `feature-flag:${key}`;

// Registry: add future features here. killSwitchEnv forces the feature off regardless of stored configuration.
// legacyEnv (only honoured while no stored configuration exists) keeps older deployments/tests behaving as before.
const FEATURES = {
  personalized_learning: {
    label: 'Personalized learning',
    description: 'Roadmaps, daily plans, lessons, practice MCQs and protected learning assessments.',
    killSwitchEnv: 'DISABLE_PERSONALIZED_LEARNING',
    legacyEnv: 'ENABLE_PERSONALIZED_LEARNING',
    readiness: () => require('./learningReadiness.service').getLearningReadiness(),
  },
};

const killSwitchOn = def => String(process.env[def.killSwitchEnv] || '').toLowerCase() === 'true';
const defOrThrow = key => { const d = FEATURES[key]; if (!d) throw new ApiError(404, `Unknown feature "${key}".`); return d; };
const plain = d => d && ({ key: d.key, mode: d.mode, pilotCollegeIds: (d.pilotCollegeIds || []).map(String), pilotStudentIds: (d.pilotStudentIds || []).map(String), version: d.version, updatedBy: d.updatedBy ? String(d.updatedBy) : null, updatedAt: d.updatedAt });
const DEFAULT = key => ({ key, mode: 'disabled', pilotCollegeIds: [], pilotStudentIds: [], version: 0, updatedBy: null, updatedAt: null });

async function getConfig(key, { bypassCache = false } = {}) {
  const def = defOrThrow(key);
  if (!bypassCache) { const hit = await cacheService.get(cacheKey(key)); if (hit) return hit; }
  const doc = await runAsPlatform(async () => await FeatureFlag.findOne({ key }).lean());
  let cfg = plain(doc);
  if (!cfg) cfg = DEFAULT(key);
  await cacheService.set(cacheKey(key), cfg, CACHE_TTL_SECONDS);
  return cfg;
}

function evaluate(def, cfg, user) {
  if (killSwitchOn(def)) return false;
  // Legacy env enable applies only while no stored configuration exists (evaluated outside the cache so toggling is immediate).
  if (cfg.version === 0) return Boolean(def.legacyEnv && process.env[def.legacyEnv] === 'true');
  if (cfg.mode === 'global') return true;
  if (cfg.mode !== 'pilot' || !user) return false;
  return cfg.pilotStudentIds.includes(String(user._id)) || (user.collegeId ? cfg.pilotCollegeIds.includes(String(user.collegeId)) : false);
}

/** Per-principal decision. Never throws: any failure => false. */
async function isEnabledFor(key, user) {
  try { const def = defOrThrow(key); if (killSwitchOn(def)) return false; return evaluate(def, await getConfig(key), user); }
  catch { return false; }
}

const oid = v => { if (!mongoose.isValidObjectId(v)) throw new ApiError(400, `Invalid id "${v}".`); return new mongoose.Types.ObjectId(String(v)); };

async function getStatus(key) {
  const def = defOrThrow(key);
  const [config, readiness] = await Promise.all([getConfig(key, { bypassCache: true }), def.readiness().catch(e => ({ ready: false, checks: [{ id: 'readiness_error', label: 'Readiness evaluation', passed: false, mandatory: true, detail: e.message }] }))]);
  return { key, label: def.label, description: def.description, config, killSwitchEngaged: killSwitchOn(def), readiness };
}

async function listFeatures() { return Promise.all(Object.keys(FEATURES).map(getStatus)); }

/** Super-admin write. Optimistic concurrency via expectedVersion; serialized per feature with a distributed lock. */
async function updateFeature(key, input, actor) {
  const def = defOrThrow(key);
  if (!actor?._id || actor.role !== 'super_admin') throw new ApiError(403, 'Only super admins can change feature configuration.');
  const mode = input.mode;
  if (!['disabled', 'pilot', 'global'].includes(mode)) throw new ApiError(400, 'mode must be disabled, pilot or global.');
  const expected = Number(input.expectedVersion);
  if (!Number.isInteger(expected) || expected < 0) throw new ApiError(400, 'expectedVersion is required.');
  const colleges = [...new Set((input.pilotCollegeIds || []).map(String))].map(oid);
  const students = [...new Set((input.pilotStudentIds || []).map(String))].map(oid);
  if (mode === 'pilot' && !colleges.length && !students.length) throw new ApiError(400, 'Pilot mode needs at least one college or student.');
  if (mode !== 'disabled') {
    if (killSwitchOn(def)) throw new ApiError(409, 'The environment kill switch is engaged; the feature cannot be activated.');
    const readiness = await def.readiness();
    if (!readiness.ready) throw new ApiError(409, 'Mandatory release-readiness checks failed.', readiness.checks.filter(c => c.mandatory && !c.passed));
  }
  if (colleges.length) {
    const n = await runAsPlatform(async () => await College.countDocuments({ _id: { $in: colleges } }));
    if (n !== colleges.length) throw new ApiError(400, 'Unknown college in pilot list.');
  }
  if (students.length) {
    const n = await runAsPlatform(async () => await User.countDocuments({ _id: { $in: students }, role: 'student' }));
    if (n !== students.length) throw new ApiError(400, 'Pilot student list must contain only existing students.');
  }
  const lockKey = `lock:feature-flag:${key}`;
  const token = await cacheService.acquireLock(lockKey, 15);
  if (!token) throw new ApiError(409, 'Another update to this feature is in progress.');
  try {
    const now = new Date();
    const next = { mode, updatedBy: actor._id, updatedAt: now, ...(mode === 'disabled' ? {} : { pilotCollegeIds: mode === 'pilot' ? colleges : [], pilotStudentIds: mode === 'pilot' ? students : [] }) };
    let before, after;
    if (expected === 0) {
      before = DEFAULT(key);
      try { after = await runAsPlatform(() => FeatureFlag.create({ key, ...next, version: 1 })); }
      catch (e) { if (e.code === 11000) throw new ApiError(409, 'Configuration changed; reload and retry.'); throw e; }
    } else {
      const prev = await runAsPlatform(async () => await FeatureFlag.findOne({ key }).lean());
      before = plain(prev);
      after = await runAsPlatform(async () => await FeatureFlag.findOneAndUpdate({ key, version: expected }, { $set: next, $inc: { version: 1 } }, { returnDocument: 'after' }).lean());
      if (!after) throw new ApiError(409, 'Configuration changed by another administrator; reload and retry.');
    }
    const cfg = plain(after);
    await cacheService.del(cacheKey(key));
    await cacheService.set(cacheKey(key), cfg, CACHE_TTL_SECONDS);
    await runAsPlatform(() => AuditLog.create({ collegeId: null, actorId: actor._id, actorRole: 'super_admin', action: 'FEATURE_FLAG_UPDATED', targetType: 'FeatureFlag', targetId: after._id,
      meta: { key, previous: before, next: cfg } }));
    return cfg;
  } finally { await cacheService.releaseLock(lockKey, token); }
}

module.exports = { FEATURES, getConfig, isEnabledFor, getStatus, listFeatures, updateFeature };
