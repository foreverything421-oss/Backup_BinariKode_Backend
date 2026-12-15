import ScrollReveal from '../components/ScrollReveal';

export default function ProductShowcase() {
  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#faf6ec]">
      <div className="w-full px-5 box-border">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,1fr)_minmax(460px,1.45fr)] gap-12 items-center w-full">
          <div className="flex flex-col">
            <ScrollReveal direction="up" delay={0}>
              <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">THE PLATFORM</span>
              <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">One place to code, submit, and get reviewed.</h2>
              <p className="font-ibm-sans text-base text-[#5f5b55] max-w-[65ch] mb-5 leading-relaxed">
                A self-contained browser workspace built specifically for college computer science.
                Students solve problems in real time with instant test case execution and no local toolchain configuration.
              </p>
            </ScrollReveal>
            <div className="flex flex-col gap-4 mt-2.5">
              <ScrollReveal direction="up" delay={120}>
                <div className="flex gap-3.5 items-start">
                  <span className="font-vt323 text-lg text-[#b45309] shrink-0 leading-tight">[01]</span>
                  <div>
                    <h4 className="font-ibm-mono text-[0.95rem] font-semibold text-[#1c1917] mb-1">Zero setup required</h4>
                    <p className="font-ibm-sans text-[0.88rem] text-[#5f5b55] m-0 leading-normal max-w-[65ch]">Runs entirely in modern web browsers with standard keyboard shortcuts and syntax highlighting.</p>
                  </div>
                </div>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={220}>
                <div className="flex gap-3.5 items-start">
                  <span className="font-vt323 text-lg text-[#b45309] shrink-0 leading-tight">[02]</span>
                  <div>
                    <h4 className="font-ibm-mono text-[0.95rem] font-semibold text-[#1c1917] mb-1">Instant feedback</h4>
                    <p className="font-ibm-sans text-[0.88rem] text-[#5f5b55] m-0 leading-normal max-w-[65ch]">Sample inputs run immediately; hidden test suites validate edge cases and resource consumption.</p>
                  </div>
                </div>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={320}>
                <div className="flex gap-3.5 items-start">
                  <span className="font-vt323 text-lg text-[#b45309] shrink-0 leading-tight">[03]</span>
                  <div>
                    <h4 className="font-ibm-mono text-[0.95rem] font-semibold text-[#1c1917] mb-1">Direct teacher grading</h4>
                    <p className="font-ibm-sans text-[0.88rem] text-[#5f5b55] m-0 leading-normal max-w-[65ch]">Submissions, timestamps, and execution reports are recorded for automated and manual evaluation.</p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>

          <ScrollReveal direction="left" delay={150} duration={700} className="w-full min-w-0">
            <div className="border border-[#cac4b5] bg-[#fffefa] overflow-hidden w-full">
              {/* Title bar */}
              <div className="bg-[#edeae1] border-b border-[#cac4b5] px-4 py-2.5 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="block w-2.5 h-2.5 border border-[#cac4b5] bg-[#f6f4ee]"></span>
                  <span className="block w-2.5 h-2.5 border border-[#cac4b5] bg-[#f6f4ee]"></span>
                  <span className="block w-2.5 h-2.5 border border-[#cac4b5] bg-[#f6f4ee]"></span>
                </div>
                <span className="font-ibm-mono text-xs text-[#8c857b] ml-1">BinariKode &mdash; code-submission.session</span>
              </div>

              {/* Split content */}
              <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] min-h-[380px]">
                {/* Left: Problem statement */}
                <div className="border-b md:border-b-0 md:border-r border-[#e0dbce] p-4.5 overflow-auto">
                  <div className="font-ibm-mono text-[0.92rem] font-semibold text-[#1c1917] mb-1">Sum of Two Numbers</div>
                  <div className="font-vt323 text-[0.95rem] text-[#8c857b] mb-3 tracking-wider">EASY &nbsp;|&nbsp; TIME: 2000ms</div>
                  <p className="font-ibm-sans text-[0.82rem] text-[#5f5b55] leading-normal mb-3.5 max-w-[65ch]">
                    Read two integers from stdin and print their sum on a single line.
                  </p>
                  <div className="bg-[#edeae1] border border-[#e0dbce] p-2 mb-2">
                    <div className="font-vt323 text-[0.8rem] text-[#8c857b] tracking-wider">INPUT</div>
                    <div className="font-ibm-mono text-[0.8rem] text-[#1c1917] block mb-0.5">3 5</div>
                    <div className="font-vt323 text-[0.8rem] text-[#8c857b] tracking-wider">OUTPUT</div>
                    <div className="font-ibm-mono text-[0.8rem] text-[#1c1917] block mb-0.5">8</div>
                  </div>
                  <div className="bg-[#edeae1] border border-[#e0dbce] p-2 mb-2">
                    <div className="font-vt323 text-[0.8rem] text-[#8c857b] tracking-wider">INPUT</div>
                    <div className="font-ibm-mono text-[0.8rem] text-[#1c1917] block mb-0.5">10 -3</div>
                    <div className="font-vt323 text-[0.8rem] text-[#8c857b] tracking-wider">OUTPUT</div>
                    <div className="font-ibm-mono text-[0.8rem] text-[#1c1917] block mb-0.5">7</div>
                  </div>
                </div>

                {/* Right: Code editor */}
                <div className="flex flex-col">
                  <div className="border-b border-[#e0dbce] flex">
                    <span className="font-vt323 text-[0.95rem] tracking-wider px-4 py-1.5 text-[#b45309] bg-[#fffefa] border-r border-[#e0dbce] cursor-default">JAVA</span>
                  </div>
                  <div className="flex-1 overflow-auto py-3.5">
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">1</span><span className="pr-4.5 text-[#5f5b55]"><span className="text-[#a24a08] font-semibold">import </span><span className="text-[#166534]">java.util.Scanner</span><span>;</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">2</span><span className="pr-4.5 text-[#5f5b55]"></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">3</span><span className="pr-4.5 text-[#5f5b55]"><span className="text-[#a24a08] font-semibold">public class </span><span className="text-[#1c1917]">Main</span><span> {'{'}</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">4</span><span className="pr-4.5 text-[#5f5b55]"><span>{"    "}</span><span className="text-[#a24a08] font-semibold">public static void </span><span className="text-[#1c1917]">main</span><span>(String[] args) {'{'}</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">5</span><span className="pr-4.5 text-[#5f5b55]"><span>{"        "}</span><span>Scanner sc = </span><span className="text-[#a24a08] font-semibold">new </span><span className="text-[#1c1917]">Scanner</span><span>(System.in);</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">6</span><span className="pr-4.5 text-[#5f5b55]"><span>{"        "}</span><span className="text-[#a24a08] font-semibold">int </span><span>a = sc.nextInt(), b = sc.nextInt();</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">7</span><span className="pr-4.5 text-[#5f5b55]"><span>{"        "}</span><span>System.out.println(a + b);</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">8</span><span className="pr-4.5 text-[#5f5b55]"><span>{"    "}</span><span>{'}'}</span></span></div>
                    <div className="flex font-ibm-mono text-[0.8rem] leading-[1.8]"><span className="min-w-[34px] pl-3.5 pr-2 text-right text-[#8c857b] select-none shrink-0">9</span><span className="pr-4.5 text-[#5f5b55]"><span>{'}'}</span></span></div>
                  </div>
                  <div className="border-t border-[#e0dbce] px-4.5 py-2.5 flex items-center gap-2.5 bg-[#edeae1]">
                    <span className="font-ibm-mono text-[0.78rem] text-[#8c857b] border border-[#e0dbce] px-2 py-0.5 cursor-default">[ RUN ]</span>
                    <span className="font-ibm-mono text-[0.78rem] text-[#8c857b] border border-[#e0dbce] px-2 py-0.5 cursor-default">[ SUBMIT ]</span>
                    <span className="font-vt323 text-[0.95rem] tracking-wider text-emerald-600 ml-auto">Last result: ACCEPTED</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
