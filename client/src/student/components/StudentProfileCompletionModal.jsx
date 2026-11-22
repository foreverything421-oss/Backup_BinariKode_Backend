import { useState } from 'react';
import {
  GraduationCap, Shield, AlertCircle, CheckCircle2,
  Building2, BookOpen, Mail, ArrowRight, Loader2
} from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { authService } from '@/auth/services/authService';
import toast from 'react-hot-toast';

export default function StudentProfileCompletionModal({ user, onComplete }) {
  const [form, setForm] = useState({
    rollNumber: user?.rollNumber || '',
    passingYear: user?.passingYear || new Date().getFullYear() + 2,
    section: user?.section || 'A',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Available graduation / passing years: current - 2 up to current + 6
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 8 }, (_, i) => currentYear - 2 + i);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanRoll = form.rollNumber.trim().toUpperCase();
    if (!cleanRoll || cleanRoll.length < 2) {
      setError('Please enter a valid University Roll Number (minimum 2 characters).');
      return;
    }

    const cleanYear = parseInt(form.passingYear, 10);
    if (!cleanYear || isNaN(cleanYear)) {
      setError('Please select your Graduation / Batch Year.');
      return;
    }

    const cleanSection = form.section.trim().toUpperCase();
    if (!cleanSection) {
      setError('Please enter or select your Class Section (e.g. A, B, C).');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.completeStudentProfile({
        rollNumber: cleanRoll,
        passingYear: cleanYear,
        section: cleanSection,
      });

      const updatedUser = res.data?.data || {
        ...user,
        rollNumber: cleanRoll,
        passingYear: cleanYear,
        section: cleanSection,
        isProfileComplete: true,
      };

      toast.success('Academic profile configured successfully! Welcome aboard.');

      if (onComplete) {
        onComplete(updatedUser);
      } else {
        // Fallback: reload to initialize full student session
        window.location.href = '/student';
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to save academic profile. Please verify your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-fade-in font-ibm-sans">
      <div className="w-full max-w-lg bg-white dark:bg-[#141210] border border-stone-200 dark:border-[#292524] rounded-2xl shadow-2xl overflow-hidden relative animate-slide-up">
        {/* Amber accent line */}
        <div className="h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />

        <div className="p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20 shrink-0">
              <GraduationCap size={24} />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 mb-1.5">
                Mandatory Step &bull; Final Setup
              </div>
              <h1 className="text-xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight">
                Complete Your Student Profile
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Your email has been verified. Please configure your academic credentials to unlock your curriculum assessments, problem catalog, and IDE workspace.
              </p>
            </div>
          </div>

          {/* Institutional Context Card */}
          <div className="p-3.5 bg-stone-50 dark:bg-[#1c1917]/70 border border-stone-200 dark:border-[#292524] rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between text-stone-600 dark:text-stone-300">
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="font-mono text-stone-900 dark:text-stone-100 font-medium">
                  {user?.email}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={13} />
                Verified
              </span>
            </div>

            {(user?.collegeName || user?.departmentId?.name) && (
              <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-center gap-4 text-[11px] text-stone-500 dark:text-stone-400">
                {user?.collegeName && (
                  <div className="flex items-center gap-1.5 truncate">
                    <Building2 size={13} className="shrink-0 text-stone-400" />
                    <span className="truncate">{user.collegeName}</span>
                  </div>
                )}
                {user?.departmentId?.name && (
                  <div className="flex items-center gap-1.5 truncate">
                    <BookOpen size={13} className="shrink-0 text-stone-400" />
                    <span className="truncate">{user.departmentId.name}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Error Callout */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2.5">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Roll Number */}
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                University Roll Number / Enrollment ID <span className="text-amber-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 0101CS221045"
                value={form.rollNumber}
                onChange={(e) => {
                  setForm({ ...form, rollNumber: e.target.value.toUpperCase() });
                  setError('');
                }}
                className="input-field w-full font-mono text-xs uppercase tracking-wider"
                autoFocus
              />
              <p className="text-[11px] text-stone-400 dark:text-stone-500 mt-1">
                Must match your institutional identity card. Used for official gradebooks and rankings.
              </p>
            </div>

            {/* Batch Year and Section Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                  Graduation / Batch Year <span className="text-amber-500">*</span>
                </label>
                <select
                  value={form.passingYear}
                  onChange={(e) => {
                    setForm({ ...form, passingYear: e.target.value });
                    setError('');
                  }}
                  className="input-field w-full text-xs"
                >
                  {yearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      Class of {yr}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-stone-400 dark:text-stone-500 mt-1">
                  Expected passing year
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                  Class Section <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. A, B, CS-1"
                  maxLength={10}
                  value={form.section}
                  onChange={(e) => {
                    setForm({ ...form, section: e.target.value.toUpperCase() });
                    setError('');
                  }}
                  className="input-field w-full font-mono text-xs uppercase"
                />
                <p className="text-[11px] text-stone-400 dark:text-stone-500 mt-1">
                  Assigned cohort section
                </p>
              </div>
            </div>

            {/* Informational Policy Badge */}
            <div className="p-3 rounded-lg bg-stone-100 dark:bg-stone-900/50 border border-stone-200 dark:border-stone-800 text-[11px] text-stone-500 dark:text-stone-400 flex items-start gap-2">
              <Shield size={14} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                Under institutional policy, student profiles cannot be bypassed. You will be automatically admitted to your department workspace upon submission.
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !form.rollNumber.trim() || !form.section.trim()}
              className="btn-primary w-full py-2.5 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 disabled:opacity-50 transition"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Configuring Academic Profile...</span>
                </>
              ) : (
                <>
                  <span>Save Profile &amp; Enter Student Portal</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
