const mongoose = require('mongoose');
const Company = require('../../../../models/Company');
const MasterQuestion = require('../../../../models/MasterQuestion');
const ApiError = require('../../../../shared/utils/ApiError');
const { runAsPlatform } = require('../../../../shared/context/tenantContext');
const { practiceStateFilter } = require('../../../../shared/policies/practiceAccess');

function parseCompanySlugs(input) {
  if (input == null || input === '') return [];
  if (typeof input !== 'string' || input.length > 320) throw new ApiError(400, 'Invalid company filter.');
  const slugs = input.split(',').map(s => s.trim().toLowerCase());
  if (slugs.length > 8 || slugs.some(s => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))) {
    throw new ApiError(400, 'Invalid company filter.');
  }
  return [...new Set(slugs)];
}

async function listCompanies() {
  return runAsPlatform(() => Company.find({}).select('name slug logoPath aliases').sort({ name: 1 }).lean());
}

async function resolveCompanyIds(slugs, { strict = false } = {}) {
  if (!slugs.length) return [];
  const rows = await runAsPlatform(() => Company.find({ slug: { $in: slugs } }).select('_id slug').lean());
  if (rows.length !== slugs.length) {
    if (strict) throw new ApiError(400, 'Unknown target company.');
    return [new mongoose.Types.ObjectId()];
  }
  return rows.map(x => x._id);
}

async function attachCompanies(questions, rawRows) {
  const ids = [...new Set(rawRows.flatMap(r => (r.companyAssociations || []).map(a => String(a.companyId))))];
  if (!ids.length) return questions;
  const companies = await runAsPlatform(() => Company.find({ _id: { $in: ids } }).select('name slug logoPath').lean());
  const byId = new Map(companies.map(c => [String(c._id), c]));
  return questions.map((q, i) => ({ ...q,
    companies: (rawRows[i].companyAssociations || []).map(a => byId.get(String(a.companyId))).filter(Boolean)
      .map(c => ({ name: c.name, slug: c.slug, logoPath: c.logoPath || null, association: 'Reported historical association' })),
  }));
}

async function companyMapForMasters(masterIds) {
  const ids = [...new Set(masterIds.filter(Boolean))];
  if (!ids.length) return new Map();
  const masters = await runAsPlatform(() => MasterQuestion.find({ masterQuestionId: { $in: ids },
    kind: 'programming', status: 'published', publicationState: practiceStateFilter(), accessClass: 'public_practice' })
    .select('masterQuestionId companyAssociations').lean());
  const allIds = [...new Set(masters.flatMap(m => (m.companyAssociations || []).map(a => String(a.companyId))))];
  if (!allIds.length) return new Map();
  const companies = await runAsPlatform(() => Company.find({ _id: { $in: allIds } }).select('name slug logoPath').lean());
  const byId = new Map(companies.map(c => [String(c._id), { name: c.name, slug: c.slug, logoPath: c.logoPath || null }]));
  return new Map(masters.map(m => [m.masterQuestionId,
    (m.companyAssociations || []).map(a => byId.get(String(a.companyId))).filter(Boolean)]));
}

module.exports = { parseCompanySlugs, listCompanies, resolveCompanyIds, attachCompanies, companyMapForMasters };
