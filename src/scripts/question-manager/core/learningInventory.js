const { createHash } = require('node:crypto');
const { taxonomy, requirements, validateClassification } = require('../../../shared/policies/learningTaxonomy');
const { auditQuestion } = require('./questionAudit');
const { disclosureOf } = require('../../../shared/policies/testCasePolicy');
const { computeContentHash, computeTestSuiteHash } = require('../../../shared/policies/masterQuestionIdentity');

const normalizeTitle = text => String(text || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const terms = text => new Set(normalizeTitle(text).split(' ').filter(word => word.length > 2 && !['the', 'and', 'with', 'from', 'given', 'find', 'implement', 'using'].includes(word)));
const similarity = (a, b) => {
  if (!a.size || !b.size) return 0;
  const shared = [...a].filter(word => b.has(word)).length;
  return shared / (a.size + b.size - shared);
};
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const increment = (object, key) => { object[key] = (object[key] || 0) + 1; };
const tagTopics = {
  array: 'arrays', string: 'strings', math: 'mathematics', 'hash table': 'hashing', hashing: 'hashing',
  sorting: 'sorting', 'two pointers': 'two-pointers', recursion: 'recursion', 'binary search': 'searching',
  'sliding window': 'sliding-window', 'prefix sum': 'prefix-sums', 'linked list': 'linked-lists',
  stack: 'stack-queue', queue: 'stack-queue', 'monotonic stack': 'stack-queue', tree: 'trees-bst', 'binary tree': 'trees-bst',
  'binary search tree': 'trees-bst', 'heap (priority queue)': 'heaps', heap: 'heaps', backtracking: 'backtracking',
  greedy: 'greedy', graph: 'graphs', 'dynamic programming': 'dynamic-programming', 'union find': 'dsu',
  'bit manipulation': 'bit-manipulation', 'segment tree': 'range-structures', 'binary indexed tree': 'range-structures',
  trie: 'advanced-trees-tries', 'shortest path': 'advanced-graphs', 'topological sort': 'advanced-graphs',
};

function buildInventory(questions, mcqs = [], options = {}) {
  const masterQuestions = Array.isArray(options.masterQuestions) ? options.masterQuestions : [];
  const validationRecords = Array.isArray(options.validationRecords) ? options.validationRecords : [];
  const masterById = new Map(masterQuestions.map(mq => [mq.masterQuestionId, mq]));

  const summary = {
    questionRecords: questions.length,
    institutionRecords: questions.length,
    masterQuestionCount: masterQuestions.length,
    masterProgrammingCount: masterQuestions.filter(mq => mq.kind !== 'mcq').length,
    masterMcqCount: masterQuestions.filter(mq => mq.kind === 'mcq').length,
    inferredUniqueMasterCandidates: 0,
    duplicateMasterCandidates: 0,
    teacherCreatedQuestions: 0,
    institutionCustomizedQuestions: 0,
    institutionCopiesMissingMasterMapping: 0,
    publishedQuestions: 0,
    archivedQuestions: 0,
    mcqItems: mcqs.length,
    tenants: {},
    status: {},
    difficulty: {},
    issues: {},
    missingClassification: 0,
    reviewedClassification: 0,
    draftClassification: 0,
    invalidClassification: 0,
    missingSourceOrLicenseRecord: 0,
    locallyValidatedMasterQuestions: 0,
    judge0ValidatedMasterQuestions: 0,
    executionValidation: 'not_performed',
    semanticValidation: 'review_required',
  };
  const groups = new Map();
  const titleTopics = new Map();
  for (const requirement of requirements.requirements.filter(item => item.kind === 'programming')) {
    for (const title of [requirement.title, ...requirement.aliases]) {
      const key = normalizeTitle(title);
      if (!titleTopics.has(key)) titleTopics.set(key, new Set());
      titleTopics.get(key).add(requirement.topicId);
    }
  }
  const duplicateIndexes = { title: new Map(), contract: new Map(), crossTenantContract: new Map(), masterTitle: new Map(), masterContract: new Map() };
  const inferredMasterKeys = new Set();
  const rows = questions.map(question => {
    const id = String(question._id || question.id);
    const tenantId = String(question.collegeId || 'missing');
    const isTeacherCreated = Boolean(question.createdBy) || question.master?.institutionOverrideStatus === 'teacher_private';
    const isCustomized = question.master?.institutionOverrideStatus === 'locally_modified';
    const missingMasterMapping = !isTeacherCreated && !question.master?.masterQuestionId;
    if (isTeacherCreated) summary.teacherCreatedQuestions++;
    if (isCustomized) summary.institutionCustomizedQuestions++;
    if (missingMasterMapping) summary.institutionCopiesMissingMasterMapping++;
    if (question.status === 'published') summary.publishedQuestions++;
    if (question.status === 'archived') summary.archivedQuestions++;

    const issues = auditQuestion(question).issues;
    if (!question.constraints?.length) issues.push('missing_constraints');
    if (!question.examples?.length) issues.push('missing_examples');
    const missingStarters = ['java', 'cpp', 'c', 'python'].filter(language => !question.starterCode?.[language]?.trim());
    if (missingStarters.length) issues.push('missing_starter_code');
    if (!question.referenceSolution && !masterById.get(question.master?.masterQuestionId)?.referenceSolutions) issues.push('no_stored_reference_solution');
    // Imported source or a license label is not proof of permission or execution correctness.
    const sourceReviewed = Boolean(question.provenance?.source && question.provenance?.source !== 'unknown' &&
      question.provenance?.license && question.provenance?.license.toLowerCase() !== 'unknown' &&
      question.provenance?.evidenceReference && question.provenance?.reviewStatus === 'reviewed' &&
      question.provenance?.reviewedBy && question.provenance?.reviewedAt);
    if (!sourceReviewed) summary.missingSourceOrLicenseRecord++;
    const classificationErrors = question.learning ? validateClassification(question.learning, question) : [];
    if (!question.learning) summary.missingClassification++;
    else if (classificationErrors.length) summary.invalidClassification++;
    else if (question.learning.reviewStatus === 'reviewed') summary.reviewedClassification++;
    else summary.draftClassification++;
    for (const issue of new Set(issues)) increment(summary.issues, issue);
    increment(summary.status, question.status || 'missing'); increment(summary.difficulty, question.difficulty || 'missing'); increment(summary.tenants, tenantId);
    const normalized = normalizeTitle(question.title);
    const topicCandidates = [...new Set([...(titleTopics.get(normalized) || []), ...(question.tags || []).map(tag => tagTopics[String(tag).toLowerCase()]).filter(Boolean)])];
    // Exact contract hashes are duplicate candidates, not proof of behavioral equivalence.
    const contract = question.description?.trim() ? digest([question.description.replace(/\s+/g, ' ').trim(), question.inputFormat, question.outputFormat, question.constraints]) : null;
    if (!isTeacherCreated) {
      inferredMasterKeys.add(question.master?.masterQuestionId || contract || normalized || id);
    }
    for (const [kind, key] of [['title', `${tenantId}:${normalized}`], ['contract', contract && `${tenantId}:${contract}`], ['crossTenantContract', contract]]) {
      if (!key || (kind === 'title' && !normalized)) continue;
      const index = duplicateIndexes[kind]; if (!index.has(key)) index.set(key, []); index.get(key).push({ id, tenantId });
    }
    const masterId = question.master?.masterQuestionId || null;
    const contentHash = question.master?.contentHash || computeContentHash(question);
    const testSuiteHash = question.master?.testSuiteHash || computeTestSuiteHash(question);
    const matchingValidations = validationRecords.filter(r =>
      ((masterId && r.masterQuestionId === masterId) || String(r.questionId || '') === id) &&
      r.contentHash === contentHash && r.testSuiteHash === testSuiteHash &&
      !['expired', 'rejected', 'quarantined'].includes(r.validationStatus)
    );
    const executionValidation = matchingValidations.some(r => ['judge0_execution_validated', 'approved_for_publication'].includes(r.validationStatus))
      ? 'judge0_validated'
      : matchingValidations.some(r => r.validationStatus === 'locally_execution_validated')
        ? 'locally_validated'
        : 'not_performed';

    const row = { id, tenantId, masterQuestionId: masterId, masterOverrideStatus: isTeacherCreated ? 'teacher_private' : (question.master?.institutionOverrideStatus || 'unmapped'),
      title: question.title, slug: question.slug || null, status: question.status, difficulty: question.difficulty,
      classificationStatus: !question.learning ? 'missing' : classificationErrors.length ? 'invalid' : question.learning.reviewStatus,
      classification: question.learning || null, classificationErrors, qualityFlags: [...new Set(issues)], missingStarters,
      classificationSuggestion: { topicIds: topicCandidates, status: 'review_required', reason: 'Title/alias and legacy-tag evidence only; primary topic, subtopics, patterns and prerequisites require content review.' },
      caseCounts: { public_sample: 0, debugging: 0, protected: 0 },
      sourceReview: sourceReviewed ? 'reviewed' : 'required',
      executionValidation, semanticReview: 'required' };
    for (const testCase of question.testCases || []) increment(row.caseCounts, disclosureOf(testCase));
    if (!groups.has(tenantId)) groups.set(tenantId, []);
    groups.get(tenantId).push({ question, row, normalized, titleTerms: terms(question.title), descriptionTerms: terms((question.description || '').slice(0, 12000)) });
    return row;
  });

  // Track master-level duplicates and validation aggregates separately
  const masterItems = masterQuestions.length ? masterQuestions : [];
  for (const mq of masterItems) {
    const mqId = mq.masterQuestionId;
    const normTitle = normalizeTitle(mq.title);
    const mContract = mq.contentHash || computeContentHash(mq);
    if (normTitle) {
      if (!duplicateIndexes.masterTitle.has(normTitle)) duplicateIndexes.masterTitle.set(normTitle, []);
      duplicateIndexes.masterTitle.get(normTitle).push({ masterQuestionId: mqId, title: mq.title });
    }
    if (mContract) {
      if (!duplicateIndexes.masterContract.has(mContract)) duplicateIndexes.masterContract.set(mContract, []);
      duplicateIndexes.masterContract.get(mContract).push({ masterQuestionId: mqId, title: mq.title });
    }
    const mqRecords = validationRecords.filter(r =>
      r.masterQuestionId === mqId &&
      r.contentHash === (mq.contentHash || computeContentHash(mq)) &&
      r.testSuiteHash === (mq.testSuiteHash || computeTestSuiteHash(mq))
    );
    if (mqRecords.some(r => ['judge0_execution_validated', 'approved_for_publication'].includes(r.validationStatus))) {
      summary.judge0ValidatedMasterQuestions++;
    } else if (mqRecords.some(r => r.validationStatus === 'locally_execution_validated')) {
      summary.locallyValidatedMasterQuestions++;
    }
  }
  summary.inferredUniqueMasterCandidates = inferredMasterKeys.size;
  if (!masterQuestions.length) {
    summary.masterQuestionCount = inferredMasterKeys.size;
    summary.masterProgrammingCount = inferredMasterKeys.size;
  }
  const masterDupContractCount = [...duplicateIndexes.masterContract.values()].filter(g => g.length > 1).length;
  const masterDupTitleCount = [...duplicateIndexes.masterTitle.values()].filter(g => g.length > 1).length;
  summary.duplicateMasterCandidates = masterQuestions.length
    ? Math.max(masterDupContractCount, masterDupTitleCount)
    : [...duplicateIndexes.title.values()].filter(g => g.length > 1).length;
  if (summary.judge0ValidatedMasterQuestions > 0) summary.executionValidation = 'partial_judge0';
  else if (summary.locallyValidatedMasterQuestions > 0) summary.executionValidation = 'partial_local_sandbox';
  // Full taxonomy rows (including zero-count objectives) prevent silent omission of coverage gaps.
  const coverage = [];
  const requested = [];
  for (const mcq of mcqs) if (!groups.has(String(mcq.collegeId))) groups.set(String(mcq.collegeId), []);
  for (const [tenantId, items] of groups) {
    for (const topic of taxonomy.topics) for (const subtopic of topic.subtopics) {
      const matching = items.filter(({ row }) => row.classificationStatus === 'reviewed' && row.status === 'published' && row.classification.subtopicIds.includes(subtopic.id));
      const counts = { Easy: 0, Medium: 0, Hard: 0, revision: 0, adaptive: 0, remedial: 0, reservedAssessment: 0 };
      for (const { row, question } of matching) {
        const learning = row.classification;
        if (learning.pool === 'public_practice' && !question.isAssessmentOnly && question.visibility?.scope !== 'private') {
          increment(counts, row.difficulty);
          if (learning.usage.includes('revision')) counts.revision++;
          if (learning.usage.includes('adaptive-practice')) counts.adaptive++;
          if (learning.usage.includes('remedial-practice')) counts.remedial++;
        }
        if (learning.pool === 'reserved_assessment') counts.reservedAssessment++;
      }
      coverage.push({ tenantId, level: topic.level, stage: topic.stage, topicId: topic.id, subtopicId: subtopic.id, objectiveId: subtopic.objectiveId,
        reviewedMetadataCounts: counts, status: !matching.length ? 'no_reviewed_coverage' : 'execution_validation_required' });
    }
    for (const requirement of requirements.requirements) {
      const titles = [requirement.title, ...requirement.aliases].map(normalizeTitle);
      const target = terms(requirement.title);
      const pool = requirement.kind === 'mcq'
        ? mcqs.filter(item => String(item.collegeId) === tenantId).map(item => ({ id: String(item.id), title: '', normalized: normalizeTitle(item.text), titleTerms: terms(item.text), descriptionTerms: new Set() }))
        : items.map(item => ({ id: item.row.id, title: item.row.title, normalized: item.normalized, titleTerms: item.titleTerms, descriptionTerms: item.descriptionTerms }));
      const exact = pool.filter(item => item.normalized === titles[0]);
      const aliases = pool.filter(item => titles.slice(1).includes(item.normalized));
      const candidates = exact.length ? exact : aliases.length ? aliases : pool.map(item => ({ ...item, score: Math.max(similarity(target, item.titleTerms), similarity(target, item.descriptionTerms)) }))
        .filter(item => item.score >= 0.5).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, 5);
      requested.push({ tenantId, requirementId: requirement.id, topicId: requirement.topicId, kind: requirement.kind,
        status: exact.length ? 'title_match_needs_validation' : aliases.length ? 'alias_match_needs_review' : candidates.length ? 'possible_equivalent_needs_review' : 'no_candidate_found',
        candidates: candidates.map(item => ({ id: item.id, ...(requirement.kind === 'programming' ? { title: item.title } : {}) })),
        decision: 'not_validated', reason: 'Review statement, constraints, intended approach, evaluation, licensing and language compatibility before reuse or generation.' });
    }
  }
  const duplicates = Object.fromEntries(Object.entries(duplicateIndexes).map(([kind, index]) => [kind, [...index.values()]
    .filter(group => group.length > 1 && (kind !== 'crossTenantContract' || new Set(group.map(row => row.tenantId)).size > 1))]));
  const requestedStatus = {}; requested.forEach(item => increment(requestedStatus, item.status));
  return { reportVersion: 1, taxonomyVersion: taxonomy.version, requirementCount: requirements.requirements.length, summary,
    requestedStatus, questions: rows, coverage, requiredQuestions: requested, duplicateCandidates: duplicates,
    limitations: ['Title and similarity matches are candidates, never semantic validation.', 'No code was executed and no database records were changed.',
      'Coverage counts describe reviewed metadata only, not reliable assessment readiness.', 'No-candidate results require manual semantic review before generation.',
      'Question-level reports are restricted administrative artifacts and must not be published.'] };
}

module.exports = { buildInventory, normalizeTitle };
