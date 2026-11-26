import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ArrowLeft, ShieldAlert, Code2, AlertTriangle, Cpu, GraduationCap, Building2 } from 'lucide-react';
import { Logo } from '@/shared/components/Logo';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0c0a09] text-stone-900 dark:text-stone-100 font-ibm-sans selection:bg-amber-500/20">
      {/* Header Bar */}
      <header className="border-b border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-[#141210]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo size="sm" asLink to="/" />
          <div className="flex items-center gap-4">
            <Link
              to="/privacy"
              className="text-xs text-stone-600 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/"
              className="btn-secondary btn-sm inline-flex items-center gap-1.5 text-xs font-ibm-mono"
            >
              <ArrowLeft size={13} /> Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Banner */}
        <div className="mb-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-ibm-mono font-semibold mb-3">
            <Scale size={14} /> Official Terms of Service
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 font-ibm-sans">
            BinariKode Terms of Service
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-2 font-ibm-mono">
            Effective Date: November 27, 2026 &bull; Version 1.0 (Campus &amp; Academic Platform)
          </p>
        </div>

        {/* Quick Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-600 flex items-center justify-center mb-3">
              <GraduationCap size={16} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 font-ibm-mono">
              Academic Integrity
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              Code submitted must be your own. Cheating, solution-sharing, or bypassing proctoring results in automatic disqualification.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 flex items-center justify-center mb-3">
              <Cpu size={16} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 font-ibm-mono">
              Sandbox Security
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              Do not attempt sandbox escapes, network penetration, resource exhaustion, or decompilation of testing harnesses.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 flex items-center justify-center mb-3">
              <Code2 size={16} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 font-ibm-mono">
              Code Ownership
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              You own your source code. You grant your institution and BinariKode an execution license to evaluate and grade submissions.
            </p>
          </div>
        </div>

        {/* Legal Text Sections */}
        <article className="space-y-8 text-stone-700 dark:text-stone-300 leading-relaxed text-sm">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <Building2 size={18} className="text-amber-600" /> 1. Acceptance of Terms &amp; Scope
            </h2>
            <p>
              By accessing or using the BinariKode Campus Platform (&ldquo;Services&rdquo;), you acknowledge that you have read, understood, and agreed to be bound by these Terms of Service. These terms apply to all enrolled students, teaching faculty, department heads, and college administrators.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <ShieldAlert size={18} className="text-amber-600" /> 2. Academic Integrity &amp; Proctoring Rules
            </h2>
            <p>
              BinariKode is utilized for official university and institutional programming coursework and examinations. By enrolling in an assessment, you agree:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 marker:text-amber-600">
              <li><strong>Originality of Work:</strong> All submissions must represent your own intellectual work. Copying solutions from external sources or other candidates is strictly forbidden.</li>
              <li><strong>Proctoring Compliance:</strong> You shall not tamper with or attempt to evade browser monitoring controls, including fullscreen requirements, window focus sensors, or copy-paste restrictions.</li>
              <li><strong>Violation Enforcement:</strong> Automated violation events (such as tab switching or fullscreen exit) increment strike counters and may trigger automatic submission or disqualification upon reaching institutional thresholds.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <AlertTriangle size={18} className="text-amber-600" /> 3. Prohibited Conduct &amp; System Safety
            </h2>
            <p>Users are strictly prohibited from:</p>
            <ul className="list-disc pl-5 space-y-1.5 marker:text-amber-600">
              <li>Submitting malicious payloads intended to escape the code execution container, exhaust server resources, or probe internal networks.</li>
              <li>Attempting to access unauthorized accounts, college tenant partitions, or undocumented API endpoints.</li>
              <li>Scraping, automated harvesting, or reverse-engineering problem definitions and hidden test cases.</li>
              <li>Sharing account credentials or impersonating another student during an assessment.</li>
            </ul>
            <p className="text-xs text-red-600 dark:text-red-400 font-ibm-mono">
              Notice: Security violations are escalated directly to institutional leadership and may result in immediate academic suspension and legal remedies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <Code2 size={18} className="text-amber-600" /> 4. Intellectual Property Rights
            </h2>
            <p>
              <strong>Student Work:</strong> Students retain ownership of their original code submissions. By submitting code, students grant their Institution and BinariKode a worldwide, non-exclusive license to compile, evaluate, grade, store, and audit the submission for educational purposes.
            </p>
            <p>
              <strong>Platform &amp; Question Content:</strong> All software, branding, assessment engines, and platform questions remain the exclusive intellectual property of BinariKode and authoring faculty members.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <Scale size={18} className="text-amber-600" /> 5. Service Availability &amp; Disclaimers
            </h2>
            <p>
              The Services are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. While BinariKode maintains redundant cloud infrastructure designed for maximum availability, we do not warrant that service will be uninterrupted or error-free. In the event of an unforeseen hardware or network failure during an exam, the institution retains authority to grant time extensions or reschedule sessions.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <GraduationCap size={18} className="text-amber-600" /> 6. Contact &amp; Governance
            </h2>
            <p>
              For inquiries regarding these Terms or academic dispute resolution, contact:
            </p>
            <div className="p-4 rounded-lg bg-stone-100 dark:bg-[#141210] border border-stone-200 dark:border-stone-800 font-ibm-mono text-xs">
              <p>Legal: <a href="mailto:legal@binarikode.com" className="text-amber-700 dark:text-amber-400 underline">legal@binarikode.com</a></p>
              <p className="mt-1">Support: <a href="mailto:support@binarikode.com" className="text-amber-700 dark:text-amber-400 underline">support@binarikode.com</a></p>
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
