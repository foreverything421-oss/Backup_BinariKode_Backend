import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, CalendarClock, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import LevelBadge from '@/shared/components/LevelBadge';

const LEVEL_NAMES = { beginner: 'Beginner (Newbie)', intermediate: 'Intermediate', advanced: 'Advanced (Pro)' };
const MASTERY_BAR = {
  not_assessed: 'bg-stone-300 dark:bg-stone-600', weak: 'bg-red-500', learning: 'bg-amber-500',
  developing: 'bg-blue-500', proficient: 'bg-emerald-500', mastered: 'bg-purple-500',
};
const SEGMENTS = [
  { key: 'current', label: 'Current topic', cls: 'bg-amber-600' },
  { key: 'revision', label: 'Revision', cls: 'bg-blue-500' },
  { key: 'weak', label: 'Weak topics', cls: 'bg-rose-500' },
  { key: 'assessment', label: 'Mini assessment', cls: 'bg-emerald-600' },
];

const Card = ({ title, action, children, className = '' }) => (
  <div className={`card p-4 space-y-3 border border-stone-300 dark:border-[#292524] ${className}`}>
    <div className="flex items-center justify-between gap-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-400 font-ibm-mono">{title}</h4>
      {action}
    </div>
    {children}
  </div>
);

const Empty = ({ children }) => <p className="text-xs text-stone-500 dark:text-stone-400 py-2">{children}</p>;
const Bar = ({ percent, cls = 'bg-amber-600' }) => (
  <div className="h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
    <div className={`h-full rounded-full ${cls}`} style={{ width: `${Math.max(0, Math.min(100, percent || 0))}%` }} />
  </div>
);

/** 52-week activity grid from real per-day submission counts (Asia/Kolkata days, as aggregated by the server). */
const WEEKS = 52;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHADE = ['#e7e5e4', '#fde68a', '#fbbf24', '#d97706', '#92400e'];
const SHADE_DARK = ['#292524', '#78350f', '#b45309', '#d97706', '#fbbf24'];

