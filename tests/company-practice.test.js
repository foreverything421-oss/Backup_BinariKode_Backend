const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCompanySlugs } = require('../src/student/features/problem-catalog/services/companyCatalog.service');
const { rankCompanyMatches } = require('../src/student/features/learning/services/companyRanking');
const Company = require('../src/models/Company');
const MasterQuestion = require('../src/models/MasterQuestion');
const registry = require('../src/shared/config/companyRegistry.v1.json');
const manifest = require('../src/shared/config/companyAssociations.v1.json');

test('company filters accept bounded unique slugs and reject query operators', () => {
  assert.deepEqual(parseCompanySlugs('amazon,google,amazon'), ['amazon', 'google']);
  for (const value of ['amazon,$ne', 'amazon/'.repeat(100), { $ne: null }]) {
    assert.throws(() => parseCompanySlugs(value));
  }
});

test('registry and associations retain unique, source-backed references', () => {
  assert.equal(new Set(registry.companies.map(c => c.slug)).size, registry.companies.length);
  const names = new Set(registry.companies.flatMap(c => [c.name, ...c.aliases]));
  assert.equal(manifest.associations.length, 166);
  const keys = new Set();
  for (const row of manifest.associations) {
    assert.ok(row.sourceReferences.length >= 1);
    assert.ok(names.has(row.companyName));
    const key = `${row.masterQuestionId}|${row.companyName}`;
    assert.ok(!keys.has(key));
    keys.add(key);
  }
});

test('company preference only reorders already eligible candidates', () => {
  const items = [{ id: 1, companyAssociations: [] }, { id: 2, companyAssociations: [{ companyId: 'a' }] },
    { id: 3, companyAssociations: [] }];
  assert.equal(rankCompanyMatches(items, []), items);
  assert.deepEqual(rankCompanyMatches(items, ['a']).map(x => x.id), [2, 1, 3]);
  assert.deepEqual(items.map(x => x.id), [1, 2, 3]);
});

test('company schema rejects remote logo URLs and duplicate master references', () => {
  const company = new Company({ name: 'Example', slug: 'example', sourceReference: 'local:test', logoPath: 'https://example.com/logo.svg' });
  assert.ok(company.validateSync().errors.logoPath);
  const id = new Company()._id;
  const master = new MasterQuestion({ companyAssociations: [
    { companyId: id, sourceReference: 'source:one' }, { companyId: id, sourceReference: 'source:two' },
  ] });
  assert.ok(master.validateSync().errors.companyAssociations);
});
