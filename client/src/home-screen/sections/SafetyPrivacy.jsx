import ScrollReveal from '../components/ScrollReveal';

const items = [
  {
    marker: '01',
    title: 'Sandboxed execution',
    body: 'Code runs in an isolated process with no outbound network access. It cannot contact external hosts or read files outside its working directory.',
  },
  {
    marker: '02',
    title: 'Test cases stay on the server',
    body: 'Test case inputs and expected outputs are stored on the server and are never sent to the student\'s browser.',
  },
  {
    marker: '03',
    title: 'Exam media is restricted',
    body: 'Webcam snapshots taken during proctored sessions are stored securely and are accessible only to the student\'s assigned teacher.',
  },
  {
    marker: '04',
    title: 'No third-party data sharing',
    body: 'Session tokens expire automatically after seven days. No personal data is sold, shared, or used for advertising of any kind.',
  },
];

export default function SafetyPrivacy() {
  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#f1f9f4]">
      <div className="w-full px-5 box-border">
        <ScrollReveal direction="up" delay={0}>
          <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">DATA AND EXECUTION</span>
          <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">What we do and do not do.</h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-[#e0dbce] border border-[#e0dbce] mt-9 w-full">
          {items.map((item, idx) => (
            <ScrollReveal key={item.marker} direction="up" delay={idx * 110} className="bg-[#fffefa] p-7 md:p-8">
              <span className="font-vt323 text-xl text-[#b45309] block mb-2.5">{item.marker}</span>
              <h3 className="font-ibm-mono text-base font-semibold text-[#1c1917] mb-2">{item.title}</h3>
              <p className="font-ibm-sans text-[0.88rem] text-[#5f5b55] m-0 leading-relaxed max-w-[65ch]">{item.body}</p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
