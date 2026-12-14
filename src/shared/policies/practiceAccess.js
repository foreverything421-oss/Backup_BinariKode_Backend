/**
 * Publication states that grant ordinary practice access to a global question.
 *
 * `legacy_grandfathered` is a narrow compatibility state for original platform questions that students
 * already practice today. It is NOT validation: it never satisfies curriculum, structured-learning or
 * reserved-assessment gates, which keep requiring `approved` plus execution-validation evidence.
 */
const PRACTICE_PUBLICATION_STATES = Object.freeze(['approved', 'legacy_grandfathered']);
const practiceStateFilter = () => ({ $in: [...PRACTICE_PUBLICATION_STATES] });
const isPracticeState = state => PRACTICE_PUBLICATION_STATES.includes(state);
/**
 * Alias compatibilities. Only SERVABLE ones may replace a legacy copy's content with the global content.
 * IDENTITY ones additionally record that an older/pinned copy is the same canonical problem, so catalogs
 * show it once and solved status/statistics are not double counted; its own content is still served as-is.
 */
const SERVABLE_ALIAS_COMPATIBILITY = Object.freeze(['exact', 'semantically_equivalent']);
const IDENTITY_ALIAS_COMPATIBILITY = Object.freeze([...SERVABLE_ALIAS_COMPATIBILITY, 'divergent', 'assessment_pinned']);
module.exports = { SERVABLE_ALIAS_COMPATIBILITY, IDENTITY_ALIAS_COMPATIBILITY, PRACTICE_PUBLICATION_STATES, practiceStateFilter, isPracticeState };
