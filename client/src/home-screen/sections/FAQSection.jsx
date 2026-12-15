import { useState } from 'react';
import ScrollReveal from '../components/ScrollReveal';

const FAQS = [
  {
    q: 'Do students need to install anything?',
    a: 'No. The editor and runtime are in the browser. Students need only a stable internet connection and a supported browser.',
  },
  {
    q: 'What languages are supported?',
    a: 'Java, C++, Python, and C. The teacher selects which languages are allowed per question.',
  },
  {
    q: 'Can a teacher see a student\'s code?',
    a: 'Yes. Teachers can open any submission from any student and read the full source code and evaluation result.',
  },
  {
    q: 'How is code evaluated?',
    a: 'Code is compiled and executed on the server. Each test case runs separately in sequence. Time and memory limits set by the teacher are enforced per test case.',
  },
  {
    q: 'Is webcam monitoring required for every assignment?',
    a: 'No. Proctoring must be enabled per question by the teacher. Standard assignments have no monitoring of any kind.',
  },
  {
    q: 'What happens if a submission exceeds the time limit?',
    a: 'The process is killed and the result is marked Time Limit Exceeded. The student sees this in their submission history along with how many test cases passed before the limit was hit.',
  },
];

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState(null);

  const toggle = (idx) => setOpenIdx(openIdx === idx ? null : idx);

  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#faf6ec]" id="faq">
      <div className="w-full px-5 box-border">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(280px,1fr)_minmax(460px,1.5fr)] gap-10 items-start w-full">
          <ScrollReveal direction="up" delay={0} className="flex flex-col">
            <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">FAQ</span>
            <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">Common questions.</h2>
            <p className="font-ibm-sans text-base text-[#5f5b55] max-w-[65ch] mb-5 leading-relaxed">
              Answers to questions teachers and students ask before using BinariKode in classes and lab examinations.
            </p>
            <div className="border border-[#e0dbce] bg-[#fffefa] p-6 mt-2">
              <div className="font-vt323 text-base tracking-wider text-[#b45309] block mb-1.5">HAVE OTHER QUESTIONS?</div>
              <p className="font-ibm-sans text-[0.88rem] text-[#5f5b55] m-0 mb-4 leading-normal max-w-[65ch]">
                Reach out directly to the platform administrator or your department coordinator.
              </p>
              <a href="mailto:binarikode@gmail.com" className="font-ibm-mono text-[0.85rem] text-[#b45309] font-medium hover:underline">
                binarikode@gmail.com &rarr;
              </a>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={150} className="border border-[#e0dbce] bg-[#fffefa] w-full">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="border-b border-[#e0dbce] last:border-b-0">
                <button
                  className="w-full flex justify-between items-center gap-3 px-5.5 py-4.5 bg-transparent hover:bg-[#edeae1] border-none cursor-pointer text-left text-[#1c1917] font-ibm-mono text-[0.95rem] font-medium transition-colors"
                  onClick={() => toggle(idx)}
                  aria-expanded={openIdx === idx}
                >
                  {faq.q}
                  <span className={`font-ibm-mono text-[#8c857b] shrink-0 text-base transition-transform duration-150 ${openIdx === idx ? 'rotate-90' : ''}`}>&gt;</span>
                </button>
                <div className={`px-5.5 pb-4.5 font-ibm-sans text-[0.92rem] text-[#5f5b55] leading-relaxed border-t border-[#e0dbce] bg-[#f6f4ee] max-w-[65ch] ${openIdx === idx ? 'block pt-3' : 'hidden'}`}>
                  {faq.a}
                </div>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
