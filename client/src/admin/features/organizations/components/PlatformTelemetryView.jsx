import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, Users, Cpu, Database, Server, Clock,
  AlertTriangle, CheckCircle2, ShieldAlert, TrendingUp, Calendar,
  RefreshCw, Pause, Play, Code2, Award, Zap, Building2
} from 'lucide-react';
import platformService from '@/admin/services/platformService';
import { formatDurationCompact } from '@/admin/features/user-management/utils/formatters';
import toast from 'react-hot-toast';

const formatUptime = (seconds = 0) => {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

const formatLastSeen = (iso) => {
  if (!iso) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 15) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  return `${Math.floor(diffSec / 60)}m ago`;
};

const VERDICT_COLORS = {
  accepted: 'bg-emerald-500',
  wrong_answer: 'bg-red-500',
  time_limit_exceeded: 'bg-amber-500',
  compile_error: 'bg-purple-500',
  runtime_error: 'bg-orange-500',
  queued: 'bg-stone-400',
  running: 'bg-blue-500',
  internal_error: 'bg-rose-700',
};

const LANG_COLORS = {
  java: 'bg-amber-500',
  python: 'bg-blue-500',
  cpp: 'bg-indigo-500',
  c: 'bg-teal-500',
};

const ActivityTrendChart = ({ dauTrend = [], subTrend = [] }) => {
  const days = subTrend.length > 0 ? subTrend : dauTrend;
  if (!days || days.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-stone-400 font-ibm-mono">
        No activity data recorded yet.
      </div>
    );
  }

  const dauMap = new Map(dauTrend.map((d) => [d.date, d.activeUsers || 0]));
  const subMap = new Map(subTrend.map((d) => [d.date, d.total || 0]));
  const merged = days.map((d) => ({
    date: d.date,
    dau: dauMap.get(d.date) ?? d.activeUsers ?? 0,
    subs: subMap.get(d.date) ?? d.total ?? 0,
  }));

  const maxDau = Math.max(1, ...merged.map((m) => m.dau));
  const maxSubs = Math.max(1, ...merged.map((m) => m.subs));
  const maxVal = Math.max(maxDau, maxSubs, 1);

  const width = 640;
  const height = 160;
  const padX = 12;
  const padY = 14;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const toPoints = (key) =>
    merged
      .map((m, idx) => {
        const x = padX + (merged.length === 1 ? plotW / 2 : (idx / (merged.length - 1)) * plotW);
        const y = padY + plotH - (m[key] / maxVal) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + plotH * (1 - t);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="currentColor"
              className="text-stone-200 dark:text-stone-800"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        {/* Submissions bars */}
        {merged.map((m, idx) => {
          const barW = Math.max(4, plotW / merged.length - 4);
          const x = padX + (idx / Math.max(1, merged.length - 1)) * (plotW - barW);
          const barH = (m.subs / maxVal) * plotH;
          return (
            <rect
              key={m.date}
              x={x}
              y={padY + plotH - barH}
              width={barW}
              height={Math.max(1, barH)}
              rx="2"
              className="fill-amber-500/35 dark:fill-amber-400/30"
            >
              <title>{`${m.date}: ${m.subs} submissions, ${m.dau} active users`}</title>
            </rect>
          );
        })}

        {/* DAU line */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={toPoints('dau')}
        />
      </svg>

      <div className="flex items-center justify-between text-[11px] text-stone-500 font-ibm-mono">
        <span>{merged[0]?.date}</span>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" /> Daily Active Users
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500/50 inline-block" /> Submissions
          </span>
        </div>
        <span>{merged[merged.length - 1]?.date}</span>
      </div>
    </div>
  );
};

export const PlatformTelemetryView = ({ overview, onRefreshOverview }) => {
  const [telemetry, setTelemetry] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [tenantHealth, setTenantHealth] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [userActivity, setUserActivity] = useState(null);
  const [inspectDate, setInspectDate] = useState('');
  const [activityLoading, setActivityLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadTelemetry = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [telRes, subRes, healthRes, onlineRes] = await Promise.all([
        platformService.getTelemetry(),
        platformService.getSubmissionsBreakdown(),
        platformService.getTenantHealth(),
        platformService.getOnlineUsers().catch(() => null),
      ]);
      setTelemetry(telRes.data.telemetry || null);
      setBreakdown(subRes.data.breakdown || null);
      setTenantHealth(healthRes.data.tenantHealth || null);
      if (onlineRes?.data?.onlineUsers) {
        setOnlineUsers(onlineRes.data.onlineUsers);
      }
    } catch {
      if (!silent) toast.error('Failed to load live platform telemetry.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    platformService.getUserActivity(inspectDate || undefined)
      .then((res) => {
        if (!cancelled) setUserActivity(res.data || null);
      })
      .catch(() => {
        if (!cancelled && inspectDate) toast.error('Failed to load active users for selected date.');
      })
      .finally(() => {
        if (!cancelled) setActivityLoading(false);
      });
    return () => { cancelled = true; };
  }, [inspectDate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [telRes, subRes, healthRes, onlineRes] = await Promise.all([
          platformService.getTelemetry(),
          platformService.getSubmissionsBreakdown(),
          platformService.getTenantHealth(),
          platformService.getOnlineUsers().catch(() => null),
        ]);
        if (cancelled) return;
        setTelemetry(telRes.data.telemetry || null);
        setBreakdown(subRes.data.breakdown || null);
        setTenantHealth(healthRes.data.tenantHealth || null);
        if (onlineRes?.data?.onlineUsers) {
          setOnlineUsers(onlineRes.data.onlineUsers);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load live platform telemetry.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    platformService.getUserActivity(inspectDate || undefined)
      .then((res) => {
        if (!cancelled) setUserActivity(res.data || null);
      })
      .catch(() => {
        if (!cancelled && inspectDate) toast.error('Failed to load active users for selected date.');
      })
      .finally(() => {
        if (!cancelled) setActivityLoading(false);
      });
    return () => { cancelled = true; };
  }, [inspectDate]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) {
        loadTelemetry(true);
        if (onRefreshOverview) onRefreshOverview();
      }
    }, 10000);
    return () => clearInterval(id);
  }, [autoRefresh, loadTelemetry, onRefreshOverview]);

  const users = overview?.users || {};
  const presence = overview?.presence || {};
  const engagement = overview?.engagement || {};
  const activity = overview?.activity || {};
  const judgeQueue = telemetry?.judgeQueue || {};
  const executionProviders = telemetry?.executionProviders || {};
  const activeProvider = executionProviders.activeProvider || 'local_sandbox';
  const [switchingProvider, setSwitchingProvider] = useState(null);
  const [switchReason, setSwitchReason] = useState('');
  const infra = telemetry?.infrastructure || {};
  const assessments = telemetry?.assessments || {};

  const handleSwitchProvider = async (target) => {
    if (switchingProvider || target === activeProvider) return;
    setSwitchingProvider(target);
    try {
      const res = await platformService.setExecutionProvider(target, switchReason.trim());
      toast.success(res.message || `Switched execution engine to ${target}`);
      setSwitchReason('');
      await loadTelemetry(true);
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to switch to ${target}`);
    } finally {
      setSwitchingProvider(null);
    }
  };

  const totalVerdicts = (breakdown?.verdicts || []).reduce((s, v) => s + v.count, 0) || 1;
  const totalLangs = (breakdown?.languages || []).reduce((s, l) => s + l.count, 0) || 1;

  return (
    <div className="space-y-6">
      {/* Live Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="relative flex h-2.5 w-2.5">
            {autoRefresh && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${autoRefresh ? 'bg-emerald-500' : 'bg-stone-400'}`} />
          </span>
          <span className="font-semibold text-stone-800 dark:text-stone-200">
            {autoRefresh ? 'Live Telemetry (10s auto-refresh)' : 'Live Telemetry Paused'}
          </span>
          {telemetry?.generatedAt && (
            <span className="text-stone-400 font-ibm-mono hidden sm:inline">
              • Updated {new Date(telemetry.generatedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className="btn-secondary btn-sm cursor-pointer"
          >
            {autoRefresh ? <Pause size={13} /> : <Play size={13} />}
            {autoRefresh ? 'Pause' : 'Resume'}
          </button>
          <button
            onClick={() => {
              loadTelemetry(false);
              if (onRefreshOverview) onRefreshOverview();
            }}
            className="btn-secondary btn-sm cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Sync Now
          </button>
        </div>
      </div>

      {/* Row 1: Presence, Engagement, User Breakdown, Security Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Online Now */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Online Now (5m)</span>
            <Activity size={16} className="text-emerald-500" />
          </div>
          <p className="text-3xl font-black font-ibm-mono text-stone-900 dark:text-stone-100">
            {presence.total ?? 0}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-ibm-mono">
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              {presence.byRole?.student ?? 0} students
            </span>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300">
              {(presence.byRole?.teacher ?? 0) + (presence.byRole?.hod ?? 0)} faculty
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300">
              {presence.byRole?.admin ?? 0} admins
            </span>
          </div>
          <p className="text-[11px] text-stone-500 mt-2">
            Active exam takers: <strong className="text-stone-800 dark:text-stone-200">{assessments.activeExamSessions ?? presence.activeExamSessions ?? 0}</strong>
          </p>
        </div>

        {/* DAU / WAU / MAU */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">DAU / WAU / MAU</span>
            <TrendingUp size={16} className="text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2 font-ibm-mono">
            <span className="text-3xl font-black text-stone-900 dark:text-stone-100">{engagement.dau ?? 0}</span>
            <span className="text-xs text-stone-400">today</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center p-2 rounded-lg bg-stone-50 dark:bg-stone-900/60 font-ibm-mono">
            <div>
              <p className="text-[10px] text-stone-400">WAU (7d)</p>
              <p className="text-sm font-bold text-stone-800 dark:text-stone-200">{engagement.wau ?? 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-stone-400">MAU (30d)</p>
              <p className="text-sm font-bold text-stone-800 dark:text-stone-200">{engagement.mau ?? 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-stone-400">Stickiness</p>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{engagement.stickinessPct ?? 0}%</p>
            </div>
          </div>
        </div>

        {/* Total Platform Users */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Platform Users</span>
            <Users size={16} className="text-blue-500" />
          </div>
          <div className="flex items-baseline gap-2 font-ibm-mono">
            <span className="text-3xl font-black text-stone-900 dark:text-stone-100">
              {(users.totalUsers ?? 0).toLocaleString()}
            </span>
            <span className="text-xs text-emerald-600 font-semibold">+{users.newSignups7d ?? 0} (7d)</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-stone-600 dark:text-stone-400 font-ibm-mono">
            <span>Students: <strong>{users.students ?? 0}</strong></span>
            <span>Teachers: <strong>{users.teachersOnly ?? 0}</strong></span>
            <span>HODs: <strong>{users.hods ?? 0}</strong></span>
            <span>Admins: <strong>{users.collegeAdmins ?? 0}</strong></span>
          </div>
          <p className="text-[11px] text-stone-500 mt-2">
            Pending invites: <strong className="text-amber-600">{users.pendingInvites ?? 0}</strong> • +{users.newSignupsToday ?? 0} today
          </p>
        </div>

        {/* Account & Content Summary */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Auth & Content</span>
            <ShieldAlert size={16} className="text-purple-500" />
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500">Locked Accounts</span>
              <span className={`font-ibm-mono font-bold ${(users.lockedAccounts ?? 0) > 0 ? 'text-red-600' : 'text-stone-800 dark:text-stone-200'}`}>
                {users.lockedAccounts ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Unverified Emails</span>
              <span className="font-ibm-mono font-bold text-stone-800 dark:text-stone-200">{users.unverifiedUsers ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Unique Questions</span>
              <span className="font-ibm-mono font-bold text-stone-800 dark:text-stone-200">
                {(activity.uniqueQuestions ?? activity.totalQuestions ?? 0).toLocaleString()}
                <span className="text-[10px] font-normal text-stone-400 ml-1">
                  ({(activity.totalQuestions ?? 0).toLocaleString()} total)
                </span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Total Assessments</span>
              <span className="font-ibm-mono font-bold text-stone-800 dark:text-stone-200">{activity.totalAssessments ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Submissions Today</span>
              <span className="font-ibm-mono font-bold text-emerald-600">{activity.submissionsToday ?? 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Currently Online Users List */}
      <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Who Is Online Now ({onlineUsers.length})
          </h3>
          <span className="text-[11px] font-ibm-mono text-stone-400">Active in last 5 minutes</span>
        </div>

        {onlineUsers.length === 0 ? (
          <p className="text-xs text-stone-400 font-ibm-mono py-2">No active users detected in the last 5 minutes.</p>
        ) : (
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e0dbce] dark:border-[#292524] text-[11px] font-ibm-mono text-stone-500 uppercase">
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 px-3">Campus</th>
                  <th className="py-2 pl-3 text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]">
                {onlineUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40">
                    <td className="py-2 pr-3">
                      <p className="font-semibold text-stone-900 dark:text-stone-100">{u.fullName}</p>
                      <p className="text-[11px] font-ibm-mono text-stone-500">
                        {u.email}{u.rollNumber ? ` • ${u.rollNumber}` : ''}
                      </p>
                    </td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-ibm-mono font-bold uppercase bg-amber-500/10 text-amber-700 dark:text-amber-300">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-stone-600 dark:text-stone-300">
                      {u.collegeName}{u.collegeCode ? ` (${u.collegeCode})` : ''}
                    </td>
                    <td className="py-2 pl-3 text-right font-ibm-mono text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {formatLastSeen(u.lastSeenAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Activity History & Daily Active User Inspector */}
      <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
            User Activity (DAU / WAU / MAU)
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-ibm-mono text-stone-500 uppercase">Inspect Date:</span>
            <input
              type="date"
              value={inspectDate}
              onChange={(e) => {
                setActivityLoading(true);
                setInspectDate(e.target.value);
              }}
              className="input text-xs py-1 px-2.5 font-ibm-mono w-auto"
            />
            {inspectDate && (
              <button
                type="button"
                onClick={() => {
                  setActivityLoading(true);
                  setInspectDate('');
                }}
                className="btn-secondary btn-sm text-xs cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-lg bg-stone-50 dark:bg-stone-900/50 border border-[#e0dbce]/80 dark:border-[#292524]">
            <p className="text-[11px] font-ibm-mono text-stone-500 uppercase">Daily Active (DAU)</p>
            <p className="text-2xl font-black font-ibm-mono text-blue-600 dark:text-blue-400 mt-1">
              {userActivity?.summary?.dau ?? engagement.dau ?? 0}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-stone-50 dark:bg-stone-900/50 border border-[#e0dbce]/80 dark:border-[#292524]">
            <p className="text-[11px] font-ibm-mono text-stone-500 uppercase">Weekly Active (WAU)</p>
            <p className="text-2xl font-black font-ibm-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {userActivity?.summary?.wau ?? engagement.wau ?? 0}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-stone-50 dark:bg-stone-900/50 border border-[#e0dbce]/80 dark:border-[#292524]">
            <p className="text-[11px] font-ibm-mono text-stone-500 uppercase">Monthly Active (MAU)</p>
            <p className="text-2xl font-black font-ibm-mono text-amber-600 dark:text-amber-400 mt-1">
              {userActivity?.summary?.mau ?? engagement.mau ?? 0}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-stone-50 dark:bg-stone-900/50 border border-[#e0dbce]/80 dark:border-[#292524]">
            <p className="text-[11px] font-ibm-mono text-stone-500 uppercase">This Month / Last</p>
            <p className="text-2xl font-black font-ibm-mono text-stone-900 dark:text-stone-100 mt-1">
              {userActivity?.summary?.thisMonth ?? 0}
              <span className="text-sm font-normal text-stone-400 ml-1">
                / {userActivity?.summary?.lastMonth ?? 0}
              </span>
            </p>
          </div>
        </div>

        {(userActivity?.dailyCounts || []).length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2 max-h-40 overflow-y-auto pr-1">
            {userActivity.dailyCounts.map((day) => {
              const isSelected = inspectDate === day.date;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => {
                    setActivityLoading(true);
                    setInspectDate(isSelected ? '' : day.date);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-ibm-mono flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold'
                      : 'border-[#e0dbce] dark:border-[#292524] bg-stone-50/70 dark:bg-stone-900/40 text-stone-600 dark:text-stone-400 hover:border-stone-400 dark:hover:border-stone-600'
                  }`}
                >
                  <span>{day.date}:</span>
                  <strong className={isSelected ? 'text-blue-700 dark:text-blue-200' : 'text-stone-900 dark:text-stone-100'}>
                    {day.count}
                  </strong>
                </button>
              );
            })}
          </div>
        )}

        {inspectDate && (
          <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] space-y-2.5">
            <p className="text-xs font-bold font-ibm-mono text-stone-900 dark:text-stone-100">
              {inspectDate} — {userActivity?.selectedDate === inspectDate ? (userActivity.activeUsers || []).length : '…'} Active User
              {(userActivity?.activeUsers || []).length === 1 ? '' : 's'}
            </p>

            {activityLoading && userActivity?.selectedDate !== inspectDate ? (
              <p className="text-xs text-stone-400 font-ibm-mono py-2">Loading active users...</p>
            ) : (userActivity?.activeUsers || []).length === 0 ? (
              <p className="text-xs text-stone-400 font-ibm-mono py-2">No active users recorded on {inspectDate}.</p>
            ) : (
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {userActivity.activeUsers.map((u) => (
                  <div
                    key={u._id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-stone-50/80 dark:bg-stone-900/50 border border-[#e0dbce]/70 dark:border-[#292524] text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
                      <span className="font-semibold text-stone-900 dark:text-stone-100">{u.fullName}</span>
                      {u.email && <span className="font-ibm-mono text-stone-500 truncate">{u.email}</span>}
                      {u.rollNumber && <span className="font-ibm-mono text-stone-400">{u.rollNumber}</span>}
                      {u.collegeName && (
                        <span className="text-[11px] text-stone-400 hidden sm:inline">• {u.collegeName}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 font-ibm-mono text-[11px] text-stone-500 shrink-0">
                      <span>{u.sessions} {u.sessions === 1 ? 'session' : 'sessions'}</span>
                      <span className="text-stone-700 dark:text-stone-300 font-semibold">
                        {formatDurationCompact(u.timeStayedSeconds)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Row 2: 30-Day Activity Chart + Judge & Infrastructure Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">30-Day Platform Activity</h3>
              <p className="text-xs text-stone-500">Daily Active Users vs. Code Submissions</p>
            </div>
            <div className="text-right font-ibm-mono">
              <span className="text-xs text-stone-400">24h Pass Rate: </span>
              <span className="text-sm font-bold text-emerald-600">{breakdown?.acceptanceRate24h ?? 0}%</span>
            </div>
          </div>
          <ActivityTrendChart
            dauTrend={engagement.dailyActiveTrend || []}
            subTrend={breakdown?.dailyTrend || []}
          />
        </div>

        {/* Judge Queue & System Infrastructure */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Server size={15} className="text-amber-600" /> System & Judge Health
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-ibm-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              {judgeQueue.engine || 'loading'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center p-2.5 rounded-lg bg-stone-50 dark:bg-stone-900/60 font-ibm-mono">
            <div>
              <p className="text-[10px] text-stone-400">Active Jobs</p>
              <p className="text-base font-black text-amber-600">{judgeQueue.active ?? 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-stone-400">Queued</p>
              <p className="text-base font-black text-stone-800 dark:text-stone-200">{judgeQueue.waiting ?? 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-stone-400">Concurrency</p>
              <p className="text-base font-black text-stone-800 dark:text-stone-200">{judgeQueue.concurrency ?? '—'}</p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-stone-500"><Database size={13} /> MongoDB</span>
              <span className="font-ibm-mono font-semibold text-emerald-600">
                {infra.mongodb?.status || '—'} ({infra.mongodb?.pingMs ?? '—'} ms)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-stone-500"><Zap size={13} /> Redis Cache/Queue</span>
              <span className={`font-ibm-mono font-semibold ${infra.redis?.status === 'connected' ? 'text-emerald-600' : 'text-amber-600'}`}>
                {infra.redis?.status || '—'} {infra.redis?.pingMs != null ? `(${infra.redis.pingMs} ms)` : ''}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-stone-500"><Cpu size={13} /> Memory (RSS / Heap)</span>
              <span className="font-ibm-mono text-stone-800 dark:text-stone-200">
                {infra.server?.rssMb ?? '—'} MB / {infra.server?.heapUsedMb ?? '—'} MB
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-stone-500"><Clock size={13} /> Uptime / CPUs</span>
              <span className="font-ibm-mono text-stone-800 dark:text-stone-200">
                {formatUptime(infra.server?.uptimeSec)} • {infra.server?.cpuCount ?? '—'} cores
              </span>
            </div>
          </div>

          {/* Execution Engine Comparison & Super Admin Toggle */}
          <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Execution Engine
              </span>
              <span className="text-[10px] font-ibm-mono text-stone-400">
                Active: <strong className="text-amber-600">{activeProvider === 'judge0' ? 'Judge0' : 'Local Sandbox'}</strong>
                {executionProviders.fallbackActive ? ' (Fallback)' : ''}
                {executionProviders.requireJudge0Locked ? ' • Locked' : ''}
              </span>
            </div>

            {executionProviders.activeAlert && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-700 dark:text-rose-300">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold">{executionProviders.activeAlert}</p>
                  {executionProviders.judge0?.lastError?.message && (
                    <p className="text-[10px] font-ibm-mono opacity-80">
                      Last Judge0 error ({executionProviders.judge0.lastError.statusCode}): {executionProviders.judge0.lastError.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            <input
              type="text"
              value={switchReason}
              onChange={(e) => setSwitchReason(e.target.value)}
              placeholder="Audit reason for switch (optional)"
              maxLength={200}
              className="w-full px-2.5 py-1 rounded border border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#141210] text-[11px] text-stone-800 dark:text-stone-200 outline-none focus:border-amber-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className={`p-2.5 rounded-lg border text-xs space-y-1.5 ${activeProvider === 'judge0' ? 'border-amber-500 bg-amber-500/5' : 'border-[#e0dbce] dark:border-[#292524] bg-stone-50/70 dark:bg-stone-900/40'}`}>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-stone-900 dark:text-stone-100">Azure Judge0</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-ibm-mono font-bold uppercase ${
                    executionProviders.judge0?.healthy
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : executionProviders.judge0?.configured
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'bg-stone-200 dark:bg-stone-800 text-stone-500'
                  }`}>
                    {executionProviders.judge0?.healthy ? 'Healthy' : executionProviders.judge0?.configured ? 'Offline' : 'Unconfigured'}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 leading-snug">
                  Dedicated VM • {executionProviders.judge0?.hasMtls ? 'mTLS Ready' : 'No mTLS'} • Async/Batch
                </p>
                <p className="text-[10px] font-ibm-mono text-stone-500 leading-snug">
                  {(executionProviders.judge0?.languages || []).map((l) => `${l.label} (${l.compilerId})`).join(' · ') || 'Java · C++ · C · Python'}
                </p>
                <button
                  type="button"
                  disabled={activeProvider === 'judge0' || !executionProviders.judge0?.healthy || Boolean(switchingProvider)}
                  onClick={() => handleSwitchProvider('judge0')}
                  className={`w-full py-1 rounded text-[11px] font-semibold transition-colors ${
                    activeProvider === 'judge0'
                      ? 'bg-amber-600 text-white cursor-default'
                      : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed'
                  }`}
                >
                  {switchingProvider === 'judge0' ? 'Switching…' : activeProvider === 'judge0' ? 'Active' : 'Use Judge0'}
                </button>
              </div>

              <div className={`p-2.5 rounded-lg border text-xs space-y-1.5 ${activeProvider === 'local_sandbox' ? 'border-amber-500 bg-amber-500/5' : 'border-[#e0dbce] dark:border-[#292524] bg-stone-50/70 dark:bg-stone-900/40'}`}>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-stone-900 dark:text-stone-100">Local Sandbox</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-ibm-mono font-bold uppercase ${
                    executionProviders.localSandbox?.available
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}>
                    {executionProviders.localSandbox?.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 leading-snug">
                  Host bwrap • cgroups v2 ({executionProviders.localSandbox?.cgroupsV2 || 'none'})
                </p>
                <p className="text-[10px] font-ibm-mono text-stone-500 leading-snug">
                  {(executionProviders.localSandbox?.languages || []).map((l) => l.label).join(' · ') || 'Java · C++ · C · Python'}
                </p>
                <button
                  type="button"
                  disabled={activeProvider === 'local_sandbox' || executionProviders.requireJudge0Locked || !executionProviders.localSandbox?.available || Boolean(switchingProvider)}
                  onClick={() => handleSwitchProvider('local_sandbox')}
                  className={`w-full py-1 rounded text-[11px] font-semibold transition-colors ${
                    activeProvider === 'local_sandbox'
                      ? 'bg-amber-600 text-white cursor-default'
                      : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed'
                  }`}
                >
                  {switchingProvider === 'local_sandbox' ? 'Switching…' : activeProvider === 'local_sandbox' ? 'Active' : 'Use Local Sandbox'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Verdicts, Languages, Live/Upcoming Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Verdict Distribution */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Award size={15} className="text-emerald-600" /> Submission Verdicts
            </h3>
            <span className="text-[11px] text-stone-400 font-ibm-mono">
              Avg {breakdown?.avgExecutionTimeMs ?? 0} ms
            </span>
          </div>
          <div className="space-y-2.5">
            {(breakdown?.verdicts || []).map((v) => {
              const pct = Math.round((v.count / totalVerdicts) * 100);
              return (
                <div key={v.status} className="space-y-1">
                  <div className="flex justify-between text-xs font-ibm-mono">
                    <span className="capitalize text-stone-700 dark:text-stone-300">{v.status.replace(/_/g, ' ')}</span>
                    <span className="text-stone-500">{v.count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${VERDICT_COLORS[v.status] || 'bg-stone-500'}`}
                      style={{ width: `${Math.max(2, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(!breakdown?.verdicts || breakdown.verdicts.length === 0) && (
              <p className="text-xs text-stone-400">No submissions recorded yet.</p>
            )}
          </div>
        </div>

        {/* Language Breakdown */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-3">
            <Code2 size={15} className="text-blue-600" /> Language Usage
          </h3>
          <div className="space-y-2.5">
            {(breakdown?.languages || []).map((l) => {
              const pct = Math.round((l.count / totalLangs) * 100);
              return (
                <div key={l.language} className="space-y-1">
                  <div className="flex justify-between text-xs font-ibm-mono">
                    <span className="uppercase font-semibold text-stone-700 dark:text-stone-300">{l.language}</span>
                    <span className="text-stone-500">{l.count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${LANG_COLORS[l.language] || 'bg-amber-500'}`}
                      style={{ width: `${Math.max(2, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(!breakdown?.languages || breakdown.languages.length === 0) && (
              <p className="text-xs text-stone-400">No language metrics yet.</p>
            )}
          </div>
        </div>

        {/* Live & Upcoming Exams */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-3">
            <Calendar size={15} className="text-amber-600" /> Live & Upcoming Exams (24h)
          </h3>
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {(assessments.liveAssessments || []).map((a) => (
              <div key={a._id} className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-stone-900 dark:text-stone-100 truncate">{a.title}</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-ibm-mono font-bold">LIVE</span>
                </div>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {a.collegeId?.name || 'Campus'} • Ends {new Date(a.endTime).toLocaleTimeString()}
                </p>
              </div>
            ))}
            {(assessments.upcomingAssessments || []).map((a) => (
              <div key={a._id} className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-900/60 border border-[#e0dbce] dark:border-[#292524] text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-800 dark:text-stone-200 truncate">{a.title}</span>
                  <span className="text-[10px] text-amber-600 font-ibm-mono">SOON</span>
                </div>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {a.collegeId?.name || 'Campus'} • Starts {new Date(a.startTime).toLocaleString()}
                </p>
              </div>
            ))}
            {(assessments.liveAssessments?.length || 0) === 0 &&
              (assessments.upcomingAssessments?.length || 0) === 0 && (
                <p className="text-xs text-stone-400">No live or upcoming assessments in the next 24 hours.</p>
              )}
          </div>
        </div>
      </div>

      {/* Row 4: Tenant Health Alerts & Top Active Campuses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-3">
            <AlertTriangle size={15} className="text-amber-500" /> Quota & Trial Alerts
          </h3>
          <div className="space-y-2">
            {(tenantHealth?.nearSeatLimit || []).map((c) => (
              <Link
                key={`limit-${c._id}`}
                to={`/admin/organizations/${c._id}`}
                className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/15 text-xs"
              >
                <div>
                  <p className="font-bold text-stone-900 dark:text-stone-100">{c.name}</p>
                  <p className="text-[11px] text-stone-500 font-ibm-mono">
                    Seats: {c.enrolledStudents}/{c.maxStudents} ({c.seatUtilizationPct}%) • Judge: {c.judgeUtilizationPct}%
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-600 text-white text-[10px] font-bold">HIGH USAGE</span>
              </Link>
            ))}
            {(tenantHealth?.expiringTrials || []).map((c) => (
              <Link
                key={`trial-${c._id}`}
                to={`/admin/organizations/${c._id}`}
                className="flex items-center justify-between p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/15 text-xs"
              >
                <div>
                  <p className="font-bold text-stone-900 dark:text-stone-100">{c.name}</p>
                  <p className="text-[11px] text-stone-500 font-ibm-mono">
                    Trial expires {new Date(c.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">EXPIRING</span>
              </Link>
            ))}
            {(tenantHealth?.nearSeatLimit?.length || 0) === 0 &&
              (tenantHealth?.expiringTrials?.length || 0) === 0 && (
                <div className="flex items-center gap-2 text-xs text-emerald-600 py-2">
                  <CheckCircle2 size={15} /> All active campuses are within healthy seat and trial limits.
                </div>
              )}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-3">
            <Building2 size={15} className="text-amber-600" /> Top Active Campuses (This Month)
          </h3>
          <div className="space-y-2">
            {(tenantHealth?.topActiveColleges || []).map((c, idx) => (
              <Link
                key={c._id}
                to={`/admin/organizations/${c._id}`}
                className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 dark:bg-stone-900/60 hover:bg-stone-100 dark:hover:bg-stone-900 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-ibm-mono font-bold flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-stone-900 dark:text-stone-100 truncate">{c.name}</p>
                    <p className="text-[11px] text-stone-500 font-ibm-mono">
                      {c.enrolledStudents} students • {c.planCode.toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="text-right font-ibm-mono">
                  <p className="font-bold text-stone-900 dark:text-stone-100">{c.judgeRunsThisMonth.toLocaleString()}</p>
                  <p className="text-[10px] text-stone-400">judge runs</p>
                </div>
              </Link>
            ))}
            {(tenantHealth?.topActiveColleges?.length || 0) === 0 && (
              <p className="text-xs text-stone-400">No campus usage data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformTelemetryView;
