// Language-aware MCQ rendering. A question keeps ONE identity; `mcq.variants` hold per-language renderings that share the base
// option ids and correct ids. Only reviewed variants are served. Preference order: student's language -> pseudocode -> base.
const resolveMcqView = (mcq, language) => {
  const base = { prompt: mcq?.prompt || '', options: mcq?.options || [], explanation: mcq?.explanation || '', language: null };
  if (mcq?.baseLanguage && mcq.baseLanguage === language) return base;
  const ok = (mcq?.variants || []).filter(v => v.reviewStatus === 'reviewed');
  const pick = ok.find(v => v.language === language) || ok.find(v => v.language === 'pseudocode');
  if (!pick) return base;
  return { prompt: pick.prompt, options: pick.options, explanation: pick.explanation || base.explanation, language: pick.language };
};
const variantsConsistent = (mcq) => {
  const ids = (mcq.options || []).map(o => o.id).sort().join('|');
  return (mcq.variants || []).every(v => (v.options || []).map(o => o.id).sort().join('|') === ids);
};
module.exports = { resolveMcqView, variantsConsistent };
