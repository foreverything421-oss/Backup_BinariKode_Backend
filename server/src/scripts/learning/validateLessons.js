#!/usr/bin/env node
// Executes every lesson example in Python, Java and C++ and requires identical, expected output. Offline; no database.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const lessons = require('../../shared/config/learning/lessons');
const taxonomy = require('../../shared/config/learning/taxonomy.v1.json');

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'lessons-'));
const sh = (cmd, args, input = '') => spawnSync(cmd, args, { cwd: work, input, encoding: 'utf8', timeout: 30000 });
const norm = s => String(s).replace(/\r/g, '').trim();
const failures = [];
const topicIds = new Set(taxonomy.topics.map(t => t.id));
const seen = new Set();
for (const l of lessons) {
  if (!topicIds.has(l.topicId)) failures.push(`${l.topicId}: unknown topic`);
  if (seen.has(l.topicId)) failures.push(`${l.topicId}: duplicate`);
  seen.add(l.topicId);
  if (!l.sections?.length || !l.mistakes?.length) failures.push(`${l.topicId}: missing sections/mistakes`);
  const ex = l.example, dir = path.join(work, l.topicId);
  fs.mkdirSync(dir);
  const run = {};
  fs.writeFileSync(path.join(dir, 'main.py'), ex.py);
  run.python = sh('python3', [path.join(dir, 'main.py')], ex.stdin || '');
  fs.writeFileSync(path.join(dir, 'Main.java'), ex.java);
  const jc = sh('javac', ['--release', '21', path.join(dir, 'Main.java')]);
  run.java = jc.status === 0 ? sh('java', ['-cp', dir, 'Main'], ex.stdin || '') : jc;
  fs.writeFileSync(path.join(dir, 'main.cpp'), ex.cpp);
  const cc = sh('g++', ['-std=c++17', '-O2', path.join(dir, 'main.cpp'), '-o', path.join(dir, 'a.out')]);
  run.cpp = cc.status === 0 ? sh(path.join(dir, 'a.out'), [], ex.stdin || '') : cc;
  for (const [lang, r] of Object.entries(run)) {
    if (r.status !== 0 || norm(r.stdout) !== norm(ex.expect)) failures.push(`${l.topicId} [${lang}]: expected ${JSON.stringify(norm(ex.expect))} got ${JSON.stringify(norm(r.stdout || r.stderr).slice(0, 160))}`);
  }
}
for (const id of topicIds) if (!seen.has(id)) failures.push(`${id}: no lesson`);
console.log(JSON.stringify({ lessons: lessons.length, topics: topicIds.size, executions: lessons.length * 3, failures: failures.length }));
failures.forEach(f => console.log(' -', f));
process.exit(failures.length ? 1 : 0);
