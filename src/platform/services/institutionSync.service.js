const College = require('../../models/College');
const ApiError = require('../../shared/utils/ApiError');
const { runAsPlatform } = require('../../shared/context/tenantContext');

/**
 * The former sync service copied every eligible MasterQuestion into each college.
 * Global access is now resolved on read. Historical InstitutionSyncRun records and
 * tenant Question documents remain untouched; these entry points cannot copy data.
 */
async function syncSingleInstitution(college, _masters, options = {}) {
  if (!college?._id) throw new ApiError(404, 'College not found.');
  return { collegeId: college._id, collegeSlug: college.slug || '', status: 'retired_shared_bank',
    mode: options.mode || 'dry_run', provisionedCount: 0, updatedCount: 0,
    mappedExistingCount: 0, skippedCount: 0, conflictCount: 0, actions: [], writes: 0 };
}

async function syncInstitutions(options = {}) {
  if (!['dry_run', 'apply'].includes(options.mode || 'dry_run')) throw new ApiError(400, 'Invalid mode.');
  // Read-only even in apply mode, including no sync-run audit write.
  return { mode: options.mode || 'dry_run', status: 'retired_shared_bank',
    eligibleMastersCount: 0, collegesProcessed: 0, collegeResults: [], writes: 0 };
}

async function provisionCollegeQuestions(collegeId, _actorId = null, options = {}) {
  const college = await runAsPlatform(async () => College.findById(collegeId).select('_id status slug').lean());
  if (!college || college.status === 'deleted') throw new ApiError(404, 'College not found.');
  const result = await syncSingleInstitution(college, [], options);
  return { mode: options.mode || 'apply', status: 'shared_bank', eligibleMastersCount: 0,
    collegesProcessed: 1, collegeResults: [{ ...result, status: 'shared_bank' }], writes: 0 };
}

module.exports = { syncSingleInstitution, syncInstitutions, provisionCollegeQuestions };
