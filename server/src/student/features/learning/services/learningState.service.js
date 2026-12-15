const StudentLearningState = require('../models/StudentLearningState');
const ApiError = require('../../../../shared/utils/ApiError');
const { parseCompanySlugs, resolveCompanyIds } = require('../../problem-catalog/services/companyCatalog.service');
const cacheService = require('../../../../shared/services/cacheService');

// Invoked by a trusted backend onboarding flow only. Never infers badges or levels from counts.
async function ensurePendingState(student) {
  if (!student?._id || !student.collegeId || student.role !== 'student') throw new ApiError(403, 'Student access required.');
  try {
    return await StudentLearningState.findOneAndUpdate({ studentId: student._id, collegeId: student.collegeId },
      { $setOnInsert: { studentId: student._id, collegeId: student.collegeId } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true });
  } catch (error) {
    if (error.code !== 11000) throw error;
    return StudentLearningState.findOne({ studentId: student._id, collegeId: student.collegeId });
  }
}

async function saveOnboardingChoice(student, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => !['selectedLevel', 'preferredLanguage', 'programmingExperience',
        'dailyStudyMinutes', 'timezone', 'expectedVersion', 'targetCompanies'].includes(key))) throw new ApiError(400, 'Invalid onboarding fields.');
  if (!['beginner', 'intermediate', 'advanced', 'unsure'].includes(input.selectedLevel) ||
      !['java', 'cpp', 'c', 'python'].includes(input.preferredLanguage) ||
      !['none', 'some', 'comfortable'].includes(input.programmingExperience) ||
      !Number.isInteger(input.dailyStudyMinutes) || input.dailyStudyMinutes < 15 || input.dailyStudyMinutes > 480 ||
      !Number.isInteger(input.expectedVersion) || input.expectedVersion < 1 ||
      typeof input.timezone !== 'string' || input.timezone.length > 100) throw new ApiError(400, 'Invalid onboarding preferences.');
  try { new Intl.DateTimeFormat('en-US', { timeZone: input.timezone }); }
  catch { throw new ApiError(400, 'Invalid timezone.'); }
  const targetCompanyIds = await resolveTargetCompanies(input.targetCompanies || []);
  await ensurePendingState(student);
  const updated = await StudentLearningState.findOneAndUpdate({ studentId: student._id, collegeId: student.collegeId,
    stateVersion: input.expectedVersion, onboardingStatus: { $in: ['pending', 'in_progress'] }, currentLevel: null },
  { $set: { selectedLevel: input.selectedLevel, preferredLanguage: input.preferredLanguage,
    programmingExperience: input.programmingExperience, dailyStudyMinutes: input.dailyStudyMinutes,
    timezone: input.timezone, targetCompanyIds, onboardingStatus: 'in_progress' }, $inc: { stateVersion: 1 } },
  { returnDocument: 'after', runValidators: true });
  if (!updated) throw new ApiError(409, 'Onboarding changed. Reload before saving.');
  return updated;
}

async function resolveTargetCompanies(slugs) {
  if (!Array.isArray(slugs) || slugs.length > 5 || slugs.some(s => typeof s !== 'string')) throw new ApiError(400, 'Invalid target companies.');
  const parsed = parseCompanySlugs(slugs.join(','));
  if (parsed.length !== slugs.length) throw new ApiError(400, 'Duplicate target company.');
  const ids = await resolveCompanyIds(parsed, { strict: true });
  return ids;
}

async function saveTargetCompanies(student, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(k => !['targetCompanies', 'expectedVersion'].includes(k)) ||
      !Number.isInteger(input.expectedVersion) || input.expectedVersion < 1) throw new ApiError(400, 'Invalid company preferences.');
  const targetCompanyIds = await resolveTargetCompanies(input.targetCompanies);
  const state = await StudentLearningState.findOneAndUpdate({ collegeId: student.collegeId, studentId: student._id,
    stateVersion: input.expectedVersion }, { $set: { targetCompanyIds }, $inc: { stateVersion: 1 } },
  { returnDocument: 'after', runValidators: true });
  if (!state) throw new ApiError(409, 'Preferences changed. Reload before saving.');
  await cacheService.del(`cache:learning:summary:${student.collegeId}:${student._id}`).catch(() => {});
  await cacheService.delPattern(`cache:student:dash:*${student._id}*`).catch(() => {});
  return state;
}

module.exports = { ensurePendingState, saveOnboardingChoice, saveTargetCompanies };
