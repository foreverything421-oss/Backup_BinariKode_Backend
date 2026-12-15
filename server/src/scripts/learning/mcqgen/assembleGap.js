// Turns gapfill.js rows into import specs: role P => public practice, role A => reserved assessment (assessment-only). Pending review.
const fs = require('node:fs'); const path = require('node:path'); const crypto = require('node:crypto');
const taxonomy = require('../../../shared/config/learning/taxonomy.v1.json');
const rows = require('./gapfill');
const SCORE = { Easy: 3, Medium: 6, Hard: 9 };
const items = rows.map(([subId, role, diff, q, correct, wrong, expl]) => {
  const topic = taxonomy.topics.find(t => t.subtopics.some(s => s.id === subId)); const st = topic.subtopics.find(s => s.id === subId);
  const slug = `mcq-gf-${subId.replace(/\./g, '-')}-${role.toLowerCase()}`;
  const opts = [correct, ...wrong].map((text, i) => ({ text, k: crypto.createHash('sha256').update(slug + i).digest('hex') })).sort((a, b) => a.k < b.k ? -1 : 1);
  const options = opts.map((o, i) => ({ id: 'ABCD'[i], text: o.text }));
  const foundation = topic.stage === 'foundation', practice = role === 'P';
  return { masterQuestionId: `mq_${slug}`, kind: 'mcq', title: `MCQ: ${st.title} (${practice ? 'practice' : 'assessment'})`, slug, description: q, difficulty: diff, status: 'draft', sourceType: 'master_generated',
    ...(practice ? {} : { isAssessmentOnly: true }), originReference: `authored:mcqgen/gapfill.js:${slug}`,
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: `repository:server/src/scripts/learning/mcqgen/gapfill.js#${slug}`, reviewStatus: 'pending' },
    learning: { taxonomyVersion: 1, level: topic.level, stage: topic.stage, primaryTopicId: topic.id, secondaryTopicIds: [], subtopicIds: [subId], objectiveIds: [st.objectiveId], patternIds: ['input-output'], prerequisiteIds: [],
      difficultyScore: SCORE[diff], estimatedTimeMinutes: 2,
      usage: practice ? [foundation ? 'foundation-learning' : 'core-learning', 'additional-practice', 'revision'] : foundation ? ['diagnostic-assessment', 'foundation-assessment', 'topic-assessment'] : ['diagnostic-assessment', 'topic-assessment', 'promotion-assessment'],
      pool: practice ? 'public_practice' : 'reserved_assessment', reviewStatus: 'draft' },
    mcq: { prompt: q, options, correctOptionIds: [options.find(o => o.text === correct).id], multipleCorrect: false, explanation: expl } };
});
if (require.main === module) {
  const dir = path.join(__dirname, '../../../../.local/curriculum-audit');
  fs.writeFileSync(path.join(dir, 'mcq-gapfill.json'), JSON.stringify(items), { mode: 0o600 });
  fs.writeFileSync(path.join(dir, 'mcq-gapfill-ids.json'), JSON.stringify(items.map(i => i.masterQuestionId)));
  console.log('items', items.length, 'unique', new Set(items.map(i => i.slug)).size);
}
module.exports = { items };
