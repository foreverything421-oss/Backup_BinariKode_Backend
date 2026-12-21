import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, ShieldAlert } from 'lucide-react';
import { platformService } from '@/admin/services/platformService';

const MODES = [['disabled', 'Disabled'], ['pilot', 'Pilot (selected colleges / test students)'], ['global', 'Globally enabled']];

const FeatureCard = ({ feature, colleges, onChanged }) => {
  const { config, readiness } = feature;
  const [mode, setMode] = useState(config.mode);
  const [collegeIds, setCollegeIds] = useState(config.pilotCollegeIds);
  const [students, setStudents] = useState(config.pilotStudentIds.join(', '));
  const [saving, setSaving] = useState(false);
  const dirty = mode !== config.mode || (mode === 'pilot' && (students !== config.pilotStudentIds.join(', ') || collegeIds.join() !== config.pilotCollegeIds.join()));

  const save = async () => {
    if (mode === 'global' && !window.confirm(`Enable "${feature.label}" for ALL students?`)) return;
    setSaving(true);
    try {
      await platformService.updateFeature(feature.key, { mode, expectedVersion: config.version,
        pilotCollegeIds: collegeIds, pilotStudentIds: students.split(/[\s,]+/).filter(Boolean) });
      toast.success('Feature configuration saved.');
      onChanged();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed.'); onChanged(); }
    finally { setSaving(false); }
  };
  const publish = async (id) => {
    try { await platformService.publishCurriculum(id); toast.success('Curriculum published.'); onChanged(); }
    catch (err) { toast.error(err.response?.data?.message || 'Publication blocked.'); }
  };

  return (
    <div className="card p-5 space-y-5 border border-stone-200 dark:border-stone-800 rounded-xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="text-base font-bold text-stone-900 dark:text-stone-100">{feature.label}</h3>
          <p className="text-xs text-stone-500 mt-1">{feature.description}</p></div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${config.mode === 'disabled' ? 'bg-stone-200 text-stone-700' : config.mode === 'pilot' ? 'bg-amber-200 text-amber-900' : 'bg-emerald-200 text-emerald-900'}`}>Current: {config.mode}</span>
      </div>
      {feature.killSwitchEngaged && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-100 text-red-800 text-xs font-semibold"><ShieldAlert size={16} /> Environment emergency kill switch is engaged. The feature is off for everyone regardless of this setting.</div>
      )}

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500 mb-2">Release readiness</h4>
        <ul className="space-y-1.5">
          {readiness.checks.map(c => (
            <li key={c.id} className="flex items-start gap-2 text-xs">
              {c.passed ? <CheckCircle2 size={15} className="text-emerald-600 shrink-0" /> : <XCircle size={15} className="text-red-600 shrink-0" />}
              <span><strong>{c.label}</strong> <span className="text-stone-500">— {c.detail}</span></span>
            </li>
          ))}
        </ul>
        {readiness.curricula && (
          <table className="w-full text-xs mt-3">
            <thead><tr className="text-left text-stone-500"><th>Curriculum</th><th>Published version</th><th /></tr></thead>
            <tbody>{readiness.curricula.map(c => (
              <tr key={c.blueprintId} className="border-t border-stone-200 dark:border-stone-800">
                <td className="py-1.5">{c.name} <span className="text-stone-400">({c.blueprintId})</span></td>
                <td>{c.publishedVersion ? `v${c.publishedVersion}` : 'Not published'}</td>
                <td className="text-right">{!c.publishedVersion && <button type="button" className="btn-secondary btn-sm" onClick={() => publish(c.blueprintId)}>Publish</button>}</td>
              </tr>))}</tbody>
          </table>
        )}
        {readiness.topics && (
          <details className="mt-3 text-xs"><summary className="cursor-pointer font-semibold">Assessment pool coverage by topic ({readiness.topics.filter(t => t.reservedMcq >= readiness.minimums.reservedMcq && t.reservedCoding >= readiness.minimums.reservedCoding && t.practiceCoding >= readiness.minimums.practiceCoding).length}/{readiness.topics.length} ready)</summary>
            <table className="w-full mt-2"><thead><tr className="text-left text-stone-500"><th>Topic</th><th>Reserved MCQ</th><th>Reserved coding</th><th>Practice coding</th><th>Short by (MCQ / reserved coding / practice)</th><th>Pending review</th></tr></thead>
              <tbody>{readiness.topics.map(t => <tr key={t.topicId} className="border-t border-stone-200 dark:border-stone-800"><td className="py-1">{t.topicId}</td><td>{t.reservedMcq}</td><td>{t.reservedCoding}</td><td>{t.practiceCoding}</td><td className={t.shortage.reservedMcq || t.shortage.reservedCoding || t.shortage.practiceCoding ? 'text-red-600' : 'text-emerald-600'}>{t.shortage.reservedMcq} / {t.shortage.reservedCoding} / {t.shortage.practiceCoding}</td><td>{t.pendingReview.reservedMcq} / {t.pendingReview.reservedCoding} / {t.pendingReview.practiceCoding}</td></tr>)}</tbody></table>
          </details>
        )}
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">Rollout mode</h4>
        <div className="flex flex-col gap-1.5">{MODES.map(([v, l]) => (
          <label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name={`mode-${feature.key}`} checked={mode === v} onChange={() => setMode(v)} /> {l}</label>))}</div>
        {mode === 'pilot' && (
          <div className="grid md:grid-cols-2 gap-3">
            <label className="text-xs font-semibold">Pilot colleges
              <select multiple value={collegeIds} onChange={e => setCollegeIds([...e.target.selectedOptions].map(o => o.value))} className="input w-full mt-1 h-32">
                {(colleges || []).map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
            <label className="text-xs font-semibold">Pilot test student IDs (comma separated)
              <textarea value={students} onChange={e => setStudents(e.target.value)} className="input w-full mt-1 h-32 font-mono" /></label>
          </div>)}
        <button type="button" disabled={!dirty || saving} onClick={save} className="btn-primary btn-md">{saving ? 'Saving…' : 'Save'}</button>
        <p className="text-[11px] text-stone-500">Disabling keeps all student progress, badges and roadmaps; assessments already in progress can still be finished. Activation is blocked while mandatory readiness checks fail.</p>
      </div>
    </div>
  );
};

const FeatureManagementView = ({ colleges }) => {
  const [features, setFeatures] = useState(null);
  const load = useCallback(async () => {
    try { const res = await platformService.getFeatures(); setFeatures(res.data); }
    catch (err) { toast.error(err.response?.data?.message || 'Could not load features.'); }
  }, []);
  useEffect(() => {
    let cancelled = false;
    platformService.getFeatures()
      .then((res) => { if (!cancelled) setFeatures(res.data); })
      .catch((err) => { if (!cancelled) toast.error(err.response?.data?.message || 'Could not load features.'); });
    return () => { cancelled = true; };
  }, []);
  if (!features) return <div className="p-6 text-sm text-stone-500">Loading feature management…</div>;
  return <div className="space-y-5">{features.map(f => <FeatureCard key={`${f.key}-${f.config.version}`} feature={f} colleges={colleges} onChanged={load} />)}</div>;
};
export default FeatureManagementView;
