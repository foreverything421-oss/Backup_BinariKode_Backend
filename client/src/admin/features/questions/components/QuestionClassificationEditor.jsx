import { useEffect, useState } from 'react';
import api from '@/shared/services/api';

export default function QuestionClassificationEditor({ questionId }) {
  const [taxonomy, setTaxonomy] = useState(null);
  const [question, setQuestion] = useState(null);
  const [draft, setDraft] = useState(null);
  const [sourceDraft, setSourceDraft] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get('/platform/questions/taxonomy'), api.get(`/platform/questions/${questionId}`)])
      .then(([taxonomyResponse, questionResponse]) => {
        if (cancelled) return;
        const rules = taxonomyResponse.data.data;
        const current = questionResponse.data.data;
        setTaxonomy(rules); setQuestion(current);
        setSourceDraft(current.provenance || { source: 'unknown', license: 'unknown', evidenceReference: '', reviewStatus: 'pending' });
        setDraft(current.learning || { taxonomyVersion: rules.version, level: 'beginner', stage: 'foundation', primaryTopicId: '', secondaryTopicIds: [], subtopicIds: [], patternIds: [], prerequisiteIds: [], objectiveIds: [], difficultyScore: current.difficulty === 'Hard' ? 9 : current.difficulty === 'Medium' ? 5 : 3, estimatedTimeMinutes: 15, usage: current.isAssessmentOnly || current.visibility?.scope === 'private' ? ['teacher-assessment'] : ['core-learning'], pool: current.visibility?.scope === 'private' ? 'private_teacher' : current.isAssessmentOnly ? 'reserved_assessment' : 'public_practice', reviewStatus: 'draft' });
      }).catch(() => { if (!cancelled) setError('Could not load learning classification.'); });
    return () => { cancelled = true; };
  }, [questionId, reload]);
  const patch = changes => { setDraft(previous => ({ ...previous, ...changes })); setNotice(''); };
  const selected = event => Array.from(event.target.selectedOptions, option => option.value);
  const topic = taxonomy?.topics.find(item => item.id === draft?.primaryTopicId);
  const topics = taxonomy?.topics.filter(item => [draft?.primaryTopicId, ...(draft?.secondaryTopicIds || [])].includes(item.id)) || [];
  const subtopics = topics.flatMap(item => item.subtopics);

  async function save() {
    setSaving(true); setError(''); setNotice('');
    try {
      const { data } = await api.patch(`/platform/questions/${questionId}/classification`, { learning: draft, expectedVersion: question.version || 1 });
      setQuestion(previous => ({ ...previous, version: data.data.version, learning: data.data.learning }));
      setDraft(data.data.learning);
      setNotice('Classification saved. This does not verify the reference solution, test cases or licensing.');
    } catch (failure) {
      const messages = failure.response?.data?.errors?.map(item => item.message).join(' ');
      setError(messages || failure.response?.data?.message || 'Classification could not be saved.');
    } finally { setSaving(false); }
  }

  async function saveSource() {
    setSaving(true); setError(''); setNotice('');
    try {
      const { source, license, evidenceReference, reviewStatus } = sourceDraft;
      const { data } = await api.patch(`/platform/questions/${questionId}/provenance`, { provenance: { source, license, evidenceReference, reviewStatus }, expectedVersion: question.version || 1 });
      setQuestion(previous => ({ ...previous, version: data.data.version, provenance: data.data.provenance }));
      setSourceDraft(data.data.provenance);
      setNotice('Source review saved. The question still needs execution and content validation.');
    } catch (failure) {
      setError(failure.response?.data?.message || 'Source review could not be saved. Reload if the question changed.');
    } finally { setSaving(false); }
  }

  return <section className="card space-y-4" aria-label="Learning classification">
    <h2 className="text-lg font-bold">Learning classification</h2>
    <p className="text-sm text-stone-500">Platform administrator metadata. Save question content first, then reload this panel before classifying. Classification review is separate from execution validation.</p>
    {error && <p role="alert" className="text-red-600">{error}</p>}
    <button type="button" className="btn-secondary" disabled={saving} onClick={() => { setTaxonomy(null); setQuestion(null); setDraft(null); setSourceDraft(null); setError(''); setNotice(''); setReload(value => value + 1); }}>Reload reviews</button>
    {!draft || !taxonomy ? <p role="status">{error ? 'Use reload to retry.' : 'Loading classification…'}</p> : <>
      <div className="grid gap-4 md:grid-cols-2">
        <label>Primary topic<select className="input w-full" value={draft.primaryTopicId} onChange={event => {
          const chosen = taxonomy.topics.find(item => item.id === event.target.value);
          patch({ primaryTopicId: chosen?.id || '', level: chosen?.level || 'beginner', stage: chosen?.stage || 'foundation', secondaryTopicIds: [], subtopicIds: [], objectiveIds: [], prerequisiteIds: [], reviewStatus: 'draft' });
        }}><option value="">Select a topic</option>{taxonomy.topics.map(item => <option key={item.id} value={item.id}>{item.stage === 'foundation' ? 'Foundation (Beginner)' : item.level} — {item.title}</option>)}</select></label>
        <label>Question pool<select className="input w-full" value={draft.pool} onChange={event => patch({ pool: event.target.value, usage: event.target.value === 'public_practice' ? ['core-learning'] : ['teacher-assessment'], reviewStatus: 'draft' })}>
          {taxonomy.pools.map(pool => <option key={pool} value={pool}>{pool.replaceAll('_', ' ')}</option>)}
        </select></label>
        <label>Secondary topics<select multiple className="input w-full" value={draft.secondaryTopicIds} onChange={event => patch({ secondaryTopicIds: selected(event), subtopicIds: [], objectiveIds: [], reviewStatus: 'draft' })}>
          {taxonomy.topics.filter(item => item.id !== topic?.id && taxonomy.officialLevels.indexOf(item.level) <= taxonomy.officialLevels.indexOf(draft.level)).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select></label>
        <label>Subtopics and objectives<select multiple className="input w-full" value={draft.subtopicIds} onChange={event => {
          const ids = selected(event); patch({ subtopicIds: ids, objectiveIds: subtopics.filter(item => ids.includes(item.id)).map(item => item.objectiveId), reviewStatus: 'draft' });
        }}>{subtopics.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <label>Problem-solving patterns<select multiple className="input w-full" value={draft.patternIds} onChange={event => patch({ patternIds: selected(event), reviewStatus: 'draft' })}>
          {taxonomy.patterns.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select></label>
        <label>Additional prerequisite concepts<select multiple className="input w-full" value={draft.prerequisiteIds} onChange={event => patch({ prerequisiteIds: selected(event), reviewStatus: 'draft' })}>
          {taxonomy.topics.filter(item => item.order <= (topic?.order || 0)).flatMap(item => item.subtopics).filter(item => !draft.subtopicIds.includes(item.id)).map(item => <option key={item.id} value={item.id}>{item.id}</option>)}
        </select></label>
        <label>Permitted usage<select multiple className="input w-full" value={draft.usage} onChange={event => patch({ usage: selected(event), reviewStatus: 'draft' })}>
          {taxonomy.usage.filter(usage => draft.pool === 'public_practice' ? !usage.endsWith('-assessment') : usage.endsWith('-assessment')).map(usage => <option key={usage} value={usage}>{usage}</option>)}
        </select></label>
        <div className="space-y-3">
          <label className="block">Difficulty score (1–10)<input type="number" min="1" max="10" className="input w-full" value={draft.difficultyScore} onChange={event => patch({ difficultyScore: Number(event.target.value), reviewStatus: 'draft' })} /></label>
          <label className="block">Estimated minutes<input type="number" min="1" max="240" className="input w-full" value={draft.estimatedTimeMinutes} onChange={event => patch({ estimatedTimeMinutes: Number(event.target.value), reviewStatus: 'draft' })} /></label>
        </div>
      </div>
      <p className="text-sm">Hold Ctrl or Command to select multiple entries. {draft.objectiveIds.length} objectives selected.</p>
      {topic && <p className="text-sm">Topic prerequisites: {topic.prerequisites.join(', ') || 'None'}. Foundation is a stage within Beginner.</p>}
      <label className="flex gap-2"><input type="checkbox" checked={draft.reviewStatus === 'reviewed'} onChange={event => patch({ reviewStatus: event.target.checked ? 'reviewed' : 'draft' })} />I reviewed this classification against the statement, constraints and intended solution.</label>
      <button type="button" className="btn-primary" disabled={saving || !draft.primaryTopicId} onClick={save}>{saving ? 'Saving…' : 'Save classification'}</button>
      {sourceDraft && <div className="border-t pt-4 space-y-3" aria-label="Question source review">
        <h3 className="font-semibold">Source and license review</h3>
        <label className="block">Source<select className="input w-full" value={sourceDraft.source} onChange={event => setSourceDraft(previous => ({ ...previous, source: event.target.value, reviewStatus: 'pending' }))}>
          {['unknown', 'original_binarikode', 'imported', 'licensed'].map(value => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
        </select></label>
        <label className="block">License or permission basis<input className="input w-full" maxLength={120} value={sourceDraft.license} onChange={event => setSourceDraft(previous => ({ ...previous, license: event.target.value, reviewStatus: 'pending' }))} /></label>
        <label className="block">Evidence reference<input className="input w-full" maxLength={500} value={sourceDraft.evidenceReference} onChange={event => setSourceDraft(previous => ({ ...previous, evidenceReference: event.target.value, reviewStatus: 'pending' }))} /></label>
        <label className="flex gap-2"><input type="checkbox" checked={sourceDraft.reviewStatus === 'reviewed'} onChange={event => setSourceDraft(previous => ({ ...previous, reviewStatus: event.target.checked ? 'reviewed' : 'pending' }))} />I reviewed the source and permission evidence for this question.</label>
        <button type="button" className="btn-secondary" disabled={saving || sourceDraft.evidenceReference.trim().length < 5} onClick={saveSource}>Save source review</button>
      </div>}
      {notice && <p role="status">{notice}</p>}
    </>}
  </section>;
}
