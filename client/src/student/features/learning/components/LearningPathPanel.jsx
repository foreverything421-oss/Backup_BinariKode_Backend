import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2, ChevronDown, ChevronRight, Circle, Clock, Lock, PlayCircle, RefreshCw, RotateCcw, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { learningService } from '@/student/services/learningService';
import LevelBadge from '@/shared/components/LevelBadge';
import { studentService } from '@/student/services/studentService';
import CompanyMarks from '@/student/features/problem-catalog/components/CompanyMarks';
import CompanyPreferencePicker from './CompanyPreferencePicker';

const LEVEL_NAMES = { beginner: 'Beginner (Newbie)', intermediate: 'Intermediate', advanced: 'Advanced (Pro)' };
const TIME_OPTIONS = [30, 45, 60, 90, 120];
const SEGMENTS = [
  { key: 'current', label: 'Current topic', cls: 'bg-amber-600' },
  { key: 'revision', label: 'Revision', cls: 'bg-blue-500' },
  { key: 'weak', label: 'Weak topics', cls: 'bg-rose-500' },
  { key: 'assessment', label: 'Mini assessment', cls: 'bg-emerald-600' },
];
const TOPIC_STATUS = {
  completed: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
  in_progress: { label: 'In progress', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  available: { label: 'Available', cls: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' },
  locked: { label: 'Locked', cls: 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400' },
};
const MASTERY_CLS = {
  weak: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300', learning: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  developing: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300', proficient: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  mastered: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
};
const LEVEL_OPTIONS = [
  { id: 'beginner', title: 'Beginner (Newbie)', desc: 'New to DSA. A short diagnostic checks Foundation readiness.' },
  { id: 'intermediate', title: 'Intermediate', desc: 'Comfortable with basics and arrays.' },
  { id: 'advanced', title: 'Advanced (Pro)', desc: 'Experienced; ready for DP, graphs and tries.' },
  { id: 'unsure', title: 'I am not sure', desc: 'A progressive diagnostic finds your starting point.' },
];

const Section = ({ title, right, children }) => (
  <section className="card p-4 space-y-3 border border-stone-300 dark:border-[#292524]">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 tracking-tight">{title}</h3>{right}
    </div>
    {children}
  </section>
);
const Bar = ({ percent, cls = 'bg-amber-600' }) => (
  <div className="h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden"><div className={`h-full rounded-full ${cls}`} style={{ width: `${percent || 0}%` }} /></div>
);
const Select = ({ label, value, onChange, children }) => (
  <label className="block text-xs font-medium text-stone-600 dark:text-stone-400">{label}
    <select value={value} onChange={onChange} className="input mt-1 w-full">{children}</select>
  </label>
);

const OnboardingForm = ({ state, onDone, companies }) => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const [form, setForm] = useState({
    selectedLevel: state.selectedLevel || 'beginner', preferredLanguage: state.preferredLanguage || 'python',
    programmingExperience: state.programmingExperience || 'some', dailyStudyMinutes: state.dailyStudyMinutes || 45, timezone: state.timezone || tz,
    targetCompanies: [],
  });
  const currentSlugs = companies.filter(c => (state.targetCompanyIds || []).some(id => String(id) === String(c._id))).map(c => c.slug);
  const currentKey = currentSlugs.join(',');
  const [prevCompaniesKey, setPrevCompaniesKey] = useState('');
  if (currentKey && currentKey !== prevCompaniesKey) {
    setPrevCompaniesKey(currentKey);
    if (!form.targetCompanies.length) {
      setForm(f => ({ ...f, targetCompanies: currentSlugs }));
    }
  }
  const minutes = TIME_OPTIONS.includes(Number(form.dailyStudyMinutes)) ? TIME_OPTIONS : [...TIME_OPTIONS, Number(form.dailyStudyMinutes)].sort((a, b) => a - b);

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;                         // no double submit
    setSaving(true);
    try {
      await learningService.submitOnboarding({ ...form, dailyStudyMinutes: Number(form.dailyStudyMinutes), expectedVersion: state.stateVersion });
      try {
        const res = await learningService.startAssessment({ assessmentType: 'diagnostic', targetLevel: form.selectedLevel });
        if (res.data?.data?._id) { navigate('/student/learning/assessment'); return; }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Preferences saved, but the diagnostic is not ready yet.');
      }
      await onDone();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save your preferences. Please reload and try again.');
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="card p-5 space-y-5 border border-amber-300 dark:border-amber-800/60 max-w-3xl mx-auto">
      <div>
        <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">Set up your Learning Path</h3>
        <p className="text-sm text-stone-600 dark:text-stone-400">This is a one-time setup. Choose your level, or let a short diagnostic place you.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Level">
        {LEVEL_OPTIONS.map((o) => (
          <button type="button" key={o.id} role="radio" aria-checked={form.selectedLevel === o.id} onClick={() => setForm((f) => ({ ...f, selectedLevel: o.id }))}
            className={`text-left p-3 rounded-lg border cursor-pointer transition-colors ${form.selectedLevel === o.id ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/20 ring-1 ring-amber-600' : 'border-stone-300 dark:border-stone-700 hover:border-stone-500'}`}>
            <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">{o.title}</div>
            <div className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">{o.desc}</div>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select label="Preferred language" value={form.preferredLanguage} onChange={(e) => setForm((f) => ({ ...f, preferredLanguage: e.target.value }))}>
          <option value="python">Python</option><option value="java">Java</option><option value="cpp">C++</option><option value="c">C</option>
        </Select>
        <Select label="Coding experience" value={form.programmingExperience} onChange={(e) => setForm((f) => ({ ...f, programmingExperience: e.target.value }))}>
          <option value="none">None / first time</option><option value="some">Some basics</option><option value="comfortable">Comfortable solving problems</option>
        </Select>
        <Select label="Daily practice time" value={form.dailyStudyMinutes} onChange={(e) => setForm((f) => ({ ...f, dailyStudyMinutes: e.target.value }))}>
          {minutes.map((m) => <option key={m} value={m}>{m} minutes</option>)}
        </Select>
      </div>
      <CompanyPreferencePicker companies={companies} selected={form.targetCompanies}
        onChange={targetCompanies => setForm(f => ({ ...f, targetCompanies }))} />
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-stone-500 font-ibm-mono">Timezone: {form.timezone}</span>
        <button type="submit" disabled={saving} className="btn-primary btn-sm">{saving ? 'Saving…' : 'Save and start diagnostic'}</button>
      </div>
    </form>
  );
};

const CompanyPreferenceEditor = ({ state, companies, onDone }) => {
  const initialSlugs = companies.filter(c => (state.targetCompanyIds || []).some(id => String(id) === String(c._id))).map(c => c.slug);
  const initialKey = initialSlugs.join(',');
  const [selected, setSelected] = useState(initialSlugs);
  const [prevInitialKey, setPrevInitialKey] = useState(initialKey);
  const [saving, setSaving] = useState(false);
  if (initialKey !== prevInitialKey) {
    setPrevInitialKey(initialKey);
    setSelected(initialSlugs);
  }
  const save = async () => {
    setSaving(true);
    try { await learningService.updateTargetCompanies({ targetCompanies: selected, expectedVersion: state.stateVersion });
      toast.success('Company preferences saved. Update your plan to apply them.'); await onDone(); }
    catch (err) { toast.error(err.response?.data?.message || 'Could not save company preferences.'); }
    finally { setSaving(false); }
  };
  const names = companies.filter(c => selected.includes(c.slug)).map(c => c.name);
  const [open, setOpen] = useState(false);
  // Compact by default: a single quiet line; the full picker opens only on request.
  if (!open) return (
    <div className="flex items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400 px-1">
      <span className="truncate">Target companies (optional): <span className="text-stone-700 dark:text-stone-300">{names.length ? names.join(', ') : 'none selected'}</span></span>
      <button type="button" onClick={() => setOpen(true)} className="underline underline-offset-2 hover:text-stone-900 dark:hover:text-stone-100 shrink-0">{names.length ? 'Edit' : 'Add'}</button>
    </div>);
  return <Section title="Target companies" right={<div className="flex gap-2"><button type="button" onClick={() => setOpen(false)} className="btn-secondary btn-sm">Close</button>
    <button type="button" disabled={saving} onClick={async () => { await save(); setOpen(false); }} className="btn-primary btn-sm">{saving ? 'Saving…' : 'Save'}</button></div>}>
    <CompanyPreferencePicker companies={companies} selected={selected} onChange={setSelected} />
  </Section>;
};

const LearningPathPanel = ({ onUnavailable }) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');           // loading | ready | disabled | error
  const [data, setData] = useState(null);
  const [activeAttempt, setActiveAttempt] = useState(null);
  const [history, setHistory] = useState([]);
  const [revisions, setRevisions] = useState(0);
  const [open, setOpen] = useState({});
  const [busy, setBusy] = useState('');
  const [companyOptions, setCompanyOptions] = useState([]);

  const load = useCallback(async () => {
    try {
      const stateRes = await learningService.getState();
      const d = stateRes.data?.data;
      if (!d?.rolloutEnabled) { setStatus('disabled'); onUnavailable?.(); return; }
      const [active, hist, due] = await Promise.all([learningService.getActiveAssessment(), learningService.getAssessmentHistory(), learningService.getDueRevisions()]);
      setData(d); setActiveAttempt(active.data?.data?.activeAttempt || null);
      setHistory(hist.data?.data?.attempts || []); setRevisions((due.data?.data?.revisions || []).length);
      setStatus('ready');
    } catch { setStatus('error'); }
  }, [onUnavailable]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stateRes = await learningService.getState();
        const d = stateRes.data?.data;
        if (cancelled) return;
        if (!d?.rolloutEnabled) { setStatus('disabled'); onUnavailable?.(); return; }
        const [active, hist, due] = await Promise.all([learningService.getActiveAssessment(), learningService.getAssessmentHistory(), learningService.getDueRevisions()]);
        if (cancelled) return;
        setData(d); setActiveAttempt(active.data?.data?.activeAttempt || null);
        setHistory(hist.data?.data?.attempts || []); setRevisions((due.data?.data?.revisions || []).length);
        setStatus('ready');
      } catch { if (!cancelled) setStatus('error'); }
    })();
    return () => { cancelled = true; };
  }, [onUnavailable]);
  // Build today's plan automatically (once per page visit) when it is empty, so students never have to press "Update plan".
  const autoPlanTried = useRef(false);
  useEffect(() => {
    if (status !== 'ready' || autoPlanTried.current || !data?.state || activeAttempt) return;
    if ((data.dailyPlan?.tasks || []).length) return;
    autoPlanTried.current = true;
    (async () => {
      try { await learningService.generateRoadmap(); await learningService.getDailyPlan(true); await load(); } catch { /* silent: the manual button remains */ }
    })();
  }, [status, data, activeAttempt, load]);
  useEffect(() => {
    if (status !== 'ready') return;
    let active = true;
    studentService.getCompanies().then(res => { if (active) setCompanyOptions(res.data?.data?.companies || []); }).catch(() => {});
    return () => { active = false; };
  }, [status]);

  const startAssessment = async (payload, key) => {
    setBusy(key);
    try { import('../pages/LearningExamRoom'); await learningService.startAssessment(payload); navigate('/student/learning/assessment'); }
    catch (err) { toast.error(err.response?.data?.message || 'This assessment is not available right now.'); await load(); }
    finally { setBusy(''); }
  };
  const rebuildPlan = async () => {
    setBusy('plan');
    try { await learningService.generateRoadmap(); await learningService.getDailyPlan(true); toast.success("Today's plan updated."); await load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Could not update the plan.'); }
    finally { setBusy(''); }
  };

  const sheet = useMemo(() => {
    if (!data?.state) return null;
    const { currentLevel, learningStage } = data.state;
    return (data.roadmaps || []).find((r) => r.level === currentLevel && (learningStage === 'foundation' ? r.stage === 'foundation' : r.stage !== 'foundation')) || data.roadmaps?.[0] || null;
  }, [data]);

  if (status === 'loading') return <div className="space-y-3 animate-pulse"><div className="h-24 rounded-xl bg-stone-200 dark:bg-stone-800/60" /><div className="h-56 rounded-xl bg-stone-200 dark:bg-stone-800/60" /></div>;
  if (status === 'disabled') {
    return (
      <div className="card p-6 text-center space-y-2">
        <Lock className="mx-auto text-stone-400" size={28} />
        <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">Learning Path is not enabled yet</h3>
        <p className="text-xs text-stone-600 dark:text-stone-400">Your institution has not turned on the structured path. All practice problems remain available in the other tabs.</p>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="card p-6 text-center space-y-3">
        <AlertCircle className="mx-auto text-amber-600" size={26} />
        <p className="text-sm text-stone-700 dark:text-stone-300">The Learning Path could not be loaded.</p>
        <button type="button" onClick={() => { setStatus('loading'); load(); }} className="btn-secondary btn-sm inline-flex items-center gap-1.5"><RefreshCw size={14} /> Retry</button>
      </div>
    );
  }

  const state = data.state;
  const onboarded = state.onboardingStatus === 'completed' && Boolean(state.currentLevel);
  if (!onboarded) {
    return (
      <div className="space-y-4">
        {activeAttempt && (
          <div className="card p-4 flex items-center justify-between gap-3 border border-amber-300 dark:border-amber-800/60">
            <span className="text-sm text-stone-800 dark:text-stone-200">Your diagnostic is in progress.</span>
            <button type="button" onClick={() => navigate('/student/learning/assessment')} className="btn-primary btn-sm inline-flex items-center gap-1.5"><PlayCircle size={14} /> Resume</button>
          </div>
        )}
        {!activeAttempt && <OnboardingForm state={state} onDone={load} companies={companyOptions} />}
      </div>
    );
  }

  const plan = data.dailyPlan;
  const tasks = plan?.tasks || [];
  const assignmentsByTopic = (sheet?.assignments || []).reduce((m, a) => { (m[a.topicId] ||= []).push(a); return m; }, {});
  const eligible = data.eligibleAssessments || [];
  const promotion = eligible.find((e) => e.assessmentType === 'level_promotion' || e.assessmentType === 'foundation_completion');
  const remedial = eligible.find((e) => e.assessmentType === 'remedial');
  const next = activeAttempt ? { label: 'Resume your active assessment', run: () => navigate('/student/learning/assessment') }
    : promotion ? { label: `Take the ${promotion.label.toLowerCase()}`, run: () => startAssessment(promotion, 'next') }
    : remedial ? { label: 'Take the remedial reassessment', run: () => startAssessment(remedial, 'next') }
    : data.activeTopic ? { label: `Continue ${data.activeTopic.title}`, run: () => setOpen((o) => ({ ...o, [data.activeTopic.topicId]: true })) } : null;
  const latest = history[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-xs"><Link to="/student/learning/lessons" className="underline text-amber-700 dark:text-amber-400">Read lessons</Link><Link to="/student/learning/practice-mcq" className="underline text-amber-700 dark:text-amber-400">Practice MCQs</Link></div>
      <Section title={LEVEL_NAMES[state.currentLevel] || state.currentLevel}
        right={activeAttempt && <button type="button" onClick={() => navigate('/student/learning/assessment')} className="btn-primary btn-sm inline-flex items-center gap-1.5"><PlayCircle size={14} /> Resume assessment</button>}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 space-y-2">
            <p className="text-xs text-stone-500 dark:text-stone-400 capitalize">
              {state.learningStage === 'foundation' ? 'Foundation — a remedial stage before your level sheet' : String(state.learningStage).replace(/_/g, ' ')}
            </p>
            <div className="flex justify-between text-[11px] font-ibm-mono text-stone-600 dark:text-stone-400">
              <span>Level progress</span><span>{data.levelProgress.completed}/{data.levelProgress.total} · {data.levelProgress.percent}%</span>
            </div>
            <Bar percent={data.levelProgress.percent} />
            {next && (
              <div className="pt-1 flex items-center gap-2 text-xs text-stone-700 dark:text-stone-300">
                <span className="font-semibold">Next:</span>
                <button type="button" onClick={next.run} disabled={busy === 'next'} className="text-amber-700 dark:text-amber-400 font-semibold hover:underline cursor-pointer">{next.label}</button>
              </div>
            )}
          </div>
          <div className="md:col-span-5 flex justify-around">{data.badges.map((b) => <LevelBadge key={b.level} {...b} size={48} />)}</div>
        </div>
      </Section>


      <Section title="Today's practice plan" right={
        <button type="button" onClick={rebuildPlan} disabled={busy === 'plan'} className="btn-secondary btn-sm inline-flex items-center gap-1.5"><RefreshCw size={13} className={busy === 'plan' ? 'animate-spin' : ''} /> Update plan</button>}>
        {tasks.length ? (
          <>
            <div className="flex h-3 rounded-full overflow-hidden bg-stone-200 dark:bg-stone-800" role="img" aria-label="Daily time distribution">
              {SEGMENTS.map((s) => (plan.allocation?.[s.key] > 0 ? <div key={s.key} className={s.cls} style={{ width: `${(plan.allocation[s.key] / plan.targetMinutes) * 100}%` }} title={`${s.label}: ${plan.allocation[s.key]} min`} /> : null))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-600 dark:text-stone-400">
              {SEGMENTS.filter((s) => plan.allocation?.[s.key] > 0).map((s) => <span key={s.key} className="flex items-center gap-1.5"><span className={`w-2 h-2 rounded-sm ${s.cls}`} />{s.label} · {plan.allocation[s.key]} min</span>)}
              <span className="font-ibm-mono ml-auto">{tasks.filter((t) => t.status === 'completed').length}/{tasks.length} done · target {plan.targetMinutes} min</span>
            </div>
            <ul className="divide-y divide-stone-200 dark:divide-stone-800">
              {tasks.map((t) => (
                <li key={t.taskId} className="py-2 flex items-center gap-3">
                  {t.status === 'completed' ? <CheckCircle2 size={16} className="text-emerald-600 shrink-0" /> : <Circle size={16} className="text-stone-400 shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <div className={`text-sm font-medium truncate ${t.status === 'completed' ? 'line-through text-stone-500' : 'text-stone-900 dark:text-stone-100'}`}>{t.title}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">{t.reason} · <Clock size={10} className="inline -mt-0.5" /> ~{t.estimatedMinutes} min</div>
                    {t.kind !== 'assessment' && <CompanyMarks companies={t.companies} maxVisible={2} />}
                  </div>
                  {t.status !== 'completed' && (t.assessmentRef
                    ? <button type="button" disabled={busy === t.taskId} onClick={() => startAssessment(t.assessmentRef, t.taskId)} className="btn-primary btn-sm">Start</button>
                    : t.questionId && <Link to={`/student/questions/${t.questionId}`} className="btn-primary btn-sm">Solve</Link>)}
                </li>
              ))}
            </ul>
          </>
        ) : <p className="text-xs text-stone-500 dark:text-stone-400">No tasks planned yet. Choose &quot;Update plan&quot; once your level sheet has questions.</p>}
        {revisions > 0 && <p className="text-[11px] text-stone-500 inline-flex items-center gap-1"><RotateCcw size={11} /> {revisions} revision{revisions === 1 ? '' : 's'} due</p>}
      </Section>

      <Section title="Topic sheet" right={<span className="text-[11px] font-ibm-mono text-stone-500">{data.topicProgress.filter((t) => t.status === 'completed').length}/{data.topicProgress.length} topics complete</span>}>
        {data.topicProgress.length ? (
          <ul className="space-y-2">
            {data.topicProgress.map((t) => {
              const st = TOPIC_STATUS[t.status];
              const isOpen = Boolean(open[t.topicId]);
              return (
                <li key={t.topicId} className="rounded-lg border border-stone-200 dark:border-stone-800">
                  <button type="button" onClick={() => setOpen((o) => ({ ...o, [t.topicId]: !o[t.topicId] }))} aria-expanded={isOpen}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-left cursor-pointer">
                    {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    {t.status === 'locked' && <Lock size={13} className="text-stone-500" />}
                    <span className="flex-1 min-w-0 text-sm font-medium text-stone-900 dark:text-stone-100 truncate">{t.title}</span>
                    <span className="text-[11px] font-ibm-mono text-stone-500 hidden sm:inline">{t.completed}/{t.total}</span>
                    <span className="w-24 hidden sm:block"><Bar percent={t.percent} cls={t.status === 'completed' ? 'bg-emerald-600' : 'bg-amber-600'} /></span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${st.cls}`}>{st.label}</span>
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3 space-y-1.5">
                      {t.status === 'locked' && <p className="text-[11px] text-stone-500 dark:text-stone-400">Complete the prerequisite topics first — solves here are recorded, but roadmap progress counts once they are done.</p>}
                      {(assignmentsByTopic[t.topicId] || []).map((a) => (
                        <div key={a._id || a.questionId} className="flex items-center gap-2 text-xs">
                          {a.status === 'completed' ? <CheckCircle2 size={14} className="text-emerald-600" /> : <Circle size={14} className="text-stone-400" />}
                          <span className="flex-1 truncate text-stone-800 dark:text-stone-200">{a.title}</span>
                          <CompanyMarks companies={a.companies} maxVisible={2} />
                          <span className="text-stone-500 capitalize">{a.difficulty}</span>
                          <Link to={`/student/questions/${a.questionId}`} className="text-amber-700 dark:text-amber-400 font-semibold">Open</Link>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-stone-500 dark:text-stone-400 inline-flex items-center gap-1.5"><AlertCircle size={14} className="text-amber-600" /> Your sheet fills in once validated, approved questions exist for your level. Ordinary practice remains available.</p>
        )}
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Section title="Assessments you can take now">
          {eligible.length ? (
            <ul className="space-y-2">
              {eligible.map((e) => {
                const key = `${e.assessmentType}:${e.topicId || e.targetLevel}`;
                return (
                  <li key={key} className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-stone-800 dark:text-stone-200">{e.label}</span>
                    <button type="button" disabled={busy === key} onClick={() => startAssessment(e, key)} className="btn-secondary btn-sm">Start</button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-xs text-stone-500 dark:text-stone-400">Nothing is available right now. Finish your current topics to unlock the next assessment.</p>}
        </Section>
        <Section title="Latest result">
          {latest ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="capitalize text-stone-800 dark:text-stone-200">{latest.assessmentType.replace(/_/g, ' ')} ({latest.targetLevel})</span>
                <span className={`text-[11px] px-2 py-0.5 rounded font-semibold ${latest.evaluation?.passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}`}>
                  {latest.evaluation?.passed ? 'Passed' : 'Needs practice'}
                </span>
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400">Score {latest.evaluation?.percentage ?? 0}% · attempt #{latest.retakeNumber}</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">{latest.evaluation?.passed ? 'Great work — continue with your next topics.' : 'Practice the weak topics in your plan, then reassess when it unlocks.'}</p>
            </div>
          ) : <p className="text-xs text-stone-500 dark:text-stone-400">No completed learning assessments yet.</p>}
        </Section>
      </div>

      {data.skillProfiles?.length > 0 && (
        <Section title="Skill mastery">
          <div className="flex flex-wrap gap-2">
            {data.skillProfiles.map((sp) => (
              <span key={`${sp.topicId}:${sp.subtopicId}`} className={`text-[11px] px-2 py-1 rounded ${MASTERY_CLS[sp.masteryStatus] || 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'}`}>
                {sp.subtopicId.split('.').pop().replace(/-/g, ' ')}: {sp.masteryScore === null || sp.masteryScore === undefined ? 'Not assessed' : `${sp.masteryScore}%`}
              </span>
            ))}
          </div>
        </Section>
      )}

      <CompanyPreferenceEditor state={state} companies={companyOptions} onDone={load} />
    </div>
  );
};

export default LearningPathPanel;