const Heatmap = ({ days }) => {
  const [tip, setTip] = useState(null);
  const [todayMs] = useState(() => Date.now());
  const { weeks, months, total, activeDays, maxStreak } = useMemo(() => {
    const byDate = new Map(days.map((d) => [d.date, d]));
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
    const today = new Date(todayMs);
    const todayStr = fmt.format(today);
    const dow = new Date(`${todayStr}T00:00:00Z`).getUTCDay();
    const span = (WEEKS - 1) * 7 + dow + 1; // end on today's column, start on a Sunday
    const cells = [];
    for (let i = span - 1; i >= 0; i -= 1) {
      const date = fmt.format(new Date(today.getTime() - i * 86400000));
      cells.push({ date, ...(byDate.get(date) || { attempted: 0, accepted: 0 }) });
    }
    const w = [];
    for (let i = 0; i < cells.length; i += 7) w.push(cells.slice(i, i + 7));
    const m = [];
    let last = -1;
    w.forEach((col, x) => {
      const mo = Number(col[0].date.slice(5, 7)) - 1;
      if (mo !== last && (x === 0 || col[0].date.slice(8) <= '07')) { if (x > 1 || m.length === 0) m.push({ x, label: MONTHS[mo] }); last = mo; }
    });
    let run = 0, best = 0, active = 0;
    for (const c of cells) { if (c.attempted > 0) { active += 1; run += 1; best = Math.max(best, run); } else run = 0; }
    return { weeks: w, months: m, total: cells.reduce((n, c) => n + c.attempted, 0), activeDays: active, maxStreak: best };
  }, [days, todayMs]);
  const level = (n) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4);
  const C = 12, G = 3, LEFT = 0, TOP = 14;
  const width = LEFT + weeks.length * (C + G);
  const height = TOP + 7 * (C + G);
  return (
    <div className="space-y-2 relative">
      <div className="flex flex-wrap gap-x-4 text-[11px] text-stone-500 dark:text-stone-400 font-ibm-mono">
        <span>Total active days: <b className="text-stone-800 dark:text-stone-200">{activeDays}</b></span>
        <span>Max streak (past year): <b className="text-stone-800 dark:text-stone-200">{maxStreak}</b></span>
      </div>
      <style>{`.hm-cell{fill:var(--c)}.dark .hm-cell{fill:var(--d)}`}</style>
      <div className="relative">
      {tip && <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full -mt-1 px-2.5 py-1 rounded-md bg-stone-900 dark:bg-stone-100 text-stone-100 dark:text-stone-900 text-[11px] whitespace-nowrap shadow-lg" style={{ left: `${Math.min(88, Math.max(12, tip.left))}%`, top: `${tip.top}%` }}>{tip.text}</div>}
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block" role="img" aria-label={`Coding activity, ${total} submissions in the last 52 weeks`}>
        {months.map((m) => <text key={`${m.label}-${m.x}`} x={LEFT + m.x * (C + G)} y={9} fontSize="9" className="fill-stone-500 dark:fill-stone-400" fontFamily="monospace">{m.label}</text>)}
        {weeks.map((col, x) => col.map((c, y) => {
          const l = level(c.attempted);
          return (
            <rect key={c.date} className="hm-cell" onMouseEnter={() => setTip({ left: ((LEFT + x * (C + G) + C / 2) / width) * 100, top: ((TOP + y * (C + G)) / height) * 100, text: `${c.attempted === 0 ? 'No' : c.attempted} submission${c.attempted === 1 ? '' : 's'} on ${new Date(`${c.date}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}`, row: y })} onMouseLeave={() => setTip(null)} x={LEFT + x * (C + G)} y={TOP + y * (C + G)} width={C} height={C} rx="2.5"
              style={{ '--c': SHADE[l], '--d': SHADE_DARK[l] }}>
            </rect>
          );
        }))}
      </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-stone-500 dark:text-stone-400 font-ibm-mono">
        <span>{total} submissions · last 52 weeks</span>
        <span className="flex items-center gap-1">Less {SHADE.map((s, i) => <span key={i} className="w-2.5 h-2.5 rounded-[2px] hm-cell-legend" style={{ background: s }} />)} More</span>
      </div>
    </div>
  );
};

export const CodingActivityCard = ({ days }) => <Card title="Coding activity"><Heatmap days={days} /></Card>;

const ScoreChart = ({ items }) => (
  <div className="flex items-end gap-2 h-28" role="img" aria-label="Recent assessment scores">
    {items.map((a) => (
      <div key={a.id} className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1 h-full" title={`${a.title}: ${a.score}/${a.maxScore} (${a.percentage}%)`}>
        <span className="text-[10px] font-ibm-mono text-stone-600 dark:text-stone-400">{a.percentage}%</span>
        <div className={`w-full rounded-t ${a.percentage >= 60 ? 'bg-emerald-600' : 'bg-amber-600'}`} style={{ height: `${Math.max(4, a.percentage)}%` }} />
      </div>
    ))}
  </div>
);

export const LearningMiddle = ({ learning, stacked = false }) => {
  const [showAllMastery, setShowAllMastery] = useState(false);
  if (!learning?.enabled) {
    return (
      <Card title="Learning Path">
        <Empty>The structured Learning Path is not enabled for your institution yet. All practice problems remain available.</Empty>
        <Link to="/student/practice?tab=all" className="text-xs font-semibold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">Browse problems <ArrowRight size={12} /></Link>
      </Card>
    );
  }
  const plan = learning.plan;
  const mastery = showAllMastery ? learning.mastery : learning.mastery.slice(0, 5);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <Card title="Learning Path" className={stacked ? 'lg:col-span-12' : 'lg:col-span-5'} action={<Compass size={14} className="text-amber-700 dark:text-amber-400" />}>
        {learning.onboarded ? (
          <>
            <div>
              <div className="text-lg font-bold text-stone-900 dark:text-stone-100">{LEVEL_NAMES[learning.level] || learning.level}</div>
              <div className="text-xs text-stone-500 dark:text-stone-400 capitalize">
                {learning.stage === 'foundation' ? 'Foundation (remedial stage)' : String(learning.stage || '').replace(/_/g, ' ')}
                {learning.activeTopic ? ` · Active topic: ${learning.activeTopic.title}` : ''}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-ibm-mono text-stone-600 dark:text-stone-400">
                <span>Level progress</span><span>{learning.levelProgress.completed}/{learning.levelProgress.total} · {learning.levelProgress.percent}%</span>
              </div>
              <Bar percent={learning.levelProgress.percent} />
            </div>
          </>
        ) : <Empty>Complete the one-time onboarding to start your personalized path.</Empty>}
        <div className="flex justify-around pt-1">{learning.badges.map((b) => <LevelBadge key={b.level} {...b} size={46} />)}</div>
        <Link to="/student/practice?tab=learning" className="btn-primary btn-sm w-full inline-flex items-center justify-center gap-1.5">
          {learning.onboarded ? 'Continue Learning' : 'Start onboarding'} <ArrowRight size={14} />
        </Link>
      </Card>

      <Card title="Today's practice plan" className={stacked ? 'lg:col-span-6' : 'lg:col-span-3'}>
        {plan && plan.total > 0 ? (
          <>
            <div className="flex h-2.5 rounded-full overflow-hidden bg-stone-200 dark:bg-stone-800" role="img" aria-label="Time distribution">
              {SEGMENTS.map((s) => (plan.allocation?.[s.key] > 0
                ? <div key={s.key} className={s.cls} style={{ width: `${(plan.allocation[s.key] / plan.targetMinutes) * 100}%` }} title={`${s.label}: ${plan.allocation[s.key]} min`} /> : null))}
            </div>
            <ul className="space-y-1">
              {SEGMENTS.filter((s) => plan.allocation?.[s.key] > 0).map((s) => (
                <li key={s.key} className="flex items-center justify-between text-[11px] text-stone-600 dark:text-stone-400">
                  <span className="flex items-center gap-1.5"><span className={`w-2 h-2 rounded-sm ${s.cls}`} />{s.label}</span><span className="font-ibm-mono">{plan.allocation[s.key]} min</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-1.5 text-xs text-stone-700 dark:text-stone-300">
              <CheckCircle2 size={14} className="text-emerald-600" /> {plan.completed}/{plan.total} tasks · {plan.completedMinutes}/{plan.plannedMinutes} min
            </div>
          </>
        ) : <Empty>No tasks planned yet. Open Practice → Learning Path to generate today&apos;s plan.</Empty>}
        {learning.dueRevisions > 0 && <p className="text-[11px] text-stone-500 dark:text-stone-400">{learning.dueRevisions} revision{learning.dueRevisions === 1 ? '' : 's'} due</p>}
      </Card>

      <Card title="Topic mastery" className={stacked ? 'lg:col-span-6' : 'lg:col-span-4'}
        action={learning.mastery.length > 5 && (
          <button type="button" onClick={() => setShowAllMastery((v) => !v)} className="text-[11px] text-amber-700 dark:text-amber-400 inline-flex items-center gap-0.5 cursor-pointer">
            {showAllMastery ? <>Less <ChevronUp size={12} /></> : <>All {learning.mastery.length} <ChevronDown size={12} /></>}
          </button>
        )}>
        {mastery.length ? (
          <ul className="space-y-2">
            {mastery.map((m) => (
              <li key={m.topicId} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-stone-800 dark:text-stone-200 truncate pr-2">{m.title}</span>
                  <span className="font-ibm-mono text-stone-500 dark:text-stone-400 capitalize shrink-0">{m.score === null ? 'Not assessed' : `${m.score}% · ${m.status.replace(/_/g, ' ')}`}</span>
                </div>
                <Bar percent={m.score ?? 0} cls={MASTERY_BAR[m.status] || MASTERY_BAR.not_assessed} />
              </li>
            ))}
          </ul>
        ) : <Empty>Topics appear here once your learning sheet is generated.</Empty>}
      </Card>
    </div>
  );
};

const DashboardInsights = ({ onInsights, recentSlot, learningInColumn = false }) => {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let alive = true;
    studentService.getDashboardInsights()
      .then((res) => { if (alive) { setData(res.data?.data || null); setState('ready'); onInsights?.(res.data?.data || null); } })
      .catch(() => { if (alive) setState('error'); });
    return () => { alive = false; };
  }, [onInsights]);

  if (state === 'loading') return <div className="h-40 rounded-xl bg-stone-200 dark:bg-stone-800/60 animate-pulse" />;
  if (state === 'error' || !data) return <Card title="Insights"><Empty>Learning and activity insights are temporarily unavailable.</Empty></Card>;
  const a = data.assessments;
  return (
    <div className="space-y-4 dash-in">
      {!learningInColumn && <LearningMiddle learning={data.learning} />}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">{recentSlot}</div>
        <Card title="Language statistics" className="lg:col-span-5">
          {data.languages.length ? (
            <ul className="space-y-2">
              {data.languages.map((l) => (
                <li key={l.language} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="uppercase font-ibm-mono text-stone-800 dark:text-stone-200">{l.language}</span>
                    <span className="font-ibm-mono text-stone-500 dark:text-stone-400">{l.accepted}/{l.submissions} accepted · {l.acceptanceRate}%</span>
                  </div>
                  <Bar percent={l.acceptanceRate} cls="bg-emerald-600" />
                </li>
              ))}
            </ul>
          ) : <Empty>No submissions yet.</Empty>}
        </Card>
        <Card title="Assessment performance" className="lg:col-span-7">
          <div className="flex gap-6 text-xs text-stone-600 dark:text-stone-400">
            <span><strong className="text-lg text-stone-900 dark:text-stone-100 font-bold">{a.completed}</strong> completed</span>
            <span><strong className="text-lg text-stone-900 dark:text-stone-100 font-bold">{a.averagePercentage === null ? '—' : `${a.averagePercentage}%`}</strong> average score</span>
          </div>
          {a.recent.length ? <ScoreChart items={a.recent} /> : <Empty>{a.completed ? 'Scores are hidden until your faculty publishes results.' : 'No completed college assessments yet.'}</Empty>}
        </Card>
        <Card title="Upcoming assessments" className="lg:col-span-5" action={<Link to="/student/tests" className="text-[11px] text-amber-700 dark:text-amber-400">View all</Link>}>
          {a.upcoming.length ? (
            <ul className="space-y-2">
              {a.upcoming.map((t) => (
                <li key={t.id} className="flex items-start gap-2 text-xs">
                  <CalendarClock size={14} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
                  <div className="min-w-0">
                    <div className="font-semibold text-stone-900 dark:text-stone-100 truncate">{t.title}{t.live && <span className="ml-1.5 text-[10px] text-emerald-700 dark:text-emerald-400">LIVE</span>}</div>
                    <div className="text-stone-500 dark:text-stone-400 font-ibm-mono">{new Date(t.startTime).toLocaleString()} · {t.durationMinutes} min</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty>No upcoming assessments.</Empty>}
        </Card>
      </div>
    </div>
  );
};

export default DashboardInsights;
