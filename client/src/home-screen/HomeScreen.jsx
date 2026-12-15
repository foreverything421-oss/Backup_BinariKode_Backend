import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Braces } from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it Works' },
  { href: '#languages', label: 'Languages' },
  { href: '#proctoring', label: 'Proctoring' },
  { href: '#faq', label: 'FAQ' },
];

// Sample solution shown in the product preview (token class: k = keyword, f = function)
const CODE_LINES = [
  [['k', 'public int'], ['', '[] '], ['f', 'twoSum'], ['', '('], ['k', 'int'], ['', '[] nums, '], ['k', 'int '], ['', 'target) {']],
  [['', '    Map<Integer, Integer> seen = '], ['k', 'new '], ['', 'HashMap<>();']],
  [['', '    '], ['k', 'for '], ['', '('], ['k', 'int '], ['', 'i = 0; i < nums.length; i++) {']],
  [['', '        '], ['k', 'int '], ['', 'need = target - nums[i];']],
  [['', '        '], ['k', 'if '], ['', '(seen.'], ['f', 'containsKey'], ['', '(need))']],
  [['', '            '], ['k', 'return new int'], ['', '[]{seen.get(need), i};']],
  [['', '        seen.'], ['f', 'put'], ['', '(nums[i], i);']],
  [['', '    }']],
  [['', '    '], ['k', 'return new int'], ['', '[]{};']],
  [['', '}']],
];

const TEST_CASES = ['Sample 1', 'Sample 2', 'Hidden 3', 'Hidden 4', 'Hidden 5'];
const MOCK_DONE_STEP = CODE_LINES.length + 1 + TEST_CASES.length + 1; // lines + run + tests + accepted

const tokenClass = (cls) =>
  cls === 'k' ? 'text-[#a24a08] font-medium' : cls === 'f' ? 'text-[#0c0a09] font-semibold' : 'text-[#44403c]';

const BOOT_LINES = [
  'Byte Systems Pentium(R)-S CPU at 100MHz\n',
  '',
  'Memory Test :  ',
  '\nAward Plug and Play BIOS Extension v1.0A\nDetecting IDE Primary Master ... QUANTUM FIREBALL 540MB\nDetecting IDE Primary Slave  ... None\nKeyboard ... OK     Mouse ... OK\n\nStarting MS-DOS...\n\nC:\\> LOAD CODING.EXE\n',
];

