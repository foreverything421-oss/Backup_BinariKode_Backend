import { useState, useEffect, useCallback, useRef } from 'react';
import {
  X, User, Building2, Mail, Calendar, Clock, Activity,
  BarChart2, ShieldCheck, GraduationCap, Hash
} from 'lucide-react';
import { adminService } from '@/admin/services/adminService';
import toast from 'react-hot-toast';
import { useAuth } from '@/auth/hooks/useAuth';
import StudentQuestionActivity from '@/shared/components/StudentQuestionActivity';
import { formatDurationCompact } from '../utils/formatters';

const formatRelativeAgo = (iso) => {
  if (!iso) return 'Never';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 30) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const m = Math.floor(diffSec / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const formatDateTime = (iso) => {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatTimeOnly = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const UserAnalyticsModal = ({ userId, onClose }) => {
  const { user: viewer } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const loadAnalytics = useCallback(
    async (silent = false) => {
      if (!userId) return;
      if (!silent) setLoading(true);
      try {
        const res = await adminService.getUserAnalytics(userId);
        setData(res.data?.data || null);
      } catch (err) {
        if (!silent) {
          toast.error(err.response?.data?.message || 'Failed to load user analytics.');
          onCloseRef.current?.();
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const res = await adminService.getUserAnalytics(userId);
        if (!cancelled) setData(res.data?.data || null);
      } catch (err) {
        if (!cancelled) {
          toast.error(err.response?.data?.message || 'Failed to load user analytics.');
          onCloseRef.current?.();
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    if (!userId) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) loadAnalytics(true);
    }, 10000);
    return () => clearInterval(id);
  }, [userId, loadAnalytics]);

  if (!userId) return null;

  const u = data?.user;
  const s = data?.summary || {};
  const days = data?.dailyBreakdown || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {loading || !u ? (
          <div className="py-16 text-center text-stone-500 font-ibm-mono text-xs">
            <div className="spinner w-7 h-7 mx-auto mb-2" />
            Loading user analytics...
          </div>
        ) : (
          <>
            {/* Top Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#e0dbce] dark:border-[#292524] pb-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <User size={18} className="text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                    Complete User Demographics &amp; Profile Details
                  </h3>
                  {s.isOnline ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-ibm-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Online Now
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-ibm-mono bg-stone-100 dark:bg-stone-800 text-stone-500">
                      Offline
                    </span>
                  )}
                </div>
                <p className="text-xs font-ibm-mono text-stone-400 mt-1">
                  User ID: {u._id}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close user analytics"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Demographics Grid */}
            <div className="p-4 rounded-xl bg-[#f6f4ee]/60 dark:bg-[#1c1917]/60 border border-[#e0dbce] dark:border-[#292524] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="flex items-center gap-1.5 text-stone-500 mb-0.5">
                  <Building2 size={13} className="text-purple-500" /> College / Organization
                </span>
                <p className="font-bold text-stone-900 dark:text-stone-100">
                  {u.collegeId?.name || 'Platform Admin'}
                  {u.collegeId?.code ? ` (${u.collegeId.code})` : ''}
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-stone-500 mb-0.5">
                  <GraduationCap size={13} className="text-blue-500" /> Department
                </span>
                <p className="font-bold text-stone-900 dark:text-stone-100">
                  {u.departmentId ? `${u.departmentId.name}${u.departmentId.code ? ` (${u.departmentId.code})` : ''}` : 'Not Assigned'}
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-stone-500 mb-0.5">
                  <Hash size={13} className="text-amber-500" /> Batch &amp; Section
                </span>
                <p className="font-bold text-stone-900 dark:text-stone-100 font-ibm-mono">
                  {u.passingYear ? `Batch ${u.passingYear}` : '—'}
                  {u.section ? ` • Sec ${u.section}` : ''}
                </p>
              </div>

              <div>
                <span className="flex items-center gap-1.5 text-stone-500 mb-0.5">
                  <User size={13} className="text-stone-400" /> Full Name
                </span>
                <p className="font-bold text-stone-900 dark:text-stone-100">{u.fullName}</p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-stone-500 mb-0.5">
                  <Mail size={13} className="text-amber-500" /> Email Address
                </span>
                <p className="font-bold text-stone-900 dark:text-stone-100 font-ibm-mono break-all">{u.email}</p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-stone-500 mb-0.5">
                  <ShieldCheck size={13} className="text-emerald-500" /> Role, Roll &amp; Status
                </span>
                <p className="font-bold text-stone-900 dark:text-stone-100 capitalize">
                  {u.role?.replace(/_/g, ' ')}
                  {u.rollNumber ? ` • ${u.rollNumber}` : ''}
                  {' • '}
                  <span className={u.isActive ? 'text-emerald-600' : 'text-red-500'}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </p>
              </div>
            </div>

            {/* 4 Engagement KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-xl bg-[#f6f4ee]/40 dark:bg-[#1c1917]/50 border border-[#e0dbce] dark:border-[#292524]">
                <span className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5">
                  <Calendar size={13} className="text-emerald-500" /> Registration Date
                </span>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 font-ibm-mono">
                  {formatDateTime(s.registrationDate)}
                </p>
                <p className="text-[11px] text-stone-500 font-ibm-mono mt-1">
                  {formatRelativeAgo(s.registrationDate)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#f6f4ee]/40 dark:bg-[#1c1917]/50 border border-[#e0dbce] dark:border-[#292524]">
                <span className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5">
                  <Clock size={13} className="text-amber-500" /> Last Seen
                </span>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 font-ibm-mono">
                  {formatDateTime(s.lastSeenAt)}
                </p>
                <p className={`text-[11px] font-ibm-mono mt-1 ${s.isOnline ? 'text-emerald-600 font-semibold' : 'text-stone-500'}`}>
                  {s.isOnline ? 'Active right now' : formatRelativeAgo(s.lastSeenAt)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#f6f4ee]/40 dark:bg-[#1c1917]/50 border border-[#e0dbce] dark:border-[#292524]">
                <span className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5">
                  <BarChart2 size={13} className="text-blue-500" /> Total Time Stayed
                </span>
                <p className="text-lg font-black text-stone-900 dark:text-stone-100 font-ibm-mono">
                  {formatDurationCompact(s.totalTimeStayedSeconds)}
                </p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-ibm-mono mt-0.5">
                  Today: {formatDurationCompact(s.todayTimeStayedSeconds)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#f6f4ee]/40 dark:bg-[#1c1917]/50 border border-[#e0dbce] dark:border-[#292524]">
                <span className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5">
                  <Activity size={13} className="text-purple-500" /> Active Days &amp; Avg
                </span>
                <p className="text-lg font-black text-stone-900 dark:text-stone-100 font-ibm-mono">
                  {s.activeDaysCount ?? 0} Days
                </p>
                <p className="text-[11px] text-stone-500 font-ibm-mono mt-0.5">
                  Avg: {formatDurationCompact(s.avgTimePerActiveDaySeconds)} / active day
                </p>
              </div>
            </div>

            {viewer?.role === 'super_admin' && <StudentQuestionActivity key={userId} userId={userId} fetchActivity={adminService.getStudentQuestionActivity} />}

            {/* Date / Day-Wise Breakdown */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 font-ibm-mono">
                  Date / Day-Wise Breakdown{' '}
                  <span className="text-stone-400 font-normal">
                    ({days.length} active days recorded)
                  </span>
                </h4>
              </div>

              <div className="rounded-xl border border-[#e0dbce] dark:border-[#292524] overflow-hidden">
                <div className="overflow-x-auto max-h-64 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee] dark:bg-[#1c1917] text-[11px] font-ibm-mono text-stone-500 uppercase">
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Time Stayed</th>
                        <th className="py-2.5 px-4">Stay Share</th>
                        <th className="py-2.5 px-4">Sessions</th>
                        <th className="py-2.5 px-4">First Seen</th>
                        <th className="py-2.5 px-4">Last Seen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]">
                      {days.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-stone-400 font-ibm-mono">
                            No daily activity sessions recorded yet for this user.
                          </td>
                        </tr>
                      ) : (
                        days.map((d) => (
                          <tr key={d.date} className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40">
                            <td className="py-2.5 px-4 font-ibm-mono font-semibold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                              {d.date}
                              {d.isToday && (
                                <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                                  TODAY
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-4 font-ibm-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                              {formatDurationCompact(d.timeStayedSeconds)}
                            </td>
                            <td className="py-2.5 px-4 min-w-[140px]">
                              <div className="h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-emerald-500 transition-all"
                                  style={{ width: `${Math.min(100, Math.max(d.timeStayedSeconds > 0 ? 6 : 0, d.staySharePct))}%` }}
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-4 font-ibm-mono text-stone-700 dark:text-stone-300 whitespace-nowrap">
                              {d.sessions} {d.sessions === 1 ? 'session' : 'sessions'}
                            </td>
                            <td className="py-2.5 px-4 font-ibm-mono text-stone-500 whitespace-nowrap">
                              {formatTimeOnly(d.firstSeenAt)}
                            </td>
                            <td className="py-2.5 px-4 font-ibm-mono text-stone-500 whitespace-nowrap">
                              {formatTimeOnly(d.lastSeenAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UserAnalyticsModal;
