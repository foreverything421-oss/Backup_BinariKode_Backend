import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Users, Plus, Search, Ban,
  CheckCircle2, RefreshCw, Key, AlertTriangle,
  Globe, Clock, Terminal, Trash2, RotateCcw, AlertOctagon,
  Activity, TrendingUp, FileText
} from 'lucide-react';
import platformService from '@/admin/services/platformService';
import CreateOrganizationModal from '../components/CreateOrganizationModal';
import PlatformTelemetryView from '../components/PlatformTelemetryView';
import PlatformAuditLogsView from '../components/PlatformAuditLogsView';
import FeatureManagementView from '../components/FeatureManagementView';
import ContentReviewView from '../components/ContentReviewView';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import toast from 'react-hot-toast';

export const SuperAdminDashboardHub = ({ onSwitchToCampusView }) => {
  // Active organizations list & platform overview
  const [colleges, setColleges] = useState([]);
  const [readinessKey, setReadinessKey] = useState(0);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tabs: 'organizations' | 'recycle_bin'
  const [activeTab, setActiveTab] = useState('organizations');
  const [recycleBinColleges, setRecycleBinColleges] = useState([]);
  const [recycleLoading, setRecycleLoading] = useState(false);

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');

  // Modals & Action Targets
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [restoreTarget, setRestoreTarget] = useState(null);
  const [purgeTarget, setPurgeTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Support Impersonation Modal
  const [impersonateTarget, setImpersonateTarget] = useState(null);
  const [impersonateReason, setImpersonateReason] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [collegesRes, overviewRes] = await Promise.all([
        platformService.getOrganizations({
          search: search || undefined,
          status: statusFilter || undefined,
          planCode: planFilter || undefined,
          limit: 50,
        }),
        platformService.getOverview(),
      ]);
      setColleges(collegesRes.data.colleges || []);
      setOverview(overviewRes.data.overview || null);
    } catch {
      toast.error('Failed to load platform organizations data.');
    } finally {
      setLoading(false);
    }
  };

  const loadRecycleBin = async () => {
    setRecycleLoading(true);
    try {
      const res = await platformService.getRecycleBin({
        search: search || undefined,
      });
      setRecycleBinColleges(res.data.colleges || []);
    } catch {
      toast.error('Failed to load recycle bin records.');
    } finally {
      setRecycleLoading(false);
    }
  };

  const refreshOverviewSilent = async () => {
    try {
      const overviewRes = await platformService.getOverview();
      if (overviewRes?.data?.overview) {
        setOverview(overviewRes.data.overview);
      }
    } catch {
      // Silent background refresh
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [collegesRes, overviewRes] = await Promise.all([
          platformService.getOrganizations({
            status: statusFilter || undefined,
            planCode: planFilter || undefined,
            limit: 50,
          }),
          platformService.getOverview(),
        ]);
        if (cancelled) return;
        setColleges(collegesRes.data.colleges || []);
        setOverview(overviewRes.data.overview || null);
      } catch {
        if (!cancelled) toast.error('Failed to load platform organizations data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    if (activeTab === 'recycle_bin') {
      (async () => {
        try {
          const res = await platformService.getRecycleBin({});
          if (!cancelled) setRecycleBinColleges(res.data.colleges || []);
        } catch {
          if (!cancelled) toast.error('Failed to load recycle bin records.');
        } finally {
          if (!cancelled) setRecycleLoading(false);
        }
      })();
    }

    return () => { cancelled = true; };
  }, [statusFilter, planFilter, activeTab]);

  // Keep Online Now & overview counts updated live without manual page refresh
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) {
        refreshOverviewSilent();
      }
    }, 10000);
    return () => clearInterval(id);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'recycle_bin') {
      loadRecycleBin();
    } else {
      loadData();
    }
  };

  const handleToggleSuspend = async () => {
    if (!suspendTarget) return;
    const isCurrentlySuspended = suspendTarget.status === 'suspended';
    const targetSuspend = !isCurrentlySuspended;

    setActionLoading(true);
    try {
      const res = await platformService.suspendOrganization(suspendTarget._id, {
        suspend: targetSuspend,
        reason: suspendReason || (targetSuspend ? 'Suspended by Super Admin' : 'Reactivated by Super Admin'),
      });
      toast.success(res.message);
      setSuspendTarget(null);
      setSuspendReason('');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update organization status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteToRecycleBin = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      const res = await platformService.deleteOrganization(deleteTarget._id);
      toast.success(res.message || `Moved ${deleteTarget.name} to Recycle Bin.`);
      setDeleteTarget(null);
      await Promise.all([loadData(), loadRecycleBin()]);
    } catch (err) {
      toast.error(err.message || 'Failed to move organization to recycle bin.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestoreFromRecycleBin = async () => {
    if (!restoreTarget) return;
    setActionLoading(true);
    try {
      const res = await platformService.restoreOrganization(restoreTarget._id);
      toast.success(res.message || `Restored ${restoreTarget.name} successfully.`);
      setRestoreTarget(null);
      await Promise.all([loadData(), loadRecycleBin()]);
    } catch (err) {
      toast.error(err.message || 'Failed to restore organization.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePurgePermanently = async () => {
    if (!purgeTarget) return;
    setActionLoading(true);
    try {
      const res = await platformService.purgeOrganization(purgeTarget._id);
      toast.success(res.message || `Permanently purged ${purgeTarget.name}.`);
      setPurgeTarget(null);
      await Promise.all([loadData(), loadRecycleBin()]);
    } catch (err) {
      toast.error(err.message || 'Failed to permanently delete organization.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleImpersonate = async () => {
    if (!impersonateTarget) return;
    if (!impersonateReason.trim() || impersonateReason.trim().length < 5) {
      toast.error('A specific reason (minimum 5 characters) is required for support audit logging.');
      return;
    }

    setActionLoading(true);
    try {
      await platformService.impersonateOrganization(impersonateTarget._id, {
        reason: impersonateReason.trim(),
      });
      toast.success(`Support session opened for ${impersonateTarget.name}!`);
      setImpersonateTarget(null);
      setImpersonateReason('');
      localStorage.setItem('collegeCode', impersonateTarget.code);
      window.location.href = `/admin/campus?college=${impersonateTarget.code}`;
    } catch (err) {
      toast.error(err.message || 'Support impersonation failed.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Super Admin Hub Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-ibm-mono font-bold uppercase tracking-wider bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
              Super Admin Control Plane
            </span>
            <span className="text-xs text-stone-400 font-ibm-mono">Multi-Tenant Platform</span>
          </div>
          <h2 className="text-2xl font-black text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Building2 className="text-amber-700 dark:text-amber-400" size={26} />
            Enrolled Organizations
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-0.5">
            Manage institutional tenants, assign plan quotas, suspend/activate campuses, and safely recycle inactive organizations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {onSwitchToCampusView && (
            <button
              onClick={onSwitchToCampusView}
              className="btn-secondary btn-sm cursor-pointer"
              title="Switch to single college campus view"
            >
              <Terminal size={14} /> Campus View
            </button>
          )}
          <button
            onClick={() => {
              loadData();
              if (activeTab === 'recycle_bin') loadRecycleBin();
            }}
            className="btn-secondary btn-sm cursor-pointer"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary btn-sm cursor-pointer"
          >
            <Plus size={15} /> Onboard Organization
          </button>
        </div>
      </div>

      {/* High-Level Platform Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('telemetry')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('telemetry');
            }
          }}
          className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] hover:border-emerald-500/60 shadow-2xs cursor-pointer transition-colors"
          title="Click to view who is online"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Online Now</span>
            <Activity size={16} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-stone-900 dark:text-stone-100 font-ibm-mono">
            {overview?.presence?.total?.toLocaleString() ?? '0'}
          </p>
          <p className="text-[11px] text-stone-500 mt-1 flex flex-wrap gap-1 items-center">
            <span className="text-emerald-600 font-semibold">{overview?.presence?.byRole?.student ?? 0} students</span>
            <span>•</span>
            <span className="text-blue-600 font-semibold">
              {(overview?.presence?.byRole?.teacher ?? 0) + (overview?.presence?.byRole?.hod ?? 0)} faculty
            </span>
            <span>•</span>
            <span className="text-purple-600 font-semibold">{overview?.presence?.activeExamSessions ?? 0} in exam</span>
          </p>
          <span className="text-[10px] font-ibm-mono text-emerald-600 dark:text-emerald-400 mt-1.5 inline-block">
            View who&apos;s online &rarr;
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Active Users</span>
            <TrendingUp size={16} className="text-amber-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 dark:text-stone-100 font-ibm-mono">
            {overview?.engagement?.dau?.toLocaleString() ?? '0'} <span className="text-xs font-normal text-stone-400">DAU</span>
          </p>
          <p className="text-[11px] text-stone-500 mt-1 font-ibm-mono">
            WAU: <strong>{overview?.engagement?.wau ?? 0}</strong> • MAU: <strong>{overview?.engagement?.mau ?? 0}</strong> ({overview?.engagement?.stickinessPct ?? 0}%)
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Total Users</span>
            <Users size={16} className="text-blue-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 dark:text-stone-100 font-ibm-mono">
            {overview?.users?.totalUsers?.toLocaleString() ?? '—'}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            {overview?.users?.students ?? 0} students • {overview?.users?.teachers ?? 0} faculty • {overview?.users?.collegeAdmins ?? 0} admins
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Organizations</span>
            <Building2 size={16} className="text-amber-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 dark:text-stone-100 font-ibm-mono">
            {overview?.colleges?.total ?? colleges.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1 flex flex-wrap gap-1 items-center">
            <span className="text-emerald-600 font-semibold">{overview?.colleges?.active ?? 0} active</span>
            <span>•</span>
            <span className="text-amber-600 font-semibold">{overview?.colleges?.trial ?? 0} trial</span>
            <span>•</span>
            <span className="text-red-600 font-semibold">{overview?.colleges?.suspended ?? 0} suspended</span>
            {overview?.colleges?.deleted > 0 && (
              <>
                <span>•</span>
                <span className="text-stone-400 font-semibold">{overview.colleges.deleted} in bin</span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Navigation Tabs: Enrolled Campuses, Platform Telemetry, Audit Logs, Recycle Bin */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
        <button
          onClick={() => setActiveTab('organizations')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'organizations'
              ? 'bg-amber-500 text-stone-900 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
          }`}
        >
          <Building2 size={15} />
          <span>Active Campuses</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/15 font-ibm-mono">
            {colleges.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'telemetry'
              ? 'bg-amber-500 text-stone-900 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
          }`}
        >
          <Activity size={15} />
          <span>Live Telemetry & Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('content_review')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'content_review'
              ? 'bg-amber-500 text-stone-900 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
          }`}
        >
          <FileText size={15} />
          <span>Content Review</span>
        </button>

        <button
          onClick={() => setActiveTab('features')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'features'
              ? 'bg-amber-500 text-stone-900 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
          }`}
        >
          <FileText size={15} />
          <span>Feature Management</span>
        </button>

        <button
          onClick={() => setActiveTab('audit_logs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'audit_logs'
              ? 'bg-amber-500 text-stone-900 shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
          }`}
        >
          <FileText size={15} />
          <span>Audit & Security Logs</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('recycle_bin');
            loadRecycleBin();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'recycle_bin'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
          }`}
        >
          <Trash2 size={15} />
          <span>Recycle Bin (30-Day Retention)</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-ibm-mono font-bold ${
              activeTab === 'recycle_bin'
                ? 'bg-black/30 text-white'
                : 'bg-red-500/15 text-red-600 dark:text-red-400'
            }`}
          >
            {overview?.colleges?.deleted ?? recycleBinColleges.length}
          </span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      {(activeTab === 'organizations' || activeTab === 'recycle_bin') && (
        <div className="p-4 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] flex flex-col md:flex-row items-center justify-between gap-3 shadow-2xs">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full md:w-auto flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
            <input
              type="text"
              placeholder={
                activeTab === 'recycle_bin'
                  ? 'Search deleted organizations in recycle bin...'
                  : 'Search organizations by name, code, slug, or domain...'
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10 text-xs py-2"
            />
          </div>
          <button type="submit" className="btn-secondary btn-sm cursor-pointer whitespace-nowrap">
            Search
          </button>
        </form>

        {activeTab === 'organizations' && (
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input text-xs py-2 min-w-[130px] font-ibm-sans"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="suspended">Suspended</option>
            </select>

            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="input text-xs py-2 min-w-[130px] font-ibm-sans"
            >
              <option value="">All Plans</option>
              <option value="trial">Trial</option>
              <option value="standard">Standard</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
        )}
        </div>
      )}

      {/* View: Live Telemetry & Analytics */}
      {activeTab === 'telemetry' && (
        <PlatformTelemetryView overview={overview} onRefreshOverview={refreshOverviewSilent} />
      )}

      {activeTab === 'content_review' && <ContentReviewView onApproved={() => setReadinessKey(k => k + 1)} />}
      {activeTab === 'features' && <FeatureManagementView key={readinessKey} colleges={colleges} />}

      {/* View: Audit & Security Logs */}
      {activeTab === 'audit_logs' && (
        <PlatformAuditLogsView colleges={colleges} />
      )}

      {/* View: Active Organizations Table */}
      {activeTab === 'organizations' && (
        <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden shadow-2xs">
          {loading ? (
            <div className="p-2">
              <TableRowsSkeleton rows={5} cols={5} />
            </div>
          ) : colleges.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Building2 size={36} className="mx-auto text-stone-400" />
              <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm">No organizations found</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No institutional tenants match the search filter. Click "+ Onboard Organization" to provision a new campus.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-[#fbfaf7] dark:bg-[#1c1917] text-stone-500 font-ibm-mono">
                    <th className="py-3 px-4 font-semibold">Organization</th>
                    <th className="py-3 px-4 font-semibold">Code / Domain</th>
                    <th className="py-3 px-4 font-semibold">Plan & Capacity</th>
                    <th className="py-3 px-4 font-semibold">Enrolled</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
                  {colleges.map((c) => {
                    const isSuspended = c.status === 'suspended';
                    return (
                      <tr
                        key={c._id}
                        className="hover:bg-stone-50/50 dark:hover:bg-stone-900/30 transition-colors"
                      >
                        {/* Organization Name */}
                        <td className="py-3.5 px-4">
                          <Link
                            to={`/admin/organizations/${c._id}`}
                            className="font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-2"
                          >
                            <Building2 size={15} className="text-amber-600 flex-shrink-0" />
                            <span>{c.name}</span>
                          </Link>
                          <p className="text-[11px] text-stone-400 font-ibm-mono ml-6">
                            Created {new Date(c.createdAt).toLocaleDateString()}
                          </p>
                        </td>

                        {/* Code / Domain */}
                        <td className="py-3.5 px-4 font-ibm-mono">
                          <span className="font-bold text-amber-700 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                            {c.code}
                          </span>
                          {c.domain && (
                            <p className="text-[11px] text-stone-500 mt-0.5 flex items-center gap-1 font-ibm-sans">
                              <Globe size={11} /> {c.domain}
                            </p>
                          )}
                        </td>

                        {/* Plan Tier */}
                        <td className="py-3.5 px-4">
                          <span className="font-bold uppercase font-ibm-mono text-[11px] text-stone-800 dark:text-stone-200">
                            {c.plan?.code || 'trial'}
                          </span>
                          <p className="text-[11px] text-stone-500 font-ibm-mono">
                            Max {c.plan?.maxStudents?.toLocaleString() || 100} students
                          </p>
                        </td>

                        {/* Metrics */}
                        <td className="py-3.5 px-4 font-ibm-mono text-stone-700 dark:text-stone-300">
                          <div>
                            <strong>{c.metrics?.studentsCount || 0}</strong> students
                          </div>
                          <div className="text-[11px] text-stone-500">
                            {c.metrics?.departmentsCount || 0} depts · {c.metrics?.teachersCount || 0} faculty
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-ibm-mono text-[10px] font-bold uppercase tracking-wider ${
                              isSuspended
                                ? 'bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800'
                                : c.status === 'active'
                                ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                            }`}
                          >
                            ● {c.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Manage / Details Button */}
                            <Link
                              to={`/admin/organizations/${c._id}`}
                              className="btn-secondary btn-sm text-[11px] py-1 px-2.5"
                            >
                              Details
                            </Link>

                            {/* Suspend / Reactivate Button */}
                            <button
                              onClick={() => setSuspendTarget(c)}
                              className={`p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                isSuspended
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60'
                                  : 'bg-red-50 hover:bg-red-100 text-red-700 dark:bg-red-950/50 dark:hover:bg-red-900/60'
                              }`}
                              title={isSuspended ? 'Reactivate Organization' : 'Suspend Organization & Admin'}
                            >
                              {isSuspended ? <CheckCircle2 size={14} /> : <Ban size={14} />}
                            </button>

                            {/* Support Impersonation Button */}
                            <button
                              onClick={() => setImpersonateTarget(c)}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer"
                              title="Support Impersonation Access"
                            >
                              <Key size={14} />
                            </button>

                            {/* Move to Recycle Bin (Soft Delete) */}
                            <button
                              onClick={() => setDeleteTarget(c)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                              title="Delete Organization (Move to Recycle Bin for 30 days)"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* View: Recycle Bin Table */}
      {activeTab === 'recycle_bin' && (
        <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden shadow-2xs">
          <div className="p-4 bg-red-50/50 dark:bg-red-950/20 border-b border-red-200/50 dark:border-red-900/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trash2 className="text-red-600 dark:text-red-400" size={18} />
              <div>
                <h4 className="font-bold text-xs text-red-900 dark:text-red-200">
                  Organization Recycle Bin (30-Day Retention Policy)
                </h4>
                <p className="text-[11px] text-red-700/80 dark:text-red-400/80">
                  Organizations deleted by Platform Super Admins are held here for 30 days with all accounts deactivated. You can restore them or permanently purge them at any time.
                </p>
              </div>
            </div>
            <button
              onClick={loadRecycleBin}
              className="btn-secondary btn-sm text-[11px] py-1 cursor-pointer"
            >
              <RefreshCw size={12} /> Refresh Bin
            </button>
          </div>

          {recycleLoading ? (
            <div className="p-12 text-center text-xs text-stone-400 font-ibm-mono">
              Loading recycle bin items...
            </div>
          ) : recycleBinColleges.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Trash2 size={36} className="mx-auto text-stone-400" />
              <h4 className="font-bold text-stone-800 dark:text-stone-200 text-sm">Recycle Bin is empty</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No organizations are currently in the recycle bin. When an organization is deleted, it will be held here safely for 30 days before being permanently purged.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-[#fbfaf7] dark:bg-[#1c1917] text-stone-500 font-ibm-mono">
                    <th className="py-3 px-4 font-semibold">Deleted Organization</th>
                    <th className="py-3 px-4 font-semibold">Code / Domain</th>
                    <th className="py-3 px-4 font-semibold">Data Retained</th>
                    <th className="py-3 px-4 font-semibold">Purge Schedule</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
                  {recycleBinColleges.map((c) => (
                    <tr
                      key={c._id}
                      className="hover:bg-red-50/20 dark:hover:bg-red-950/10 transition-colors"
                    >
                      {/* Name & Deletion info */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                          <Building2 size={15} className="text-red-500 flex-shrink-0" />
                          <span>{c.name}</span>
                        </div>
                        <p className="text-[11px] text-stone-400 font-ibm-mono ml-6">
                          Deleted on {c.deletedAt ? new Date(c.deletedAt).toLocaleDateString() : 'Recently'}
                        </p>
                      </td>

                      {/* Code / Domain */}
                      <td className="py-3.5 px-4 font-ibm-mono">
                        <span className="font-bold text-stone-600 dark:text-stone-400 bg-stone-200/50 dark:bg-stone-800/50 px-1.5 py-0.5 rounded">
                          {c.code}
                        </span>
                        {c.domain && (
                          <p className="text-[11px] text-stone-400 mt-0.5 flex items-center gap-1 font-ibm-sans">
                            <Globe size={11} /> {c.domain}
                          </p>
                        )}
                      </td>

                      {/* Retained Data Metrics */}
                      <td className="py-3.5 px-4 font-ibm-mono text-stone-600 dark:text-stone-400">
                        <div>
                          <strong>{c.metrics?.studentsCount || 0}</strong> students · <strong>{c.metrics?.teachersCount || 0}</strong> faculty
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {c.metrics?.departmentsCount || 0} depts · {c.metrics?.assessmentsCount || 0} exams
                        </div>
                      </td>

                      {/* Retention Countdown */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold font-ibm-mono bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                          <Clock size={12} />
                          {c.daysRemaining > 0 ? `Purges in ${c.daysRemaining} days` : 'Expiring today'}
                        </span>
                        <p className="text-[10px] text-stone-400 mt-0.5 font-ibm-mono">
                          Expires {c.deletedExpiresAt ? new Date(c.deletedExpiresAt).toLocaleDateString() : 'in 30 days'}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full font-ibm-mono text-[10px] font-bold uppercase tracking-wider bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800">
                          ● IN RECYCLE BIN
                        </span>
                        <p className="text-[10px] text-stone-400 mt-0.5">All accounts locked</p>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Restore Button */}
                          <button
                            onClick={() => setRestoreTarget(c)}
                            className="btn-secondary btn-sm text-[11px] py-1 px-3 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 flex items-center gap-1.5 cursor-pointer font-bold"
                            title="Restore organization and reactivate all users"
                          >
                            <RotateCcw size={12} />
                            Restore
                          </button>

                          {/* Purge Permanently Button */}
                          <button
                            onClick={() => setPurgeTarget(c)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 dark:hover:bg-red-950 transition-colors cursor-pointer"
                            title="Permanently erase this organization and all its data immediately"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Onboard Organization Modal */}
      <CreateOrganizationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={() => {
          loadData();
        }}
      />

      {/* Move to Recycle Bin Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 text-red-600 flex items-center justify-center flex-shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                  Move {deleteTarget.name} to Recycle Bin?
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  The organization will be moved to the <strong>Recycle Bin with a 30-day retention window</strong>.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl space-y-1.5 text-xs text-red-900 dark:text-red-300">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle size={14} /> What happens when moved to the Recycle Bin:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[11px] text-red-800 dark:text-red-400">
                <li>All faculty, teachers, HODs, students, and college admin accounts are <strong>immediately deactivated</strong>.</li>
                <li>All active sessions and JWT tokens for this campus are revoked immediately.</li>
                <li>No one from this college will be able to log in or take assessments.</li>
                <li>All college data is preserved in the Recycle Bin for <strong>30 days</strong>.</li>
                <li>You can <strong>restore</strong> the organization and reactivate all accounts anytime within 30 days.</li>
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={actionLoading}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteToRecycleBin}
                disabled={actionLoading}
                className="btn-danger btn-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={13} />
                {actionLoading ? 'Deleting...' : 'Move to Recycle Bin'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {restoreTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <RotateCcw size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                  Restore {restoreTarget.name}?
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  Restoring will reactivate the campus and all associated faculty, teachers, HODs, and student accounts.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl space-y-1 text-xs text-emerald-900 dark:text-emerald-300">
              <p className="font-bold flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Immediate Recovery:
              </p>
              <p className="text-[11px] text-emerald-800 dark:text-emerald-400">
                Campus status will return to <strong>ACTIVE</strong>. All students, teachers, and admins will regain immediate login access and their saved assessments will be accessible again.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRestoreTarget(null)}
                disabled={actionLoading}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRestoreFromRecycleBin}
                disabled={actionLoading}
                className="btn-success btn-sm flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={13} />
                {actionLoading ? 'Restoring...' : 'Confirm Restore'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanently Purge Confirmation Modal */}
      {purgeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="bg-white dark:bg-[#141210] border border-red-500/40 rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 text-red-600 flex items-center justify-center flex-shrink-0">
                <AlertOctagon size={22} />
              </div>
              <div>
                <h3 className="font-extrabold text-red-600 dark:text-red-400 text-base">
                  Permanently Delete {purgeTarget.name}?
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  This action is <strong>irreversible</strong> and will completely wipe all data.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-red-950/20 border border-red-800/40 rounded-xl space-y-1.5 text-xs text-red-400">
              <p className="font-bold flex items-center gap-1.5 text-red-500">
                <AlertTriangle size={14} /> The following records will be permanently erased:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[11px] text-stone-400">
                <li>All faculty, HOD, teacher, and student user accounts</li>
                <li>All departments, batches, and academic cohorts</li>
                <li>All authored challenge questions and test cases</li>
                <li>All scheduled exams, assessments, and student submissions</li>
                <li>All authorized emails and audit histories</li>
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPurgeTarget(null)}
                disabled={actionLoading}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handlePurgePermanently}
                disabled={actionLoading}
                className="btn-danger btn-sm flex items-center gap-1.5 cursor-pointer font-bold"
              >
                <Trash2 size={13} />
                {actionLoading ? 'Purging...' : 'Permanently Purge All Data'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend Confirmation Modal */}
      {suspendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  suspendTarget.status === 'suspended' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {suspendTarget.status === 'suspended' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                  {suspendTarget.status === 'suspended'
                    ? `Reactivate ${suspendTarget.name}?`
                    : `Suspend ${suspendTarget.name} & Admin?`}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  {suspendTarget.status === 'suspended'
                    ? 'Reactivating will restore access for all students, teachers, and administrators.'
                    : 'Suspending this organization will deactivate its admin, block all students from logging in, and terminate all active sessions.'}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Reason / Note:
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Non-payment, violation of terms, maintenance..."
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                className="input text-xs resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSuspendTarget(null)}
                disabled={actionLoading}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleToggleSuspend}
                disabled={actionLoading}
                className={suspendTarget.status === 'suspended' ? 'btn-success btn-sm cursor-pointer' : 'btn-danger btn-sm cursor-pointer'}
              >
                {actionLoading
                  ? 'Processing...'
                  : suspendTarget.status === 'suspended'
                  ? 'Confirm Reactivation'
                  : 'Confirm Suspension'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Impersonation Modal */}
      {impersonateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                <Key size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                  Support Impersonation Access
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  Generate a time-boxed 30-minute session for <strong>{impersonateTarget.name}</strong>. An immutable
                  audit record will be stored in the college audit log.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Ticket / Support Reason (Required, min 5 chars): <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                required
                placeholder="e.g. Investigating test sync issue reported in Ticket #104..."
                value={impersonateReason}
                onChange={(e) => setImpersonateReason(e.target.value)}
                className="input text-xs resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setImpersonateTarget(null)}
                disabled={actionLoading}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleImpersonate}
                disabled={actionLoading}
                className="btn-primary btn-sm cursor-pointer"
              >
                {actionLoading ? 'Connecting...' : 'Establish Session'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboardHub;
