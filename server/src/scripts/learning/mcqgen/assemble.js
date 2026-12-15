#!/usr/bin/env node
// Assembles generated MCQ candidates into import specs: per topic, round-robin across families (variety), first RESERVED items
// -> reserved_assessment, next PRACTICE items -> public_practice. Deterministic; output .local/curriculum-audit/mcq-assembled.json.
const fs = require('node:fs');
const path = require('node:path');
const { toSpec, topics } = require('./engine');
const dir = path.join(__dirname, '../../../../.local/curriculum-audit/mcq');
const RESERVED = Number(process.env.MCQ_RESERVED || 15), PRACTICE = Number(process.env.MCQ_PRACTICE || 6);
const byTopic = new Map();
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json')).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (!byTopic.has(d.family.topic)) byTopic.set(d.family.topic, []);
  byTopic.get(d.family.topic).push({ family: d.family, items: d.items });
}
const specs = [], report = [];
for (const [topic, fams] of byTopic) {
  if (!topics.has(topic)) continue;
  const order = []; const max = Math.max(...fams.map(f => f.items.length));
  for (let k = 0; k < max; k++) for (const f of fams) if (f.items[k]) order.push({ f, k });
  const take = order.slice(0, RESERVED + PRACTICE);
  take.forEach(({ f, k }, i) => specs.push(toSpec({ ...f.items[k], family: f.family }, k + 1, i < RESERVED ? 'reserved_assessment' : 'public_practice')));
  report.push(`${topic}: available ${order.length}, reserved ${Math.min(RESERVED, take.length)}, practice ${Math.max(0, take.length - RESERVED)}`);
}
const ids = specs.map(s => s.masterQuestionId); if (new Set(ids).size !== ids.length) throw Error('duplicate ids');
fs.writeFileSync(path.join(dir, '../mcq-assembled.json'), JSON.stringify(specs), { mode: 0o600 });
console.log(report.join('\n')); console.log('topics', byTopic.size, 'specs', specs.length);
