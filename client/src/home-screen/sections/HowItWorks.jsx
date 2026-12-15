import ScrollReveal from '../components/ScrollReveal';

export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Teacher publishes the question',
      body: 'The teacher writes a question, adds test cases with expected output, and sets a time limit. The question is published when ready.',
    },
    {
      num: '02',
      title: 'Student submits code',
      body: 'The student reads the problem in the browser, writes code in the built-in editor, and submits without installing any local tools.',
    },
    {
      num: '03',
      title: 'Server evaluates and records the result',
      body: 'The server compiles the code and runs it against every test case. Passed, failed, and error details are logged to both the student and the teacher immediately.',
    },
  ];

  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#eef6fb]" id="how-it-works">
      <div className="w-full px-5 box-border">
        <ScrollReveal direction="up" delay={0}>
          <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">WORKFLOW</span>
          <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">Three steps from question to result.</h2>
        </ScrollReveal>

        <div className="mt-9 grid grid-cols-1 md:grid-cols-3 border border-[#e0dbce] w-full">
          {steps.map((step, idx) => (
            <ScrollReveal
              key={step.num}
              direction="up"
              delay={idx * 140}
              className="p-8 md:p-9 bg-[#fffefa] border-b md:border-b-0 md:border-r border-[#e0dbce] last:border-b-0 last:border-r-0 flex flex-col box-border"
            >
              <span className="font-ibm-mono text-[2.2rem] font-bold text-[#b45309] mb-5 block leading-none">{step.num}</span>
              <h3 className="font-ibm-mono text-[1.1rem] font-semibold text-[#1c1917] mb-3 leading-snug">{step.title}</h3>
              <p className="font-ibm-sans text-[0.95rem] text-[#5f5b55] leading-relaxed max-w-[65ch] m-0">{step.body}</p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
