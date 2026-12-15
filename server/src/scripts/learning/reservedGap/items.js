// Converts reservedGap defs + built (4-language-agreed) cases into import specs. Output: .local/curriculum-audit/reserved-gap-items.json
const fs = require('node:fs'); const path = require('node:path');
const { defs } = require('./defs');
const taxonomy = require('../../../shared/config/learning/taxonomy.v1.json');
const dir = path.join(__dirname, '../../../../.local/curriculum-audit');
const starter = title => ({
  python: `import sys\n\ndef main():\n    # Solve: ${title}\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
  java: `import java.util.*;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Solve: ${title}\n        sc.close();\n    }\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n    // Solve: ${title}\n    return 0;\n}\n`,
  c: `#include <stdio.h>\nint main(void) {\n    /* Solve: ${title} */\n    return 0;\n}\n`,
});
function build() {
  const out = [];
  for (const d of defs) {
    const f = path.join(dir, 'reserved-gap', d.slug + '.json'); const b = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; if (!b) continue;
    if (!b.ok) throw Error(`${d.slug}: build not ok`);
    const topic = taxonomy.topics.find(t => t.id === d.topic), sub = topic.subtopics.find(s => s.id === d.sub);
    if (!sub) throw Error(`${d.slug}: unknown subtopic ${d.sub}`);
    const foundation = topic.stage === 'foundation', practice = d.pool === 'practice';
    const cases = b.cases.map((c, i) => ({ input: c.input, expectedOutput: c.expectedOutput, disclosure: i < 2 ? 'public_sample' : i < 5 ? 'debugging' : 'protected', isHidden: i >= 2 }));
    out.push({
      masterQuestionId: `mq_${d.slug}`, kind: 'programming', title: d.title, slug: d.slug, description: d.description,
      inputFormat: d.inputFormat, outputFormat: d.outputFormat, constraints: d.constraints, difficulty: d.diff, status: 'draft', isAssessmentOnly: !practice,
      visibility: { scope: 'college', departmentIds: [] }, sourceType: 'master_generated', originReference: `reservedGap/defs.js:${d.slug}`,
      supportedLanguages: ['java', 'cpp', 'c', 'python'],
      provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: `repository:reservedGap/defs.js#${d.slug}`, reviewStatus: 'pending' },
      learning: { taxonomyVersion: 1, level: topic.level, stage: topic.stage, primaryTopicId: d.topic, secondaryTopicIds: [], subtopicIds: [d.sub], objectiveIds: [sub.objectiveId],
        patternIds: d.patterns, prerequisiteIds: [], difficultyScore: d.score, estimatedTimeMinutes: d.minutes,
        usage: practice ? [foundation ? 'foundation-learning' : 'core-learning', 'additional-practice', 'revision'] : foundation ? ['diagnostic-assessment', 'foundation-assessment', 'topic-assessment'] : ['diagnostic-assessment', 'topic-assessment', 'promotion-assessment'],
        pool: practice ? 'public_practice' : 'reserved_assessment', reviewStatus: 'draft' },
      starterCode: starter(d.title),
      referenceSolutions: { python: d.py, java: d.java, cpp: d.cpp, c: d.c, version: '1' },
      extraWrongSolutions: { python: [{ name: 'plausible-but-wrong', code: d.wrong }] },
      testCases: cases,
      examples: cases.slice(0, 2).map((c, i) => ({ input: c.input, output: c.expectedOutput, explanation: d.explanations[i] || d.explanations[0] })),
      hints: ['Re-read the constraints and think about which approach fits the input size.', 'Test your idea on the sample and on a tiny edge case before coding.'],
      explanations: d.explanations, timeLimitMs: 5000, memoryLimitKb: 262144,
    });
  }
  return out;
}
if (require.main === module) { const items = build(); fs.writeFileSync(path.join(dir, 'reserved-gap-items.json'), JSON.stringify(items), { mode: 0o600 }); console.log('items', items.length, items.map(i => i.learning.primaryTopicId).join(',')); }
module.exports = { build };