export default function HomeScreen({ onBootFinished }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashboardPath = user?.role === 'student' ? '/student' : (user?.role === 'teacher' || user?.role === 'hod') ? '/teacher' : '/admin';

  const [bootFinished, setBootFinished] = useState(false);
  const [bootFading, setBootFading] = useState(false);
  const [bootText, setBootText] = useState('');
  const [showApp, setShowApp] = useState(false);

  // Product preview animation step (0 -> MOCK_DONE_STEP)
  const [mockStep, setMockStep] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? MOCK_DONE_STEP
      : 0
  );

  const timersRef = useRef([]);
  const isFinishedRef = useRef(false);

  // Safely schedule timers
  const later = useCallback((fn, ms) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  const finishBoot = useCallback(() => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;

    // Clear all pending timeouts / intervals
    timersRef.current.forEach((t) => {
      clearTimeout(t);
      clearInterval(t);
    });
    timersRef.current = [];

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShowApp(true);

    if (reduce) {
      setBootFinished(true);
      if (onBootFinished) onBootFinished();
    } else {
      setBootFading(true);
      setTimeout(() => {
        setBootFinished(true);
        if (onBootFinished) onBootFinished();
      }, 300);
    }
  }, [onBootFinished]);

  // Lock page scroll while the splash screen is showing
  useEffect(() => {
    if (bootFinished) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    window.scrollTo(0, 0);
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [bootFinished]);

  // 1. Boot sequence
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Keydown / pointerdown anywhere to skip
    const onSkipKey = () => finishBoot();
    const onSkipPointer = () => finishBoot();

    window.addEventListener('keydown', onSkipKey);
    window.addEventListener('pointerdown', onSkipPointer);

    let memInterval = null;

    // Run 90s BIOS boot
    setBootText(BOOT_LINES[0] + '\n' + BOOT_LINES[2]);
    let m = 0;
    const stepInterval = reduce ? 10 : 20;

    memInterval = setInterval(() => {
      if (isFinishedRef.current) {
        clearInterval(memInterval);
        return;
      }
      m += reduce ? 8192 : 4096;
      if (m >= 16384) m = 16384;

      setBootText(BOOT_LINES[0] + '\n' + BOOT_LINES[2] + m + 'K' + (m >= 16384 ? ' OK' : ''));

      if (m >= 16384) {
        clearInterval(memInterval);
        later(() => {
          if (isFinishedRef.current) return;
          const txt = BOOT_LINES[3];
          let j = 0;
          const typeIt = () => {
            if (isFinishedRef.current) return;
            j += 10;
            setBootText(
              BOOT_LINES[0] +
                '\n' +
                BOOT_LINES[2] +
                '16384K OK' +
                txt.slice(0, j)
            );
            if (j < txt.length) {
              later(typeIt, reduce ? 1 : 10);
            } else {
              later(finishBoot, 250);
            }
          };
          typeIt();
        }, 80);
      }
    }, stepInterval);

    timersRef.current.push(memInterval);

    return () => {
      window.removeEventListener('keydown', onSkipKey);
      window.removeEventListener('pointerdown', onSkipPointer);
      if (memInterval) clearInterval(memInterval);
      timersRef.current.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
    };
  }, [finishBoot, later]);

  // Product preview: reveal code, run it, then show test results
  useEffect(() => {
    if (!showApp) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setMockStep((s) => {
        if (s >= MOCK_DONE_STEP) {
          clearInterval(id);
          return s;
        }
        return s + 1;
      });
    }, 220);
    return () => clearInterval(id);
  }, [showApp]);

  const handleStartLearning = (e) => {
    e.preventDefault();
    navigate(user ? dashboardPath : '/login');
  };

  const shownLines = Math.min(mockStep, CODE_LINES.length);
  const testsShown = Math.max(0, Math.min(TEST_CASES.length, mockStep - CODE_LINES.length - 1));
  const accepted = mockStep >= MOCK_DONE_STEP;
  const running = mockStep >= CODE_LINES.length && !accepted;
  const reveal = (delay) => ({
    className: `transition-all duration-700 ease-out motion-reduce:transition-none ${showApp ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`,
    style: { transitionDelay: showApp ? delay + 'ms' : '0ms' },
  });

  return (
    <>
      {/* 90s boot splash (fixed, full-viewport) */}
      {!bootFinished && (
        <div className="font-vt323 text-[clamp(14px,min(2.1vw,3.1vh),28px)] leading-tight">
      {!bootFinished && (
        <div
          id="boot"
          className={`fixed inset-0 z-[100] bg-black text-[#c8c8c8] pt-[calc(18px+env(safe-area-inset-top,0px))] px-5 pb-5 overflow-hidden whitespace-pre-wrap ${
            bootFading ? 'opacity-0 pointer-events-none transition-opacity duration-300 ease-out' : ''
          }`}
          role="status"
          aria-label="Computer starting"
        >
          <div className="flex justify-between items-center text-white border-b-2 border-[#c8c8c8] pb-1.5 mb-2 whitespace-nowrap relative z-10">
            <span>BIOS v4.51PG</span>
            <span>(C) 1994 Byte Systems Inc.</span>
          </div>
          <span>{bootText}</span>
          <span className="inline-block w-[0.55em] h-[1em] bg-[#c8c8c8] align-[-0.15em] animate-[blink_0.7s_steps(1)_infinite]"></span>
        </div>
      )}

      {/* Skip Button */}
      {!bootFinished && !bootFading && (
        <button
          className="fixed right-3.5 bottom-[calc(10px+env(safe-area-inset-bottom,0px))] z-[110] font-inherit text-[0.7em] text-[#888888] hover:text-white bg-transparent border-0 cursor-pointer"
          id="skip"
          onClick={(e) => {
            e.stopPropagation();
            finishBoot();
          }}
        >
          [ press any key to skip ]
        </button>
      )}

        </div>
      )}

      {/* Sticky site header */}
      <header className="sticky top-0 z-50 w-full bg-[#f6f4ee]/85 backdrop-blur-md border-b border-[#e0dbce]">
        <div className="w-full h-16 px-5 lg:px-10 grid grid-cols-[1fr_auto_1fr] items-center">
          <a
            href="#"
            className="justify-self-start inline-flex items-center gap-2.5 font-ibm-mono text-[1.15rem] font-extrabold no-underline whitespace-nowrap"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <LogoBadge size={28} />
            <span>
              <span className="text-[#0c0a09]">Binari</span>
              <span className="text-[#d97706]">Kode</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 col-start-2" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="font-ibm-sans text-[0.9rem] font-medium text-[#57534e] hover:text-[#b45309] no-underline whitespace-nowrap transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="col-start-3 justify-self-end flex items-center gap-2.5">
            {user ? (
              <button
                className="font-ibm-sans text-[0.85rem] font-semibold px-4 py-2 rounded-lg cursor-pointer bg-[#b45309] text-white hover:bg-[#92400e] transition-colors whitespace-nowrap border-0"
                onClick={() => navigate(dashboardPath)}
              >
                Dashboard
              </button>
            ) : (
              <>
                <button
                  className="font-ibm-sans text-[0.85rem] font-semibold px-3.5 py-2 rounded-lg cursor-pointer bg-transparent text-[#1c1917] hover:bg-[#edeae1] transition-colors whitespace-nowrap border-0"
                  onClick={() => navigate('/login')}
                >
                  Log in
                </button>
                <button
                  className="font-ibm-sans text-[0.85rem] font-semibold px-4 py-2 rounded-lg cursor-pointer bg-[#b45309] text-white hover:bg-[#92400e] transition-colors whitespace-nowrap border-0 shadow-sm"
                  onClick={() => navigate('/register')}
                >
                  Get started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative w-full overflow-hidden" aria-labelledby="hero-title">
        {/* soft background wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 55% at 85% 15%, rgba(251,191,36,0.28), transparent 70%), radial-gradient(45% 45% at 5% 95%, rgba(56,189,248,0.16), transparent 70%), radial-gradient(35% 35% at 50% 100%, rgba(52,211,153,0.14), transparent 70%)',
          }}
        />
        <div className="relative w-full px-5 lg:px-10 pt-14 pb-16 lg:pt-24 lg:pb-28 grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">
          {/* Copy */}
          <div className="max-w-2xl">
            <div {...reveal(0)}>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e0dbce] bg-[#fffefa] px-3 py-1 font-ibm-sans text-[0.78rem] font-medium text-[#57534e] shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
                Campus developer platform
              </span>
            </div>

            <h1
              id="hero-title"
              {...reveal(80)}
              className={`mt-5 font-ibm-sans font-bold tracking-tight text-[#0c0a09] text-[clamp(2.3rem,5.2vw,3.7rem)] leading-[1.06] ${reveal(80).className}`}
            >
              Coding tests for your college class,{' '}
              <span className="relative whitespace-nowrap text-[#b45309]">graded instantly.</span>
            </h1>

            <p {...reveal(160)} className={`mt-5 font-ibm-sans text-[1.05rem] leading-relaxed text-[#57534e] max-w-[52ch] ${reveal(160).className}`}>
              Teachers publish questions. Students write, run and submit code in the browser. BinariKode judges every
              submission automatically, with built-in proctoring for formal exams.
            </p>

            <div {...reveal(240)} className={`mt-8 flex flex-wrap items-center gap-3 ${reveal(240).className}`}>
              <button
                className="group inline-flex items-center gap-2 rounded-lg bg-[#b45309] px-5 py-3 font-ibm-sans text-[0.95rem] font-semibold text-white shadow-md shadow-[#b45309]/20 hover:bg-[#92400e] transition-colors cursor-pointer border-0"
                onClick={handleStartLearning}
              >
                {user ? 'Go to Dashboard' : 'Get started'}
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center rounded-lg border border-[#cac4b5] bg-white px-5 py-3 font-ibm-sans text-[0.95rem] font-semibold text-[#1c1917] no-underline hover:border-[#1c1917] transition-colors"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                See how it works
              </a>
            </div>

            <ul {...reveal(320)} className={`mt-9 flex flex-wrap gap-x-6 gap-y-3 p-0 list-none font-ibm-sans text-[0.85rem] text-[#57534e] ${reveal(320).className}`}>
              <li className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[#b45309]" />Sandboxed execution</li>
              <li className="inline-flex items-center gap-2"><Braces size={16} className="text-[#b45309]" />C, C++, Java &amp; Python</li>
            </ul>
          </div>

          {/* Product preview */}
          <div {...reveal(200)} className={`relative ${reveal(200).className}`}>
            <div className="relative rounded-xl border border-[#e0dbce] bg-[#fffdf6] shadow-[0_24px_60px_-20px_rgba(28,25,23,0.35)] overflow-hidden">
              {/* window bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[#e0dbce] bg-[#faf8f3] px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e0dbce]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e0dbce]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e0dbce]" />
                </div>
                <span className="font-ibm-mono text-[0.75rem] text-[#78716c] truncate">Two Sum &middot; sample question</span>
                <span className="font-ibm-mono text-[0.7rem] font-semibold rounded-md bg-[#f3ede0] text-[#a24a08] px-2 py-0.5">Java</span>
              </div>

              {/* code */}
              <pre className="m-0 px-4 py-4 font-ibm-mono text-[0.8rem] sm:text-[0.85rem] leading-[1.7] overflow-x-auto min-h-[260px]" aria-label="Sample Java solution">
                {CODE_LINES.map((tokens, i) => (
                  <div
                    key={i}
                    className={`flex transition-opacity duration-300 ${i < shownLines ? 'opacity-100' : 'opacity-0'}`}
                  >
                    <span className="w-6 shrink-0 select-none text-right pr-3 text-[#b8b1a3]">{i + 1}</span>
                    <code className="whitespace-pre">
                      {tokens.map(([cls, text], k) => (
                        <span key={k} className={tokenClass(cls)}>{text}</span>
                      ))}
                    </code>
                  </div>
                ))}
              </pre>

              {/* results */}
              <div className="border-t border-[#e0dbce] bg-[#faf8f3] px-4 py-3" aria-live="polite">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-ibm-sans text-[0.72rem] font-semibold uppercase tracking-wider text-[#78716c]">
                    Test results
                  </span>
                  <span
                    className={`font-ibm-mono text-[0.72rem] font-semibold rounded-md px-2 py-0.5 transition-colors ${
                      accepted
                        ? 'bg-[#dcfce7] text-[#166534]'
                        : running
                          ? 'bg-[#fef3c7] text-[#92400e]'
                          : 'bg-[#edeae1] text-[#78716c]'
                    }`}
                  >
                    {accepted ? 'Accepted · 5/5' : running ? 'Running…' : 'Ready'}
                  </span>
                </div>
                <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                  {TEST_CASES.map((name, i) => (
                    <li
                      key={name}
                      className={`flex items-center gap-2 font-ibm-sans text-[0.82rem] text-[#44403c] transition-opacity duration-300 ${i < testsShown ? 'opacity-100' : 'opacity-25'}`}
                    >
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded-full ${
                          i < testsShown ? 'bg-[#16a34a] text-white' : 'bg-[#e0dbce] text-transparent'
                        }`}
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                      {name}
                      <span className="ml-auto text-[#78716c] text-[0.75rem]">{i < testsShown ? 'Passed' : '—'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
