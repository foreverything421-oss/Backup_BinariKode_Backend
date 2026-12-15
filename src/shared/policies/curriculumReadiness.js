const { taxonomy, validateClassification } = require('./learningTaxonomy');
const { evaluatePublicationEligibility, assessmentOnly } = require('./questionPublicationPolicy');

// Pure readiness check for draft blueprints. No missing pool is silently substituted.
function assessCurriculumReadiness(blueprint, questions, validationLookup = null, options = {}) {
  const errors = [];
  if (blueprint.taxonomyVersion !== taxonomy.version || !['draft', 'published'].includes(blueprint.status)) {
    errors.push('Unsupported blueprint version or status');
  }
  const getRecords = (q) => {
    if (!validationLookup) return [];
    const key = q.masterQuestionId || q.master?.masterQuestionId || String(q._id || q.id || '');
    return validationLookup instanceof Map ? (validationLookup.get(key) || []) : (validationLookup[key] || []);
  };

  const moduleIds = new Set();
  const modules = blueprint.modules.map(module => {
    const topic = taxonomy.topics.find(item => item.id === module.topicId);
    if (!topic || topic.level !== blueprint.level || topic.stage !== blueprint.stage || moduleIds.has(module.topicId)) errors.push(`Invalid module: ${module.topicId}`);
    moduleIds.add(module.topicId);
    if (topic && (module.order !== topic.order || module.prerequisites.length !== topic.prerequisites.length ||
        module.prerequisites.some(id => !topic.prerequisites.includes(id)) ||
        module.subtopics.length !== topic.subtopics.length ||
        module.subtopics.some((subtopic, index) => subtopic.subtopicId !== topic.subtopics[index].id ||
          subtopic.objectiveId !== topic.subtopics[index].objectiveId || subtopic.order !== index + 1))) {
      errors.push(`Invalid order, objective or prerequisite: ${module.topicId}`);
    }
    const subtopics = module.subtopics.map(subtopic => {
      const eligible = questions.filter(question => question.status === 'published' && question.learning?.reviewStatus === 'reviewed' &&
        !validateClassification(question.learning, question).length && question.learning.subtopicIds.includes(subtopic.subtopicId));
      const practice = eligible.filter(question => question.learning.pool === 'public_practice' && !assessmentOnly(question) &&
        question.visibility?.scope !== 'private' && question.learning.usage.some(usage => ['core-learning', 'foundation-learning'].includes(usage)));
      const assessment = eligible.filter(question => question.learning.pool === 'reserved_assessment' && assessmentOnly(question) &&
        question.learning.usage.includes(blueprint.stage === 'foundation' ? 'foundation-assessment' : 'topic-assessment'));
      const validatedPractice = practice.filter(q => evaluatePublicationEligibility(q, getRecords(q), { requireJudge0: Boolean(options.requireJudge0), coverageTargets: true }).eligible);
      const validatedAssessment = assessment.filter(q => evaluatePublicationEligibility(q, getRecords(q), { requireJudge0: Boolean(options.requireJudge0), coverageTargets: true }).eligible);
      return {
        subtopicId: subtopic.subtopicId,
        objectiveId: subtopic.objectiveId,
        practiceCount: practice.length,
        assessmentCount: assessment.length,
        validatedPracticeCount: validatedPractice.length,
        validatedAssessmentCount: validatedAssessment.length,
        status: practice.length && assessment.length ? (validatedPractice.length && validatedAssessment.length ? 'validated_coverage' : 'candidate_coverage') : 'coverage_gap',
      };
    });
    return { topicId: module.topicId, subtopics };
  });
  if (moduleIds.size !== taxonomy.topics.filter(topic => topic.level === blueprint.level && topic.stage === blueprint.stage).length) errors.push('Missing curriculum modules');
  const gaps = modules.flatMap(module => module.subtopics.filter(subtopic => subtopic.status === 'coverage_gap').map(subtopic => subtopic.subtopicId));
  const validationGaps = modules.flatMap(module => module.subtopics.filter(subtopic => subtopic.status !== 'validated_coverage').map(subtopic => subtopic.subtopicId));
  return {
    blueprintId: blueprint.id,
    ready: errors.length === 0 && gaps.length === 0 && validationGaps.length === 0 && blueprint.status === 'published',
    status: errors.length ? 'invalid_blueprint' : blueprint.status === 'draft' ? 'draft_blocked' : validationGaps.length ? 'validation_blocked' : 'published_ready',
    errors,
    gaps,
    validationGaps,
    modules,
    reason: 'Metadata coverage alone cannot establish validated assessment or execution readiness.',
  };
}

module.exports = { assessCurriculumReadiness };
