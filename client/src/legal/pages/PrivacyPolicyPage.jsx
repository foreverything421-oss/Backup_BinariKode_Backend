import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock, FileText, CheckCircle2, Server, EyeOff, Scale } from 'lucide-react';
import { Logo } from '@/shared/components/Logo';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0c0a09] text-stone-900 dark:text-stone-100 font-ibm-sans selection:bg-amber-500/20">
      {/* Header Bar */}
      <header className="border-b border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-[#141210]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo size="sm" asLink to="/" />
          <div className="flex items-center gap-4">
            <Link
              to="/terms"
              className="text-xs text-stone-600 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-colors"
            >
              Terms of Service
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
            <ShieldCheck size={14} /> Official Platform Policy
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 font-ibm-sans">
            BinariKode Privacy Policy
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-2 font-ibm-mono">
            Effective Date: November 27, 2026 &bull; Version 1.0 (Campus &amp; Academic Multi-Tenant)
          </p>
        </div>

        {/* Quick Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 flex items-center justify-center mb-3">
              <EyeOff size={16} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 font-ibm-mono">
              Zero Data Selling
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              We never sell, rent, monetize, or disclose student data, source code, or exam records to third-party advertisers.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-600 flex items-center justify-center mb-3">
              <Lock size={16} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 font-ibm-mono">
              Tenant Isolation
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              Data is strictly cryptographically and logically isolated by institution. No college can access another institution’s records.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-600 flex items-center justify-center mb-3">
              <Server size={16} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 font-ibm-mono">
              Sandboxed Execution
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
              Code runs in ephemeral, isolated sandboxes without outbound internet access or host filesystem interaction.
            </p>
          </div>
        </div>

        {/* Legal Text Sections */}
        <article className="space-y-8 text-stone-700 dark:text-stone-300 leading-relaxed text-sm">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <Scale size={18} className="text-amber-600" /> 1. Institutional Roles &amp; Framework
            </h2>
            <p>
              BinariKode (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) provides an academic coding assessment and proctored examination platform designed specifically for colleges, universities, and polytechnic institutes (the &ldquo;Institution&rdquo;).
            </p>
            <p>
              Under educational privacy regulations (including FERPA guidelines and applicable Indian Digital Personal Data Protection standards), the <strong>Institution serves as the Data Controller</strong> regarding enrolled students, faculty rosters, department structures, and semester grades. BinariKode operates as a <strong>Data Processor</strong> handling such information strictly to provide authorized educational services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <FileText size={18} className="text-amber-600" /> 2. Information We Collect
            </h2>
            <p>We collect information exclusively required for coursework, programming evaluation, examinations, and platform security:</p>
            <ul className="list-disc pl-5 space-y-1.5 marker:text-amber-600">
              <li><strong>Academic Enrollment Data:</strong> Full Name, Institutional Email Address, Roll Number / Student ID, Department, Section, and Graduation Year.</li>
              <li><strong>Source Code Submissions:</strong> Program source code (Java, C++, Python), compilation status, memory/CPU runtime measurements, and test case pass rates.</li>
              <li><strong>Proctoring Telemetry:</strong> Timestamped browser events recorded during active examination sessions (such as fullscreen exits, window focus loss, or clipboard shortcut blocks) used to generate academic integrity audit logs.</li>
              <li><strong>Technical Metadata:</strong> IP address, user-agent details, security audit logs, and encrypted HTTP-only session authentication cookies.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <CheckCircle2 size={18} className="text-amber-600" /> 3. How We Use Information
            </h2>
            <p>Data collected through BinariKode is used solely for educational purposes:</p>
            <ul className="list-disc pl-5 space-y-1.5 marker:text-amber-600">
              <li>Executing, compiling, and grading programming challenges in real time.</li>
              <li>Calculating objective department rankings, campus percentiles, and coding streak metrics.</li>
              <li>Empowering faculty instructors to review student submissions, provide feedback, and audit proctored examination integrity.</li>
              <li>Enforcing tenant isolation and authenticating multi-college boundaries.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <Lock size={18} className="text-amber-600" /> 4. Multi-Tenant Isolation &amp; Security
            </h2>
            <p>
              BinariKode guarantees rigorous multi-tenant data boundaries. All collections, queries, and cache partitions are strictly bound to institutional tenant IDs. Faculty and students from one institution cannot query, view, or interact with records belonging to any other college.
            </p>
            <p>
              Data transmission is secured using TLS 1.3 encryption, and passwords are cryptographically hashed using salted Bcrypt before storage.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <Server size={18} className="text-amber-600" /> 5. Academic Record Retention
            </h2>
            <p>
              Because BinariKode stores official examination grades, evaluation logs, and academic submissions required for institutional accreditation and semester grading, individual student records cannot be unilaterally deleted during an ongoing academic term without authorization from the student’s department administration.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
              <ShieldCheck size={18} className="text-amber-600" /> 6. Contact Information
            </h2>
            <p>
              If you have any questions regarding this Privacy Policy or institutional data handling, please contact:
            </p>
            <div className="p-4 rounded-lg bg-stone-100 dark:bg-[#141210] border border-stone-200 dark:border-stone-800 font-ibm-mono text-xs">
              <p>Email: <a href="mailto:privacy@binarikode.com" className="text-amber-700 dark:text-amber-400 underline">privacy@binarikode.com</a></p>
              <p className="mt-1">Security: <a href="mailto:security@binarikode.com" className="text-amber-700 dark:text-amber-400 underline">security@binarikode.com</a></p>
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
