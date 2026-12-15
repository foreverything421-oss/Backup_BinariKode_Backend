import { useState } from 'react';
import ScrollReveal from '../components/ScrollReveal';

const LANGS = {
  java: {
    label: 'JAVA',
    lines: [
      [['ck', 'import '], ['cs', 'java.util.Scanner'], ['', ';']],
      [],
      [['ck', 'public class '], ['cf', 'Main'], ['', ' {']],
      [['', '    '], ['ck', 'public static void '], ['cf', 'main'], ['', '(String[] args) {']],
      [['', '        '], ['', 'System.out.println('], ['cs', '"Hello, World!"'], ['', ');']],
      [['', '    }']],
      [['', '}']],
    ],
  },
  cpp: {
    label: 'C++',
    lines: [
      [['ck', '#include '], ['cs', '<iostream>']],
      [['ck', 'using namespace '], ['', 'std;']],
      [],
      [['ck', 'int '], ['cf', 'main'], ['', '() {']],
      [['', '    '], ['', 'cout '], ['ck', '<< '], ['cs', '"Hello, World!"'], ['ck', ' << '], ['', 'endl;']],
      [['', '    '], ['ck', 'return '], ['cn', '0'], ['', ';']],
      [['', '}']],
    ],
  },
  python: {
    label: 'PYTHON',
    lines: [
      [['cf', 'print'], ['', '('], ['cs', '"Hello, World!"'], ['', ')']],
    ],
  },
  c: {
    label: 'C',
    lines: [
      [['ck', '#include '], ['cs', '<stdio.h>']],
      [],
      [['ck', 'int '], ['cf', 'main'], ['', '() {']],
      [['', '    '], ['cf', 'printf'], ['', '('], ['cs', '"Hello, World!\\n"'], ['', ');']],
      [['', '    '], ['ck', 'return '], ['cn', '0'], ['', ';']],
      [['', '}']],
    ],
  },
};

export default function LanguagesSection() {
  const [active, setActive] = useState('java');
  const lang = LANGS[active];

  const getTokenClass = (cls) => {
    if (cls === 'ck') return 'text-[#a24a08] font-semibold';
    if (cls === 'cs') return 'text-[#166534]';
    if (cls === 'cf' || cls === 'cn') return 'text-[#1c1917]';
    return undefined;
  };

  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border bg-[#eff3fc]" id="languages">
      <div className="w-full px-5 box-border">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(300px,1fr)_minmax(460px,1.4fr)] gap-10 items-start w-full">
          <ScrollReveal direction="up" delay={0} className="flex flex-col">
            <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">SUPPORTED LANGUAGES</span>
            <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-4 leading-tight">Write in four languages.</h2>
            <p className="font-ibm-sans text-base text-[#5f5b55] max-w-[65ch] mb-5 leading-relaxed">
              Students choose from standard languages taught across college curricula.
              Compilers and interpreters execute directly on the evaluation runner with deterministic
              time and memory limits.
            </p>
            <div className="flex flex-col border border-[#e0dbce] bg-[#fffefa] mt-2">
              <div className="flex items-center gap-4 px-4.5 py-3 border-b border-[#e0dbce]">
                <span className="font-ibm-mono text-[0.85rem] font-bold text-[#b45309] w-[70px] shrink-0">JAVA</span>
                <span className="font-ibm-sans text-[0.86rem] text-[#5f5b55]">OpenJDK 17 LTS</span>
              </div>
              <div className="flex items-center gap-4 px-4.5 py-3 border-b border-[#e0dbce]">
                <span className="font-ibm-mono text-[0.85rem] font-bold text-[#b45309] w-[70px] shrink-0">C++</span>
                <span className="font-ibm-sans text-[0.86rem] text-[#5f5b55]">GCC 11 (C++17, -O2)</span>
              </div>
              <div className="flex items-center gap-4 px-4.5 py-3 border-b border-[#e0dbce]">
                <span className="font-ibm-mono text-[0.85rem] font-bold text-[#b45309] w-[70px] shrink-0">PYTHON</span>
                <span className="font-ibm-sans text-[0.86rem] text-[#5f5b55]">Python 3.10</span>
              </div>
              <div className="flex items-center gap-4 px-4.5 py-3 border-b-0">
                <span className="font-ibm-mono text-[0.85rem] font-bold text-[#b45309] w-[70px] shrink-0">C</span>
                <span className="font-ibm-sans text-[0.86rem] text-[#5f5b55]">GCC 11 (C11, -O2)</span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={150} duration={650} className="border border-[#e0dbce] bg-[#fffefa] w-full">
            {/* Tabs */}
            <div className="flex border-b border-[#e0dbce] bg-[#edeae1]">
              {Object.entries(LANGS).map(([key, val]) => (
                <button
                  key={key}
                  className={`font-vt323 text-base tracking-wider px-5.5 py-2 border-r border-[#e0dbce] last:border-r-0 cursor-pointer transition-colors ${
                    active === key ? 'text-[#b45309] bg-[#fffefa] font-bold' : 'text-[#5f5b55] hover:text-[#1c1917]'
                  }`}
                  onClick={() => setActive(key)}
                >
                  {val.label}
                </button>
              ))}
            </div>

            {/* Code panel */}
            <div className="block py-4 bg-[#fffefa]">
              <div>
                {lang.lines.map((tokens, lineIdx) => (
                  <div key={lineIdx} className="flex font-ibm-mono text-[0.82rem] leading-[1.8]">
                    <span className="min-w-[36px] pl-4.5 pr-2.5 text-right text-[#8c857b] select-none shrink-0">{lineIdx + 1}</span>
                    <span className="pr-4.5 text-[#5f5b55]">
                      {tokens.map((t, i) => (
                        <span key={i} className={getTokenClass(t[0])}>{t[1]}</span>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Output bar */}
            <div className="border-t border-[#e0dbce] px-4.5 py-2.5 flex items-center gap-3.5 bg-[#edeae1]">
              <span className="font-vt323 text-[0.95rem] tracking-wider text-[#8c857b]">OUTPUT</span>
              <span className="font-ibm-mono text-[0.95rem] text-[#8c857b]">&gt;</span>
              <span className="font-ibm-mono text-[0.88rem] text-[#1c1917]">Hello, World!</span>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
