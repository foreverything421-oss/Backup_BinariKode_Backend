#!/usr/bin/env node
// Deterministic plan: reserve >= TARGET coding questions per topic for assessments by re-assigning pending internal originals
// (never publicly visible yet) from the practice pool, keeping >= KEEP practice items per topic. Remaining shortfall = new questions needed.
// Output: src/shared/config/learning/reservedCodingPlan.v1.json
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const fs = require('node:fs');
const path = require('node:path');
const { getPreparedItems } = require('./preparedItems');
const taxonomy = require('../../shared/config/learning/taxonomy.v1.json');
const TARGET = 3, KEEP = 2;
const reservedNow = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '../../../.local/curriculum-audit/reserved-ids.json'), 'utf8')));
const internal = getPreparedItems().filter(i => i.kind !== 'mcq' && i.provenance?.source === 'original_binarikode' && i.provenance?.license === 'internal_original' && !/mq_fd-var-boolean-gate|n-queens/.test(i.masterQuestionId));
const rank = d => ({ Medium: 0, Easy: 1, Hard: 2 })[d] ?? 3;
const moves = [], shortfall = {};
for (const t of taxonomy.topics) {
  const items = internal.filter(i => i.learning?.primaryTopicId === t.id);
  const res = items.filter(i => reservedNow.has(i.masterQuestionId));
  const pub = items.filter(i => !reservedNow.has(i.masterQuestionId)).sort((a, b) => rank(a.difficulty) - rank(b.difficulty) || a.masterQuestionId.localeCompare(b.masterQuestionId));
  const can = Math.max(0, Math.min(TARGET - res.length, pub.length - KEEP));
  moves.push(...pub.slice(0, can).map(i => i.masterQuestionId));
  const miss = TARGET - res.length - can; if (miss > 0) shortfall[t.id] = miss;
}
const out = { version: 1, target: TARGET, keepPractice: KEEP, moveToReserved: moves.sort(), shortfall };
fs.writeFileSync(path.join(__dirname, '../../shared/config/learning/reservedCodingPlan.v1.json'), JSON.stringify(out, null, 1) + '\n');
console.log('moves', moves.length, 'shortfall', JSON.stringify(shortfall));
