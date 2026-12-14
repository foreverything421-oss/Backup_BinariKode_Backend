const { taxonomy } = require('../../policies/learningTaxonomy');

const definitions = [
  { id: 'foundation-v1', level: 'beginner', stage: 'foundation', name: 'Foundation', masteryThreshold: 75 },
  { id: 'beginner-v1', level: 'beginner', stage: 'core_learning', name: 'Beginner DSA', masteryThreshold: 75 },
  { id: 'intermediate-v1', level: 'intermediate', stage: 'core_learning', name: 'Intermediate DSA', masteryThreshold: 75 },
  { id: 'advanced-v1', level: 'advanced', stage: 'core_learning', name: 'Advanced DSA', masteryThreshold: 75 },
];

const blueprints = Object.freeze(definitions.map(definition => Object.freeze({
  ...definition, version: 1, taxonomyVersion: taxonomy.version, status: 'draft',
  modules: Object.freeze(taxonomy.topics.filter(topic => topic.level === definition.level && topic.stage === definition.stage)
    .map(topic => Object.freeze({ topicId: topic.id, order: topic.order,
      prerequisites: Object.freeze([...topic.prerequisites]),
      learningObjectives: Object.freeze(topic.subtopics.map(subtopic => subtopic.objectiveId)),
      subtopics: Object.freeze(topic.subtopics.map((subtopic, index) => Object.freeze({
        subtopicId: subtopic.id, order: index + 1, objectiveId: subtopic.objectiveId,
      }))),
    }))),
})));

module.exports = { blueprints };
