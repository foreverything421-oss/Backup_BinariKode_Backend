import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import toast from 'react-hot-toast';
import { platformService } from '@/admin/services/platformService';

const ROW_H = 64, OVERSCAN = 8, PAGE = 60;
const Select = ({ label, value, onChange, options }) => (
  <label className="text-xs font-semibold">{label}
    <select value={value} onChange={e => onChange(e.target.value)} className="input block mt-1">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
);
const Stat = ({ label, value, tone }) => <div className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-900 text-xs"><div className="text-stone-500">{label}</div><div className={`text-base font-bold ${tone || ''}`}>{value ?? '…'}</div></div>;

const Detail = ({ d }) => (
  <div className="text-xs space-y-3">
    {d.lesson ? (<><h4 className="font-bold text-sm">{d.lesson.title} <span className="text-stone-500">v{d.version} · lesson</span></h4><p>{d.lesson.summary}</p>
      {(d.lesson.sections || []).map((s, i) => <div key={i}><strong>{s.heading}</strong><p className="whitespace-pre-wrap">{s.body}</p></div>)}</>) : (<>
      <h4 className="font-bold text-sm">{d.title} <span className="text-stone-500">v{d.version} · {d.kind} · {d.difficulty}</span></h4>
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

const sleep = ms => new Promise(r => setTimeout(r, ms));
const initial = { kind: 'mcq', level: '', topic: '', reviewStatus: 'pending' };

// MCQ language variants (pseudocode / Java / C++ / C renderings of the same question). Approved separately from the base
// content, so existing approvals are untouched. Java/C++/C variants were executed and matched the verified output.
const VariantReview = ({ onApproved }) => {
  const [d, setD] = useState(null); const [note, setNote] = useState(''); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { setD((await platformService.getVariantReview())?.data || null); } catch { setD(null); } }, []);
  useEffect(() => {
    let cancelled = false;
    platformService.getVariantReview()
      .then((res) => { if (!cancelled) setD(res?.data || null); })
      .catch(() => { if (!cancelled) setD(null); });
    return () => { cancelled = true; };
  }, []);
  if (!d || !d.summary?.pendingTotal) return null;
  const sm = d.summary;
  const approve = async () => {
    setBusy(true);
    try { const r = await platformService.approveVariants({ confirmedCount: sm.pendingTotal, note }); toast.success(`Approved ${r?.data?.variantsApproved ?? sm.pendingTotal} variants`); setOk(false); setNote(''); await load(); onApproved?.(); }
    catch (e) { toast.error(e?.response?.data?.message || 'Approval failed'); } finally { setBusy(false); }
  };
  return (
    <details className="rounded-xl border border-amber-300 dark:border-amber-700 p-3 text-sm">
      <summary className="cursor-pointer font-semibold">MCQ language variants awaiting review: {sm.pendingTotal} ({Object.entries(sm.pending).map(([l, n]) => `${l} ${n}`).join(', ')})</summary>
      <div className="mt-3 space-y-3">
        {(d.samples || []).slice(0, 4).map(q => (
          <div key={q.id} className="rounded-lg bg-stone-100 dark:bg-stone-900 p-2">
            <div className="text-xs font-mono text-stone-500">{q.id} · correct {q.correctOptionIds.join(',')}</div>
            {q.variants.slice(0, 3).map(v => <pre key={v.language} className="text-xs whitespace-pre-wrap mt-1"><b>{v.language}</b> ({v.verification?.method}){'\n'}{v.prompt}</pre>)}
          </div>))}
        <input className="input w-full" placeholder="Review note (optional)" value={note} onChange={e => setNote(e.target.value)} />
        <label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />I reviewed the samples and approve all {sm.pendingTotal} pending variants.</label>
        <button className="btn btn-primary text-sm" disabled={!ok || busy} onClick={approve}>{busy ? 'Approving…' : `Approve ${sm.pendingTotal} variants`}</button>
      </div>
    </details>
  );
};

const ContentReviewView = ({ onApproved }) => {
  const [f, setF] = useState(initial);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(null);
  const [nextCursor, setNextCursor] = useState(undefined);   // undefined = nothing loaded yet, null = end of list
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(() => new Map()); // id -> version; survives scrolling / loading more
  const [scan, setScan] = useState(null);                    // { status, progress, result }
  const [openId, setOpenId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [note, setNote] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [job, setJob] = useState(null);
  const [scrollTop, setScrollTop] = useState(0);
  const gen = useRef(0), inflight = useRef(false), seen = useRef(new Set()), box = useRef(null), detailReq = useRef(0), busy = useRef(false);

  const loadMore = useCallback(async (reset = false, filters = f) => {
    if (inflight.current && !reset) return;
    const g = gen.current; inflight.current = true; setLoading(true);
    try {
      const cursor = reset ? undefined : nextRef.current;
      if (!reset && cursor === null) return;
      const res = (await platformService.listReviewItems({ ...filters, level: filters.level || undefined, topic: filters.topic || undefined, limit: PAGE, cursor: cursor || undefined })).data;
      if (g !== gen.current) return;                         // stale response from an earlier filter
      const fresh = res.rows.filter(r => !seen.current.has(r.id)); fresh.forEach(r => seen.current.add(r.id));
      setRows(p => [...p, ...fresh]); if (res.total !== null && res.total !== undefined) setTotal(res.total);
      nextRef.current = res.nextCursor; setNextCursor(res.nextCursor);
    } catch (e) { if (g === gen.current) toast.error(e.response?.data?.message || 'Could not load review items.'); }
    finally { if (g === gen.current) { inflight.current = false; setLoading(false); } }
  }, [f]);
  const nextRef = useRef(undefined);

  const runScan = useCallback(async (filters, g) => {
    setScan({ status: 'running', progress: { done: 0, total: 0 } });
    try {
      const { jobId } = (await platformService.scanReview(filters)).data;
      for (;;) {
        await sleep(900); if (g !== gen.current) return;
        const j = (await platformService.getReviewJob(jobId)).data;
        setScan(j); if (j.status !== 'running') return;
      }
    } catch (e) { if (g === gen.current) setScan({ status: 'failed', error: e.response?.data?.message || e.message }); }
  }, []);

  // Filter change: invalidate in-flight work, clear list, selection, preview and scan.
  useEffect(() => {
    gen.current += 1; const g = gen.current;
    inflight.current = false; seen.current = new Set(); nextRef.current = undefined;
    setRows([]); setTotal(null); setNextCursor(undefined); setSelected(new Map()); setScan(null); setOpenId(null); setDetail(null); setConfirmed(false); setScrollTop(0);
    if (box.current) box.current.scrollTop = 0;
    loadMore(true, f);
    if (f.reviewStatus === 'pending') runScan({ kind: f.kind, level: f.level, topic: f.topic, reviewStatus: 'pending' }, g);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.kind, f.level, f.topic, f.reviewStatus]);

  const onScroll = e => {
    const el = e.currentTarget; setScrollTop(el.scrollTop);
    if (el.scrollTop + el.clientHeight > el.scrollHeight - 600) loadMore(false);
  };
  const viewH = box.current?.clientHeight || 520;
  const start = Math.max(0, Math.floor(scrollTop / ROW_H) - OVERSCAN), end = Math.min(rows.length, Math.ceil((scrollTop + viewH) / ROW_H) + OVERSCAN);
  const slice = useMemo(() => rows.slice(start, end), [rows, start, end]);

  const open = async (r) => {
    const req = ++detailReq.current; setOpenId(r.id); setDetail(null);
    try { const d = (await platformService.getReviewItem(r.kind, r.id)).data; if (req === detailReq.current) setDetail(d); }
    catch (e) { if (req === detailReq.current) toast.error(e.response?.data?.message || 'Could not load item.'); }
  };
  const toggle = r => setSelected(p => { const n = new Map(p); if (n.has(r.id)) n.delete(r.id); else n.set(r.id, r.version); return n; });
  const selectAll = () => { if (scan?.status === 'completed') setSelected(new Map(scan.result.items.map(i => [i.id, i.version]))); };
  const approvableTotal = scan?.status === 'completed' ? scan.result.approvable : null;
  const blockedTotal = scan?.status === 'completed' ? scan.result.blocked : null;

  const approve = async () => {
    if (busy.current) return; busy.current = true;
    const items = [...selected].map(([id, version]) => ({ id, version }));
    try {
      const { jobId } = (await platformService.approveBatch({ kind: f.kind, items, note, confirmedCount: items.length })).data;
      setJob({ status: 'running', progress: { done: 0, total: items.length } });
      for (;;) { await sleep(900); const j = (await platformService.getReviewJob(jobId)).data; setJob(j); if (j.status !== 'running') break; }
      const j = (await platformService.getReviewJob(jobId)).data;   // final state
      if (j.status === 'completed') { toast.success(`Approved ${j.result.approved} of ${j.result.requested}.`); if (j.result.refusedCount) toast.error(`${j.result.refusedCount} refused by server checks (see list).`); }
      else toast.error(j.error || 'Approval job failed; re-run it (idempotent).');
      onApproved?.(); setNote(''); setConfirmed(false); setJob(null); setSelected(new Map());
      reload();   // fresh list + eligibility scan; Feature Management remounts via onApproved
    } catch (e) { toast.error(e.response?.data?.message || 'Approval failed.'); setJob(null); }
    finally { busy.current = false; }
  };
  const reload = () => {
    gen.current += 1; const g = gen.current; inflight.current = false; seen.current = new Set(); nextRef.current = undefined;
    setRows([]); setTotal(null); setNextCursor(undefined); setOpenId(null); setDetail(null); setScrollTop(0); if (box.current) box.current.scrollTop = 0;
    loadMore(true, f); if (f.reviewStatus === 'pending') runScan({ kind: f.kind, level: f.level, topic: f.topic, reviewStatus: 'pending' }, g);
  };
  const download = async () => {
    try { const blob = await platformService.downloadReviewReport({ kind: f.kind, level: f.level || undefined, topic: f.topic || undefined, reviewStatus: f.reviewStatus });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `content-review-${f.kind}.csv`; a.click(); URL.revokeObjectURL(a.href); }
    catch { toast.error('Report download failed.'); }
  };
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const sum = scan?.status === 'completed' ? scan.result : null;

  return (
    <div className="space-y-3">
      <VariantReview onApproved={onApproved} />
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-stone-950/95 backdrop-blur py-2 space-y-2 border-b border-stone-200 dark:border-stone-800">
        <div className="flex flex-wrap gap-3 items-end">
          <Select label="Content type" value={f.kind} onChange={v => set('kind', v)} options={[['mcq', 'MCQs'], ['programming', 'Coding questions'], ['lesson', 'Lessons']]} />
          <Select label="Curriculum level" value={f.level} onChange={v => set('level', v)} options={[['', 'All'], ['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']]} />
          <label className="text-xs font-semibold">Topic id<input value={f.topic} onChange={e => set('topic', e.target.value.trim())} placeholder="e.g. arrays" className="input block mt-1" /></label>
          <Select label="Review status" value={f.reviewStatus} onChange={v => set('reviewStatus', v)} options={[['pending', 'Pending'], ['reviewed', 'Reviewed']]} />
          <button type="button" className="btn-secondary btn-sm ml-auto" onClick={download}>Download report (CSV)</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Stat label={f.reviewStatus === 'pending' ? 'Pending (filtered)' : 'Reviewed (filtered)'} value={total} />
          {f.reviewStatus === 'pending' && <><Stat label="Approvable" value={approvableTotal} tone="text-emerald-600" /><Stat label="Blocked" value={blockedTotal} tone="text-red-600" /></>}
          <Stat label="Selected" value={selected.size} tone="text-amber-600" />
          {scan?.status === 'running' && <span className="text-xs text-stone-500 self-center">Evaluating eligibility… {scan.progress?.done || 0}/{scan.progress?.total || '?'}</span>}
          {scan?.status === 'failed' && <span className="text-xs text-red-600 self-center">Scan failed: {scan.error}</span>}
        </div>
        {f.reviewStatus === 'pending' && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary btn-sm" disabled={scan?.status !== 'completed' || !approvableTotal} onClick={selectAll}>Select all approvable ({approvableTotal ?? '…'}) in filter</button>
            <button type="button" className="btn-secondary btn-sm" disabled={!selected.size} onClick={() => setSelected(new Map())}>Deselect all</button>
          </div>)}
      </div>

      {f.reviewStatus === 'pending' && selected.size > 0 && (
        <div className="p-3 rounded-lg border border-amber-400/60 space-y-2 text-xs">
          <div className="font-bold">Bulk review summary — {selected.size} selected of {approvableTotal ?? '…'} approvable ({f.kind}{f.level ? `, ${f.level}` : ''}{f.topic ? `, ${f.topic}` : ''})</div>
          {sum && <ul className="list-disc ml-5 space-y-0.5">
            <li>Provenance in this filter: {Object.entries(sum.provenance).map(([k, v]) => `${k} ×${v}`).join(', ')}</li>
            {sum.tests.items > 0 && <li>Test coverage: {sum.tests.publicSample} sample + {sum.tests.hidden} hidden cases across {sum.tests.items} coding items (fewest hidden in one item: {sum.tests.minHidden})</li>}
            {sum.validation.items > 0 && <li>Execution validation: {sum.validation.allLanguagesPassed}/{sum.validation.items} items passed in every language</li>}
            <li>Excluded (never approved here): {sum.blocked}{Object.keys(sum.blockedReasons).length ? ` — ${Object.entries(sum.blockedReasons).map(([k, v]) => `${k} ×${v}`).join(', ')}` : ''}</li></ul>}
          <label className="block font-semibold">Review note — what you actually reviewed (recorded with your identity, time and each item\'s version)
            <textarea value={note} onChange={e => setNote(e.target.value)} className="input w-full mt-1" rows={2} /></label>
          <label className="flex items-start gap-2"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-0.5" />
            <span>I confirm I reviewed this batch of {selected.size} items. The server re-checks every item's version and eligibility, and refuses anything blocked, unvalidated or of unknown provenance. Approved practice questions become visible in the public practice bank.</span></label>
          <div className="flex items-center gap-3">
            <button type="button" className="btn-primary btn-sm" disabled={!confirmed || note.trim().length < 10 || Boolean(job)} onClick={approve}>Approve {selected.size} items</button>
            {job && <div className="flex-1"><div className="h-2 rounded bg-stone-200 dark:bg-stone-800"><div className="h-2 rounded bg-emerald-500" style={{ width: `${job.progress.total ? Math.round(100 * job.progress.done / job.progress.total) : 0}%` }} /></div><div className="mt-1">{job.progress.done}/{job.progress.total} processed</div></div>}
          </div>
        </div>)}

      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <div ref={box} onScroll={onScroll} className="overflow-auto border border-stone-200 dark:border-stone-800 rounded-lg" style={{ height: 'calc(100vh - 360px)', minHeight: 360 }}>
            <div style={{ height: rows.length * ROW_H, position: 'relative' }}>
              {slice.map((r, i) => (
                <div key={r.id} onClick={() => open(r)} style={{ position: 'absolute', top: (start + i) * ROW_H, height: ROW_H, left: 0, right: 0 }}
                  className={`flex items-center gap-2 px-2 border-b border-stone-200 dark:border-stone-800 cursor-pointer text-xs hover:bg-stone-50 dark:hover:bg-stone-900 ${openId === r.id ? 'bg-amber-50 dark:bg-stone-900' : ''}`}>
                  <input type="checkbox" disabled={!r.approvable} checked={selected.has(r.id)} onClick={e => e.stopPropagation()} onChange={() => toggle(r)} />
                  <div className="min-w-0 flex-1"><div className="font-semibold truncate">{r.title}</div>
                    <div className="text-stone-500 truncate">{r.id} · {r.topic} · {r.level}{r.difficulty ? ` · ${r.difficulty}` : ''} · {r.provenance.source}/{r.provenance.license}{r.tests ? ` · ${r.tests.publicSample}+${r.tests.hidden} tests · ${r.validation.passed}/${r.validation.languages} langs` : ''}</div></div>
                  <span className={`shrink-0 ${r.approvable ? 'text-emerald-600' : r.reviewStatus === 'reviewed' ? 'text-stone-500' : 'text-red-600'}`}>{r.reviewStatus === 'reviewed' ? 'reviewed' : r.approvable ? 'ready' : 'blocked'}</span>
                </div>))}
            </div>
            <div className="text-center text-xs text-stone-500 py-2">{loading ? 'Loading more…' : nextCursor === null ? (rows.length ? `End of list — ${rows.length} items` : 'No items match these filters.') : ''}</div>
          </div>
        </div>
        <div className="border border-stone-200 dark:border-stone-800 rounded-lg p-4 lg:sticky lg:top-40 self-start overflow-auto" style={{ maxHeight: 'calc(100vh - 220px)' }}>
          {openId && detail && detail.id === openId ? <Detail d={detail} /> : openId ? <p className="text-xs text-stone-500">Loading preview…</p>
            : <p className="text-xs text-stone-500">Select a row to preview its content, provenance, tests and validation.</p>}
        </div>
      </div>
    </div>
  );
};
export default ContentReviewView;
