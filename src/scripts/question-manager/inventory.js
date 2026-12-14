#!/usr/bin/env node
// Read-only database access: no model registration, index creation, seeds or migrations.
const fs = require('node:fs/promises');
const path = require('node:path');
const mongoose = require('mongoose');
const { buildInventory } = require('./core/learningInventory');

async function main() {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!['--output', '--input', '--college'].includes(args[i]) || !args[i + 1]) throw new Error('Usage: inventory.js --output PATH [--input JSON | --college OBJECT_ID]');
    options[args[i].slice(2)] = args[i + 1];
  }
  if (!options.output) throw new Error('An explicit restricted output path is required.');
  if (options.college && !mongoose.isValidObjectId(options.college)) throw new Error('Invalid college ID.');
  let questions, mcqs;
  if (options.input) {
    const input = JSON.parse(await fs.readFile(options.input, 'utf8'));
    questions = input.questions; mcqs = input.mcqs || [];
    if (!Array.isArray(questions) || !Array.isArray(mcqs)) throw new Error('Input must contain questions and optional mcqs arrays.');
    if (options.college) { questions = questions.filter(q => String(q.collegeId) === options.college); mcqs = mcqs.filter(q => String(q.collegeId) === options.college); }
  } else {
    require('dotenv').config({ path: path.resolve(__dirname, '../../..', '.env'), quiet: true });
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
    await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME || 'college-coding-platform', autoCreate: false, autoIndex: false, serverSelectionTimeoutMS: 10000 });
    const filter = options.college ? { collegeId: new mongoose.Types.ObjectId(options.college) } : {};
    questions = await mongoose.connection.db.collection('questions').find(filter, { projection: { collegeId: 1, createdBy: 1, master: 1, version: 1, title: 1, slug: 1, tags: 1, description: 1, inputFormat: 1, outputFormat: 1, constraints: 1, examples: 1, testCases: 1, starterCode: 1, referenceSolution: 1, provenance: 1, learning: 1, difficulty: 1, status: 1, isAssessmentOnly: 1, visibility: 1, timeLimitMs: 1, memoryLimitKb: 1, supportedLanguages: 1, comparatorConfig: 1 } }).toArray();
    mcqs = await mongoose.connection.db.collection('assessments').aggregate([
      { $match: filter }, { $unwind: '$sections' }, { $match: { 'sections.type': 'mcq' } }, { $unwind: '$sections.questions' },
      { $project: { _id: 0, collegeId: 1, id: { $concat: [{ $toString: '$_id' }, ':', '$sections.id', ':', '$sections.questions.id'] }, text: '$sections.questions.text' } },
    ]).toArray();
    const [masterQuestions, validationRecords] = await Promise.all([
      mongoose.connection.db.collection('masterquestions').find({}, { projection: { masterQuestionId: 1, kind: 1, title: 1, slug: 1, contentHash: 1, testSuiteHash: 1, status: 1, publicationState: 1, learning: 1, provenance: 1, referenceSolutions: { version: 1 }, version: 1 } }).toArray().catch(() => []),
      mongoose.connection.db.collection('questionvalidationrecords').find({}, { projection: { masterQuestionId: 1, questionId: 1, contentHash: 1, testSuiteHash: 1, language: 1, environment: 1, validationStatus: 1 } }).toArray().catch(() => []),
    ]);
    const report = buildInventory(questions, mcqs, { masterQuestions, validationRecords });
    const output = path.resolve(options.output);
    await fs.mkdir(path.dirname(output), { recursive: true, mode: 0o700 });
    await fs.writeFile(output, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    console.log(JSON.stringify({ output, ...report.summary, requirementCount: report.requirementCount, requestedStatus: report.requestedStatus }));
    return;
  }
  const report = buildInventory(questions, mcqs);
  const output = path.resolve(options.output);
  await fs.mkdir(path.dirname(output), { recursive: true, mode: 0o700 });
  // Exclusive creation prevents accidental overwrite and following an existing symlink.
  await fs.writeFile(output, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log(JSON.stringify({ output, ...report.summary, requirementCount: report.requirementCount, requestedStatus: report.requestedStatus }));
}

if (require.main === module) main().catch(error => {
  // Do not print connection strings, statements, MCQ text, or private test data on failure.
  console.error(JSON.stringify({ error: 'Inventory audit failed', type: error.name, code: error.code || null }));
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());

module.exports = { main };
