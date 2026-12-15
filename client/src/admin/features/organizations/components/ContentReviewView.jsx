import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { platformService } from '@/admin/services/platformService';

const Select = ({ label, value, onChange, options }) => (
  <label className="text-xs font-semibold">{label}
    <select value={value} onChange={e => onChange(e.target.value)} className="input block mt-1">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
);

const Detail = ({ d }) => (
  <div className="text-xs space-y-3">
    {d.lesson ? (<><h4 className="font-bold text-sm">{d.lesson.title}</h4><p>{d.lesson.summary}</p>
      {(d.lesson.sections || []).map((s, i) => <div key={i}><strong>{s.heading}</strong><p className="whitespace-pre-wrap">{s.body}</p></div>)}</>) : (<>
      <h4 className="font-bold text-sm">{d.title} <span className="text-stone-500">v{d.version} · {d.difficulty}</span></h4>
      <p className="whitespace-pre-wrap">{d.description}</p>
      {d.inputFormat && <p><strong>Input:</strong> {d.inputFormat}</p>}{d.outputFormat && <p><strong>Output:</strong> {d.outputFormat}</p>}
      {d.constraints?.length > 0 && <p><strong>Constraints:</strong> {d.constraints.join('; ')}</p>}
      {d.mcq && <div><ul className="list-disc ml-5">{d.mcq.options.map(o => <li key={o.id} className={d.mcq.correctOptionIds.includes(o.id) ? 'font-bold text-emerald-600' : ''}>{o.id}. {o.text}{d.mcq.correctOptionIds.includes(o.id) ? '  ← marked answer' : ''}</li>)}</ul><p className="mt-1"><strong>Explanation:</strong> {d.mcq.explanation}</p></div>}
      {d.sampleTests?.map((t, i) => <pre key={i} className="bg-stone-100 dark:bg-stone-900 p-2 rounded">in: {t.input}out: {t.expectedOutput}</pre>)}
      {d.tests && <p><strong>Tests:</strong> {d.tests.publicSample} sample, {d.tests.hidden} hidden</p>}
      {d.referencePython && <details><summary className="cursor-pointer font-semibold">Reference solution (Python)</summary><pre className="bg-stone-100 dark:bg-stone-900 p-2 rounded overflow-auto">{d.referencePython}</pre></details>}
      {d.validationRecords?.length > 0 && <p><strong>Validation:</strong> {d.validationRecords.map(r => `${r.language}: ${r.status}${r.independent ? ` (${r.independent})` : ''}`).join(' · ')}</p>}
      <p><strong>Provenance:</strong> {d.provenance?.source} / {d.provenance?.license} / {d.provenance?.reviewStatus}</p></>)}
    {d.blockers?.length > 0 && <p className="text-red-600"><strong>Blockers:</strong> {d.blockers.join(', ')}</p>}
  </div>
);

