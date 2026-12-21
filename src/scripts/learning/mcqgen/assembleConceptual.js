// Turns the hand-authored conceptual MCQs into import specs (public practice, pending review). Option order is deterministically shuffled.
const fs = require('node:fs'); const path = require('node:path'); const crypto = require('node:crypto');
const taxonomy = require('../../../shared/config/learning/taxonomy.v1.json');
const rows = require('./conceptual');
const SCORE = { Easy: 3, Medium: 6, Hard: 9 };
const seq = new Map();
const items = rows.map(([topicId, sub, diff, q, correct, wrong, expl]) => {
  const topic = taxonomy.topics.find(t => t.id === topicId); const st = topic.subtopics[0];
  const n = (seq.get(topicId) || 0) + 1; seq.set(topicId, n);
  const slug = `mcq-c-${topicId}-${String(n).padStart(2, '0')}`;
  const opts = [correct, ...wrong].map((text, i) => ({ text, k: crypto.createHash('sha256').update(slug + i).digest('hex') })).sort((a, b) => a.k < b.k ? -1 : 1);
  const options = opts.map((o, i) => ({ id: 'ABCD'[i], text: o.text }));
  const correctId = options.find(o => o.text === correct).id;
  const foundation = topic.stage === 'foundation';
  return { masterQuestionId: `mq_${slug}`, kind: 'mcq', title: `MCQ: ${topicId} / ${sub}`, slug, description: q, difficulty: diff, status: 'draft', sourceType: 'master_generated',
    originReference: `authored:mcqgen/conceptual.js:${slug}`,
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: `repository:server/src/scripts/learning/mcqgen/conceptual.js#${slug}`, reviewStatus: 'pending' },
    learning: { taxonomyVersion: 1, level: topic.level, stage: topic.stage, primaryTopicId: topicId, secondaryTopicIds: [], subtopicIds: [st.id], objectiveIds: [st.objectiveId], patternIds: ['input-output'], prerequisiteIds: [],
      difficultyScore: SCORE[diff], estimatedTimeMinutes: 2, usage: [foundation ? 'foundation-learning' : 'core-learning', 'additional-practice', 'revision'], pool: 'public_practice', reviewStatus: 'draft' },
    mcq: { prompt: q, options, correctOptionIds: [correctId], multipleCorrect: false, explanation: expl } };
});
if (require.main === module) {
  const out = path.join(__dirname, '../../../../.local/curriculum-audit/mcq-conceptual.json');
  fs.writeFileSync(out, JSON.stringify(items), { mode: 0o600 });
  console.log('items', items.length, 'correct-position', ['A', 'B', 'C', 'D'].map(k => k + ':' + items.filter(i => i.mcq.correctOptionIds[0] === k).length).join(' '));
}
module.exports = { items };
