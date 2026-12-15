import ScrollReveal from '../components/ScrollReveal';

const HEAT = [0, 1, 0, 2, 3, 0, 1, 2, 0, 1, 3, 4, 2, 0, 1, 0, 3, 2, 1, 4, 2, 0, 1, 2, 3, 1, 0, 2];
const SHADE = ['bg-[#ece8dc]', 'bg-amber-200', 'bg-amber-400', 'bg-amber-600', 'bg-amber-800'];

const Frame = ({ title, tag, accent, tint, children }) => (
  <div className={`flex flex-col rounded-2xl border border-[#e0dbce] ${tint} shadow-sm overflow-hidden`}>
    <div className={`h-1.5 bg-gradient-to-r ${accent}`} />
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#efeadd]">
      <span className="font-ibm-sans text-sm font-semibold text-[#1c1917]">{title}</span>
      <span className="font-ibm-mono text-[0.65rem] font-semibold px-2 py-0.5 rounded-md bg-[#f3ede0] text-[#a24a08]">{tag}</span>
    </div>
    <div className="p-4 flex-1 space-y-3">{children}</div>
  </div>
);

const Bar = ({ pct, cls }) => <div className="h-1.5 rounded-full bg-[#ece8dc]"><div className={`h-full rounded-full ${cls}`} style={{ width: `${pct}%` }} /></div>;

export default function DashboardGlimpse() {
  return (
    <section className="w-full py-20 border-t border-[#e0dbce] bg-gradient-to-b from-[#fdf2e1] via-[#f3f6fb] to-[#eef8f2]">
      <div className="w-full px-5">
        <ScrollReveal direction="up">
          <span className="font-ibm-mono text-xs font-semibold tracking-[2px] text-[#b45309] uppercase">Inside the platform</span>
          <h2 className="mt-2 font-ibm-sans text-[clamp(1.6rem,2.8vw,2.3rem)] font-bold text-[#1c1917] leading-tight">One platform, a dashboard for every role.</h2>
          <p className="mt-3 max-w-[62ch] text-base text-[#5f5b55] leading-relaxed">Students track their practice and growth, faculty review and grade, and the Learning Path guides every learner from basics to placement-ready.</p>
        </ScrollReveal>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <ScrollReveal direction="up" delay={80} className="h-full">
            <Frame title="Student dashboard" tag="STUDENT" accent="from-amber-500 to-orange-500" tint="bg-[#fff8e8]">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-amber-50 border border-amber-200 py-2"><div className="text-lg font-bold text-amber-800">#2</div><div className="text-[0.65rem] text-amber-700">College rank</div></div>
                <div className="rounded-xl bg-sky-50 border border-sky-200 py-2"><div className="text-lg font-bold text-sky-800">#2</div><div className="text-[0.65rem] text-sky-700">Dept rank</div></div>
              </div>
              <div>
                <div className="text-[0.7rem] font-semibold text-[#8c857b] mb-1.5">CODING ACTIVITY</div>
                <div className="grid grid-flow-col grid-rows-4 gap-1">{HEAT.map((h, i) => <span key={i} className={`h-3 rounded-[3px] ${SHADE[h]}`} />)}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">{['Array', 'Hash Table', 'DP'].map((t) => <span key={t} className="text-[0.7rem] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">{t}</span>)}</div>
            </Frame>
          </ScrollReveal>
          <ScrollReveal direction="up" delay={160} className="h-full">
            <Frame title="Teacher dashboard" tag="FACULTY" accent="from-sky-500 to-indigo-500" tint="bg-[#f0f7ff]">
              {[['Arrays Lab Test', 'Reviewed', 'bg-emerald-100 text-emerald-700', 92], ['Loops Assessment', 'In review', 'bg-amber-100 text-amber-700', 64], ['Weekly Contest', 'Live', 'bg-sky-100 text-sky-700', 38]].map(([n, s, c, p]) => (
                <div key={n} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm"><span className="font-medium text-[#1c1917]">{n}</span><span className={`text-[0.65rem] font-semibold px-2 py-0.5 rounded-full ${c}`}>{s}</span></div>
                  <Bar pct={p} cls="bg-gradient-to-r from-sky-400 to-indigo-500" />
                </div>
              ))}
              <div className="text-[0.7rem] text-[#8c857b]">Submissions, batches and proctoring logs in one place.</div>
            </Frame>
          </ScrollReveal>
          <ScrollReveal direction="up" delay={240} className="h-full md:col-span-2 lg:col-span-1">
            <Frame title="Learning Path" tag="NEW" accent="from-emerald-500 to-teal-500" tint="bg-[#effaf4]">
              <div>
                <div className="flex justify-between text-xs text-[#5f5b55] mb-1"><span>Newbie · Level progress</span><span className="font-semibold text-emerald-700">62%</span></div>
                <Bar pct={62} cls="bg-gradient-to-r from-emerald-400 to-teal-500" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[0.7rem] font-semibold">
                <span className="rounded-lg py-2 bg-emerald-100 text-emerald-700">Newbie</span>
                <span className="rounded-lg py-2 bg-[#ece8dc] text-[#8c857b]">Intermediate</span>
                <span className="rounded-lg py-2 bg-[#ece8dc] text-[#8c857b]">Pro</span>
              </div>
              {["Today: Loops · 45 min", 'Topic check unlocked', 'Practice in Java, Python, C++ or pseudocode'].map((t) => (
                <div key={t} className="flex items-center gap-2 text-sm text-[#44403c]"><span className="h-2 w-2 rounded-full bg-teal-500" />{t}</div>
              ))}
            </Frame>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
