import ScrollReveal from '../components/ScrollReveal';

export default function AudienceSection() {
  const teacherItems = [
    'Create questions with up to 20 hidden test cases.',
    'Set per-question time and memory limits.',
    'See which students have submitted and which have not.',
    'Open any submission and leave written feedback.',
    'Download the results table for a question.',
  ];

  const studentItems = [
    'Write and submit code from any browser.',
    'See your result immediately after submission.',
    'Read written feedback from your teacher.',
    'Review all your past submissions in one place.',
  ];

  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#f1f9f4]" id="audience">
      <div className="w-full px-5 box-border">
        <ScrollReveal direction="up" delay={0}>
          <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">WHO IT IS FOR</span>
          <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">Built for the classroom, not the interview.</h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-[#e0dbce] border border-[#e0dbce] mt-9 w-full">
          {/* Teacher block */}
          <ScrollReveal direction="up" delay={100} className="bg-[#fffefa] p-8 md:p-9 flex flex-col">
            <h3 className="font-ibm-mono text-xl font-semibold text-[#1c1917] mb-5">FOR TEACHERS</h3>
            <ul className="list-none m-0 mb-6 p-0 flex flex-col gap-2.5">
              {teacherItems.map((item) => (
                <li key={item} className="font-ibm-sans text-[0.92rem] text-[#5f5b55] flex items-start leading-snug max-w-[65ch]">
                  <span className="text-[#b45309] mr-2.5 font-ibm-mono font-bold shrink-0">+</span>{item}
                </li>
              ))}
            </ul>
            {/* Teacher mockup */}
            <div className="border border-[#e0dbce] bg-[#f6f4ee] overflow-hidden mt-auto">
              <div className="bg-[#edeae1] border-b border-[#e0dbce] px-3.5 py-2 font-vt323 text-[0.95rem] tracking-wider text-[#8c857b]">STUDENT SUBMISSIONS</div>
              <table className="w-full border-collapse font-ibm-mono text-[0.78rem]">
                <thead>
                  <tr>
                    <th className="font-vt323 text-[0.85rem] text-[#8c857b] tracking-wider text-left px-3 py-2 border-b border-[#e0dbce] bg-[#edeae1]">STUDENT</th>
                    <th className="font-vt323 text-[0.85rem] text-[#8c857b] tracking-wider text-left px-3 py-2 border-b border-[#e0dbce] bg-[#edeae1]">STATUS</th>
                    <th className="font-vt323 text-[0.85rem] text-[#8c857b] tracking-wider text-left px-3 py-2 border-b border-[#e0dbce] bg-[#edeae1]">SUBMITTED</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="text-[#5f5b55] px-3 py-2 border-b border-[#e0dbce]">Priya S.</td>
                    <td className="text-emerald-700 font-semibold px-3 py-2 border-b border-[#e0dbce]">ACCEPTED</td>
                    <td className="text-[#5f5b55] px-3 py-2 border-b border-[#e0dbce]">14 Nov 09:12 AM</td>
                  </tr>
                  <tr>
                    <td className="text-[#5f5b55] px-3 py-2 border-b border-[#e0dbce]">Rahul K.</td>
                    <td className="text-red-700 font-semibold px-3 py-2 border-b border-[#e0dbce]">WRONG ANSWER</td>
                    <td className="text-[#5f5b55] px-3 py-2 border-b border-[#e0dbce]">14 Nov 10:33 AM</td>
                  </tr>
                  <tr>
                    <td className="text-[#5f5b55] px-3 py-2 border-b border-[#e0dbce]">Ananya M.</td>
                    <td className="text-[#8c857b] px-3 py-2 border-b border-[#e0dbce]">NOT SUBMITTED</td>
                    <td className="text-[#5f5b55] px-3 py-2 border-b border-[#e0dbce]">&mdash;</td>
                  </tr>
                  <tr>
                    <td className="text-[#5f5b55] px-3 py-2 border-b-0">Vikram D.</td>
                    <td className="text-emerald-700 font-semibold px-3 py-2 border-b-0">ACCEPTED</td>
                    <td className="text-[#5f5b55] px-3 py-2 border-b-0">14 Nov 08:55 AM</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ScrollReveal>

          {/* Student block */}
          <ScrollReveal direction="up" delay={220} className="bg-[#fffefa] p-8 md:p-9 flex flex-col">
            <h3 className="font-ibm-mono text-xl font-semibold text-[#1c1917] mb-5">FOR STUDENTS</h3>
            <ul className="list-none m-0 mb-6 p-0 flex flex-col gap-2.5">
              {studentItems.map((item) => (
                <li key={item} className="font-ibm-sans text-[0.92rem] text-[#5f5b55] flex items-start leading-snug max-w-[65ch]">
                  <span className="text-[#b45309] mr-2.5 font-ibm-mono font-bold shrink-0">+</span>{item}
                </li>
              ))}
            </ul>
            {/* Student mockup */}
            <div className="border border-[#e0dbce] bg-[#f6f4ee] overflow-hidden mt-auto">
              <div className="bg-[#edeae1] border-b border-[#e0dbce] px-3.5 py-2 font-vt323 text-[0.95rem] tracking-wider text-[#8c857b]">SUBMISSION RESULT</div>
              <div className="p-3.5 bg-[#edeae1] font-ibm-mono text-[0.78rem] leading-[1.7]">
                <div className="block"><span className="text-[#a24a08] font-semibold">import </span><span className="text-[#166534]">java.util.Scanner</span><span>;</span></div>
                <div className="block"><span className="text-[#a24a08] font-semibold">public class </span><span className="text-[#1c1917]">Main</span><span> {'{'}</span></div>
                <div className="block"><span>{"    "}</span><span className="text-[#a24a08] font-semibold">public static void </span><span className="text-[#1c1917]">main</span><span>(String[] args) {'{'}</span></div>
                <div className="block"><span>{"        "}</span><span>Scanner sc = </span><span className="text-[#a24a08] font-semibold">new </span><span className="text-[#1c1917]">Scanner</span><span>(System.in);</span></div>
                <div className="block"><span>{"        "}</span><span className="text-[#a24a08] font-semibold">int </span><span>a = sc.nextInt(), b = sc.nextInt();</span></div>
                <div className="block"><span>{"        "}</span><span>System.out.println(a + b);</span></div>
                <div className="block"><span>{"    "}</span><span>{'}'}</span></div>
                <div className="block"><span>{'}'}</span></div>
              </div>
              <div className="font-ibm-mono text-[0.82rem] text-[#8c857b] px-3.5 py-2.5 border-t border-[#e0dbce] bg-[#f6f4ee]">
                VERDICT: <span className="text-emerald-700 font-semibold">ACCEPTED</span> &mdash; 3/3 test cases passed
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