const ContentReviewView = () => {
  const [f, setF] = useState({ kind: 'mcq', level: '', topic: '', reviewStatus: 'pending', page: 1 });
  const [data, setData] = useState(null);
  const [sel, setSel] = useState({});
  const [detail, setDetail] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => { setF(p => ({ ...p, [k]: v, page: k === 'page' ? v : 1 })); setSel({}); };
  const load = useCallback(async () => {
    try { setData((await platformService.listReviewItems({ ...f, level: f.level || undefined, topic: f.topic || undefined })).data); }
    catch (e) { toast.error(e.response?.data?.message || 'Could not load review items.'); }
  }, [f]);
  useEffect(() => { load(); }, [load]);
  const rows = data?.rows || [];
  const chosen = rows.filter(r => sel[r.id]);
  const open = async (r) => { try { setDetail({ ...(await platformService.getReviewItem(r.kind, r.id)).data, key: r.id }); } catch (e) { toast.error(e.response?.data?.message || 'Could not load item.'); } };
  const approve = async (items) => {
    if (note.trim().length < 10) return toast.error('Write a review note (min 10 characters) describing what you reviewed.');
    if (!window.confirm(`Record YOUR approval for ${items.length} item(s)? You confirm you reviewed each one. Approved practice questions become visible in the public practice bank.`)) return;
    setBusy(true);
    try {
      const res = (await platformService.approveReview({ kind: f.kind, items: items.map(r => ({ id: r.id, version: r.version })), note })).data;
      const refused = res.results.filter(r => !r.approved);
      toast.success(`Approved ${res.approved} of ${res.requested}.`); if (refused.length) toast.error(`${refused.length} refused: ${refused[0].id} — ${(refused[0].blockers || []).join(', ')}`);
      setSel({}); setDetail(null); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Approval failed.'); } finally { setBusy(false); }
  };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-end">
        <Select label="Content type" value={f.kind} onChange={v => set('kind', v)} options={[['mcq', 'MCQs'], ['programming', 'Coding questions'], ['lesson', 'Lessons']]} />
        <Select label="Curriculum level" value={f.level} onChange={v => set('level', v)} options={[['', 'All'], ['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']]} />
        <label className="text-xs font-semibold">Topic id<input value={f.topic} onChange={e => set('topic', e.target.value.trim())} placeholder="e.g. arrays" className="input block mt-1" /></label>
        <Select label="Review status" value={f.reviewStatus} onChange={v => set('reviewStatus', v)} options={[['pending', 'Pending'], ['reviewed', 'Reviewed']]} />
        <span className="text-xs text-stone-500 ml-auto">{data ? `${data.total} items` : 'Loading…'}</span>
      </div>
      {f.reviewStatus === 'pending' && (
        <div className="p-3 rounded-lg border border-amber-400/60 space-y-2">
          <label className="text-xs font-semibold block">Review note (what you actually reviewed) — recorded with your identity, time and content version
            <textarea value={note} onChange={e => setNote(e.target.value)} className="input w-full mt-1" rows={2} /></label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary btn-sm" onClick={() => setSel(Object.fromEntries(rows.filter(r => r.approvable).map(r => [r.id, true])))}>Select approvable on this page</button>
            <button type="button" disabled={!chosen.length || busy} className="btn-primary btn-sm" onClick={() => approve(chosen)}>Approve {chosen.length} selected</button>
          </div>
        </div>)}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="overflow-auto">
          <table className="w-full text-xs">
            <thead><tr className="text-left text-stone-500"><th /><th>Item</th><th>Topic</th><th>Tests / validation</th><th>Status</th></tr></thead>
            <tbody>{rows.map(r => (
              <tr key={r.id} className="border-t border-stone-200 dark:border-stone-800 cursor-pointer hover:bg-stone-50 dark:hover:bg-stone-900" onClick={() => open(r)}>
                <td onClick={e => e.stopPropagation()}><input type="checkbox" disabled={!r.approvable} checked={Boolean(sel[r.id])} onChange={e => setSel(p => ({ ...p, [r.id]: e.target.checked }))} /></td>
                <td className="py-1.5 pr-2"><div className="font-semibold">{r.title}</div><div className="text-stone-500">{r.id} · {r.difficulty || ''} · {r.provenance.source}/{r.provenance.license}</div></td>
                <td>{r.topic}<div className="text-stone-500">{r.level}{r.pool ? ` · ${r.pool}` : ''}</div></td>
                <td>{r.tests ? `${r.tests.publicSample}+${r.tests.hidden} tests · ${r.validation.passed}/${r.validation.languages} langs` : '—'}</td>
                <td className={r.approvable ? 'text-emerald-600' : 'text-red-600'}>{r.reviewStatus === 'reviewed' ? 'reviewed' : r.approvable ? 'ready to approve' : `blocked: ${r.blockers[0] || ''}`}</td></tr>))}</tbody>
          </table>
          <div className="flex gap-2 mt-3 items-center text-xs"><button type="button" className="btn-secondary btn-sm" disabled={f.page <= 1} onClick={() => set('page', f.page - 1)}>Prev</button>Page {f.page} / {pages}<button type="button" className="btn-secondary btn-sm" disabled={f.page >= pages} onClick={() => set('page', f.page + 1)}>Next</button></div>
        </div>
        <div className="border border-stone-200 dark:border-stone-800 rounded-lg p-4 min-h-[200px]">
          {detail ? (<><Detail d={detail} />
            {detail.approvable && f.reviewStatus === 'pending' && <button type="button" disabled={busy} className="btn-primary btn-sm mt-4" onClick={() => approve([{ id: detail.key, version: detail.version ?? detail.lesson?.version, kind: f.kind }])}>Approve this item</button>}</>)
            : <p className="text-xs text-stone-500">Select a row to inspect its full content, provenance, tests and validation before approving.</p>}
        </div>
      </div>
    </div>
  );
};
export default ContentReviewView;
