function rankCompanyMatches(items, targetCompanyIds, associations = item => item.companyAssociations) {
  const wanted = new Set((targetCompanyIds || []).map(String));
  if (!wanted.size) return items;
  const matched = item => (associations(item) || []).some(a => wanted.has(String(a.companyId))) ? 1 : 0;
  return [...items].sort((a, b) => matched(b) - matched(a));
}

module.exports = { rankCompanyMatches };
