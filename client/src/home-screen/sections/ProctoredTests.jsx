import ScrollReveal from '../components/ScrollReveal';

export default function ProctoredTests() {
  const cards = [
    {
      icon: '[CAM]',
      title: 'Webcam snapshots',
      body: 'The browser requests webcam access at exam start. Snapshots are taken at random intervals and stored for the teacher to review.',
    },
    {
      icon: '[TAB]',
      title: 'Tab-switch logging',
      body: 'Every time a student switches tabs or windows during a proctored session, the event is logged with a precise timestamp.',
    },
    {
      icon: '[LOG]',
      title: 'Violation report',
      body: 'After the exam, the teacher sees a table of events per student — tab switches, snapshot timestamps, and total violation count.',
    },
  ];

  const logRows = [
    { time: '09:14:03', event: 'TAB SWITCH DETECTED', student: 'Rahul K.', warn: true },
    { time: '09:17:40', event: 'WEBCAM SNAPSHOT TAKEN', student: 'Rahul K.', warn: false },
    { time: '09:22:11', event: 'TAB SWITCH DETECTED', student: 'Priya S.', warn: true },
    { time: '09:22:51', event: 'TAB SWITCH DETECTED', student: 'Priya S.', warn: true },
    { time: '09:30:00', event: 'EXAM ENDED', student: '\u2014', warn: false },
  ];

  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#fcf3e8]" id="proctoring">
      <div className="w-full px-5 box-border">
        <ScrollReveal direction="up" delay={0}>
          <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">EXAM INTEGRITY</span>
          <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">Built-in monitoring for formal assessments.</h2>
          <p className="font-ibm-sans text-base text-[#5f5b55] max-w-[65ch] mb-5 leading-relaxed">
            Proctoring is optional and must be enabled per question by the teacher.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[#e0dbce] border border-[#e0dbce] mt-9 w-full">
          {cards.map((card, idx) => (
            <ScrollReveal key={card.title} direction="up" delay={idx * 130} className="bg-[#fffefa] p-7 md:p-8">
              <span className="font-vt323 text-2xl text-[#b45309] block mb-3">{card.icon}</span>
              <h3 className="font-ibm-mono text-base font-semibold text-[#1c1917] mb-2">{card.title}</h3>
              <p className="font-ibm-sans text-[0.9rem] text-[#5f5b55] m-0 leading-relaxed max-w-[65ch]">{card.body}</p>
            </ScrollReveal>
          ))}
        </div>

        {/* Violation log mockup */}
        <ScrollReveal direction="up" delay={200} className="mt-7 border border-[#e0dbce] bg-[#fffefa] w-full">
          <div className="bg-[#edeae1] border-b border-[#e0dbce] px-4.5 py-2.5 font-vt323 text-[0.95rem] tracking-wider text-[#8c857b]">
            SAMPLE VIOLATION LOG &mdash; Exam: Midterm Lab Test &mdash; 14 Nov 2024
          </div>
          <div className="flex flex-col">
            {logRows.map((row, idx) => (
              <div key={idx} className={`flex flex-wrap md:flex-nowrap items-center px-4.5 py-2.5 border-b border-[#e0dbce] last:border-b-0 font-ibm-mono text-[0.82rem] gap-1.5 md:gap-0 ${row.warn ? 'bg-red-50' : ''}`}>
                <span className="text-[#8c857b] w-[90px] shrink-0">{row.time}</span>
                <span className="text-[#cac4b5] px-4 shrink-0 hidden md:inline">|</span>
                <span className={`flex-1 ${row.warn ? 'text-red-700 font-semibold' : 'text-[#5f5b55]'}`}>{row.event}</span>
                <span className="text-[#cac4b5] px-4 shrink-0 hidden md:inline">|</span>
                <span className="text-[#8c857b] w-[140px] text-right shrink-0 ml-auto md:ml-0">{row.student}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
