const taxonomy = require('../config/learning/taxonomy.v1.json');
const requirements = require('../config/learning/requirements.v1.json');

function validateTaxonomy(value) {
  const errors = [];
  const topics = new Map(value.topics.map(topic => [topic.id, topic]));
  if (topics.size !== value.topics.length) errors.push('Duplicate topic identifiers');
  const ids = new Set();
  const active = new Set();
  const visited = new Set();
  function visit(id) {
    if (active.has(id)) { errors.push(`Cyclic prerequisite: ${id}`); return; }
    if (visited.has(id)) return;
    const topic = topics.get(id);
    if (!topic) { errors.push(`Unknown prerequisite: ${id}`); return; }
    active.add(id);
    for (const prerequisite of topic.prerequisites) {
      visit(prerequisite);
      if (topics.get(prerequisite)?.order >= topic.order) errors.push(`Prerequisite ordering: ${id}`);
    }
    active.delete(id); visited.add(id);
  }
  for (const topic of value.topics) {
    if (!value.officialLevels.includes(topic.level) || !value.stages.includes(topic.stage)) errors.push(`Invalid placement: ${topic.id}`);
    if (topic.stage === 'foundation' && topic.level !== 'beginner') errors.push('Foundation must belong to Beginner');
    for (const subtopic of topic.subtopics) {
      for (const id of [subtopic.id, subtopic.objectiveId]) {
        if (ids.has(id)) errors.push(`Duplicate identifier: ${id}`);
        ids.add(id);
      }
    }
    visit(topic.id);
  }
  if (new Set(value.patterns.map(pattern => pattern.id)).size !== value.patterns.length) errors.push('Duplicate pattern identifiers');
  return errors;
}

const topicById = new Map(taxonomy.topics.map(topic => [topic.id, topic]));
const subtopicById = new Map(taxonomy.topics.flatMap(topic => topic.subtopics.map((subtopic, index) => [subtopic.id, { ...subtopic, topicId: topic.id, index }])));
const patternIds = new Set(taxonomy.patterns.map(pattern => pattern.id));
const fields = ['taxonomyVersion', 'level', 'stage', 'primaryTopicId', 'secondaryTopicIds', 'subtopicIds', 'patternIds', 'prerequisiteIds', 'objectiveIds', 'difficultyScore', 'estimatedTimeMinutes', 'usage', 'pool', 'reviewStatus'];
const listFields = ['secondaryTopicIds', 'subtopicIds', 'patternIds', 'prerequisiteIds', 'objectiveIds', 'usage'];

function validateClassification(data, question = {}) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) return ['Classification must be an object'];
  if (Object.keys(data).some(key => !fields.includes(key))) errors.push('Unknown classification fields');
  if (data.taxonomyVersion !== taxonomy.version) errors.push('Unsupported taxonomy version');
  if (!taxonomy.officialLevels.includes(data.level)) errors.push('Invalid learning level');
  if (!taxonomy.stages.includes(data.stage)) errors.push('Invalid learning stage');
  if (!['draft', 'reviewed'].includes(data.reviewStatus)) errors.push('Invalid classification review status');
  if (!taxonomy.pools.includes(data.pool)) errors.push('Invalid question pool');
  const primary = topicById.get(data.primaryTopicId);
  if (!primary) errors.push('Unknown primary topic');
  else if (primary.level !== data.level || primary.stage !== data.stage) errors.push('Placement must match the primary topic');
  for (const field of listFields) {
    const list = data[field];
    if (!Array.isArray(list) || list.length > 32 || list.some(id => typeof id !== 'string') || new Set(list).size !== list.length) errors.push(`Invalid ${field}`);
  }
  if (errors.some(error => error.startsWith('Invalid ') && listFields.some(field => error === `Invalid ${field}`))) return errors;
  for (const field of ['subtopicIds', 'patternIds', 'objectiveIds', 'usage']) if (!data[field].length) errors.push(`${field} requires at least one entry`);
  const topicIds = [data.primaryTopicId, ...data.secondaryTopicIds];
  if (new Set(topicIds).size !== topicIds.length) errors.push('Primary and secondary topics must be distinct');
  for (const id of data.secondaryTopicIds) {
    const topic = topicById.get(id);
    if (!topic || taxonomy.officialLevels.indexOf(topic.level) > taxonomy.officialLevels.indexOf(data.level)) errors.push('Unknown or higher-level secondary topic');
  }
  const selected = data.subtopicIds.map(id => subtopicById.get(id));
  if (selected.some(subtopic => !subtopic || !topicIds.includes(subtopic.topicId))) errors.push('Subtopics must belong to the selected topics');
  if (primary && !selected.some(subtopic => subtopic?.topicId === primary.id)) errors.push('A primary-topic subtopic is required');
  const objectives = selected.filter(Boolean).map(subtopic => subtopic.objectiveId);
  if (objectives.length !== data.objectiveIds.length || data.objectiveIds.some(id => !objectives.includes(id))) errors.push('Objectives must match the selected subtopics');
  if (data.patternIds.some(id => !patternIds.has(id))) errors.push('Unknown problem-solving pattern');
  if (data.usage.some(id => !taxonomy.usage.includes(id))) errors.push('Unknown permitted usage');
  for (const id of data.prerequisiteIds) {
    const prerequisite = subtopicById.get(id);
    const prerequisiteTopic = topicById.get(prerequisite?.topicId);
    if (!prerequisite || data.subtopicIds.includes(id) || (primary && prerequisiteTopic.order > primary.order) ||
      (prerequisiteTopic?.id === primary?.id && selected.some(subtopic => subtopic?.topicId === primary.id && subtopic.index <= prerequisite.index))) {
      errors.push('Prerequisites must be known earlier concepts');
    }
  }
  if (!Number.isInteger(data.difficultyScore) || data.difficultyScore < 1 || data.difficultyScore > 10) errors.push('Difficulty score must be an integer from 1 to 10');
  else if (data.reviewStatus === 'reviewed' && question.difficulty && taxonomy.difficultyBands.find(band => data.difficultyScore >= band.min && data.difficultyScore <= band.max)?.label !== question.difficulty) errors.push('Difficulty score does not match the public difficulty');
  if (!Number.isInteger(data.estimatedTimeMinutes) || data.estimatedTimeMinutes < 1 || data.estimatedTimeMinutes > 240) errors.push('Estimated time must be 1–240 minutes');
  const assessmentUsage = data.usage.some(usage => usage.endsWith('-assessment'));
  const practiceUsage = data.usage.some(usage => !usage.endsWith('-assessment'));
  if (data.pool !== 'public_practice' && (practiceUsage || !assessmentUsage)) errors.push('Reserved/private pools permit assessment usage only');
  if (data.pool === 'public_practice' && assessmentUsage) errors.push('Public practice must not be reserved for assessment');
  return [...new Set(errors)];
}

const taxonomyErrors = validateTaxonomy(taxonomy);
if (taxonomyErrors.length) throw new Error(taxonomyErrors.join('; '));
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
}
freeze(taxonomy); freeze(requirements);

module.exports = { taxonomy, requirements, topicById, subtopicById, validateTaxonomy, validateClassification };
