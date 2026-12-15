// Deterministic, execution-verified MCQ generator.
// A family produces candidate programs: `prog` (the subject) and `wrong[]` (plausible mutations). Every option text is the
// ACTUAL output of an executed program, so the key and every distractor are verified by running code, never typed by hand.
//   kind 'output'     -> options = outputs of prog and its mutations (same language)
//   kind 'error'      -> key = the error class the program actually raises (or the line it prints)
//   kind 'complexity' -> key = growth class measured from operation counts at n and 2n
process.env.DISABLE_BULLMQ = 'true';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const crypto = require('node:crypto');
const { runCodeDirect } = require('../../../shared/services/judgeService');
const { rng, seedOf, R } = require('../testgen/framework');
const taxonomy = require('../../../shared/config/learning/taxonomy.v1.json');

const topics = new Map(taxonomy.topics.map(t => [t.id, t]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SCORE = { Easy: 3, Medium: 6, Hard: 9 };
const FENCE = { python: 'python', java: 'java', cpp: 'cpp', c: 'c' };
const LANGNAME = { python: 'Python 3', java: 'Java 21', cpp: 'C++17', c: 'C11' };
const norm = s => String(s ?? '').replace(/\r/g, '').trim();
const CLASSES = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(n^3)'];
const ERRORS = ['IndexError', 'KeyError', 'TypeError', 'ValueError', 'ZeroDivisionError', 'NameError', 'RecursionError', 'AttributeError'];

async function exec(code, lang, stdin = '') {
  const r = await runCodeDirect(code, lang, [stdin], 5000, 262144);
  return r[0] || { status: 'not_run' };
}
function growthClass(c1, c2) {
  const q = c2 / Math.max(c1, 1);
  if (q < 1.05) return 'O(1)'; if (q < 1.3) return 'O(log n)'; if (q < 2.05) return 'O(n)'; if (q < 2.6) return 'O(n log n)'; if (q < 5) return 'O(n^2)'; return 'O(n^3)';
}
const stemWith = (lead, code, lang, stdin) => `${lead}\n\n\`\`\`${FENCE[lang]}\n${code.trim()}\n\`\`\`${stdin ? `\n\nInput:\n\`\`\`\n${stdin.trim()}\n\`\`\`` : ''}`;

// Build one MCQ (or null if it cannot be made unambiguous). `proof` records what was executed.
async function build(family, seed) {
  const r = R(rng(seed)), g = family.gen(r), lang = g.lang || family.lang || 'python', stdin = g.stdin || '';
  let correct, options, proof = { language: lang, executions: 0 }, lead = g.lead;
  if (family.kind === 'complexity') {
    const [a, b] = [await exec(g.progN(256), lang), await exec(g.progN(512), lang)];
    if (a.status !== 'accepted' || b.status !== 'accepted') return null;
    correct = growthClass(Number(norm(a.stdout)), Number(norm(b.stdout)));
    if (correct !== g.expectClass) return null; // measured class must agree with the family's declared class
    const pool = CLASSES.filter(c => c !== correct), picks = r.shuffle(pool).slice(0, 3);
    options = [correct, ...picks]; proof = { ...proof, executions: 2, measured: [norm(a.stdout), norm(b.stdout)], growth: correct };
    lead = lead || 'What is the time complexity of the following code in terms of n (n is large; count the loop body executions)?';
  } else if (family.kind === 'error') {
    const res = await exec(g.prog, lang, stdin); proof.executions = 1;
    const text = res.stderr || res.compile_output || '';
    const m = text.match(/(\w+Error)\b/);
    if (res.status === 'accepted') correct = `No error; it prints ${norm(res.stdout)}`;
    else if (m) correct = m[1]; else return null;
    const others = r.shuffle(ERRORS.filter(e => e !== correct)).slice(0, 3);
    options = res.status === 'accepted' ? [correct, ...g.altOutputs.slice(0, 3).map(o => `No error; it prints ${o}`)] : [correct, ...others];
    if (res.status === 'accepted' && g.altOutputs.length < 3) return null;
    proof = { ...proof, status: res.status, observed: correct };
    lead = lead || 'What happens when the following program runs?';
  } else {
    const run = await exec(g.prog, lang, stdin); proof.executions = 1;
    if (run.status !== 'accepted' || !norm(run.stdout)) return null;
    correct = norm(run.stdout); const wrongs = new Set();
    for (const w of g.wrong) { const x = await exec(w, lang, stdin); proof.executions++; if (x.status === 'accepted' && norm(x.stdout) && norm(x.stdout) !== correct) wrongs.add(norm(x.stdout)); }
    if (g.cross) { for (const l2 of g.cross) { const y = await exec(l2.prog, l2.lang, stdin); proof.executions++; if (norm(y.stdout) !== correct) return null; } proof.agreedLanguages = [lang, ...g.cross.map(c => c.lang)]; }
    if (wrongs.size < 3) return null;
    options = [correct, ...r.shuffle([...wrongs]).slice(0, 3)];
    lead = lead || 'What is the output of the following program?';
  }
  if (new Set(options).size !== 4 || options.some(o => !o || o.length > 80)) return null;
  const order = r.shuffle(options), ids = ['A', 'B', 'C', 'D'], key = ids[order.indexOf(correct)];
  const code = g.prog || g.progN(64);
  return { family, seed, lang, prompt: stemWith(lead + (family.kind === 'output' || family.kind === 'error' ? ` (${LANGNAME[lang]})` : ''), code, lang, stdin),
    options: order.map((t, i) => ({ id: ids[i], text: t })), key, explanation: g.why ? g.why(correct) : `Counting loop-body executions at n = 256 and n = 512 gives ${proof.measured ? proof.measured.join(' and ') : ''}; the count grows like ${correct}.`, proof };
}

function toSpec(m, index, pool) {
  const f = m.family, t = topics.get(f.topic), foundation = t.stage === 'foundation';
  const sub = t.subtopics.find(s => slug(s.title) === slug(f.sub));
  if (!sub) throw Error(`${f.id}: unknown subtopic ${f.sub} in ${f.topic}`);
  const sl = `mcq-g-${f.topic}-${f.id}-${String(index).padStart(2, '0')}`;
  const usage = pool === 'reserved_assessment'
    ? [...(foundation ? ['foundation-assessment'] : []), 'diagnostic-assessment', 'topic-assessment', 'promotion-assessment']
    : [foundation ? 'foundation-learning' : 'core-learning', 'additional-practice', 'revision'];
  return {
    masterQuestionId: `mq_${sl}`, kind: 'mcq', title: `MCQ: ${f.topic} / ${sub.title} #${index}`, slug: sl, description: m.prompt, difficulty: f.diff,
    status: 'draft', sourceType: 'master_generated', originReference: `generated:mcqgen/v1:${f.id}:seed${m.seed}`,
    provenance: { source: 'original_binarikode', license: 'internal_original', evidenceReference: `repository:server/src/scripts/learning/mcqgen#${f.id}`, reviewStatus: 'pending' },
    learning: { taxonomyVersion: 1, level: t.level, stage: t.stage, primaryTopicId: f.topic, secondaryTopicIds: [], subtopicIds: [sub.id], objectiveIds: [sub.objectiveId],
      patternIds: f.patterns || [taxonomy.patterns[0].id], prerequisiteIds: [], difficultyScore: SCORE[f.diff], estimatedTimeMinutes: f.diff === 'Easy' ? 2 : f.diff === 'Medium' ? 3 : 4,
      usage, pool, reviewStatus: 'draft' },
    mcq: { prompt: m.prompt, options: m.options, correctOptionIds: [m.key], multipleCorrect: false, explanation: m.explanation },
  };
}
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);
module.exports = { build, toSpec, seedOf, R, rng, hash, CLASSES, topics, slug };
