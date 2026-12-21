import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Building2, Users, Shield, ArrowLeft, Ban, CheckCircle2,
  Download, AlertTriangle,
  RefreshCw, Pencil, Search, ShieldAlert, Globe, Clock, Trophy
} from 'lucide-react';
import platformService from '@/admin/services/platformService';
import toast from 'react-hot-toast';
import PlanEditorCard from '../components/PlanEditorCard';
import StudentRankingsPanel from '@/shared/components/StudentRankingsPanel';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';

export const OrganizationDetailPage = () => {
  const { id } = useParams();

  const [collegeData, setCollegeData] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPagination, setUsersPagination] = useState({ page: 1, totalPages: 1 });
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [usersReload, setUsersReload] = useState(0);
  const [usersLoadingMore, setUsersLoadingMore] = useState(false);
  const [usersError, setUsersError] = useState('');
  const usersFetching = useRef(false);
  const [editPlanSignal, setEditPlanSignal] = useState(0);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'departments' | 'plan' | 'audit'

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Users filter state
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userStatus, setUserStatus] = useState('');

  // Suspend modal confirmation
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  const [prevId, setPrevId] = useState(id);
  if (id !== prevId) {
    setPrevId(id);
    setUsersPage(1);
    setUsers([]);
    setLoading(true);
  }

  const loadCollegeData = async () => {
    setLoading(true);
    try {
      const res = await platformService.getOrganization(id);
      setCollegeData(res.data);
    } catch {
      toast.error('Failed to load organization details.');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = () => {
    setUsersLoading(true);
    setUsersError('');
    setUsersPage(1);
    setUsersReload((value) => value + 1);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await platformService.getOrganization(id);
        if (!cancelled) setCollegeData(res.data);
      } catch {
        if (!cancelled) toast.error('Failed to load organization details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (activeTab !== 'users') return;
    let cancelled = false;
    usersFetching.current = true;
    platformService.getOrganizationUsers(id, {
      page: usersPage, limit: 25, search: submittedSearch || undefined,
      role: userRole || undefined, status: userStatus || undefined,
    }).then((res) => {
      if (cancelled) return;
      setUsersError('');
      setUsers((previous) => {
        if (usersPage === 1) return res.data.users || [];
        const seen = new Set(previous.map((user) => user._id));
        return [...previous, ...(res.data.users || []).filter((user) => !seen.has(user._id))];
      });
      setUsersTotal(res.data.pagination.total);
      setUsersPagination(res.data.pagination);
    }).catch((err) => { if (!cancelled) setUsersError(err.message || 'Failed to load organization users.'); })
      .finally(() => { if (!cancelled) { usersFetching.current = false; setUsersLoading(false); setUsersLoadingMore(false); } });
    return () => { cancelled = true; };
  }, [id, activeTab, usersPage, userRole, userStatus, submittedSearch, usersReload]);

  const usersSentinel = useInfiniteScroll({
    hasMore: activeTab === 'users' && !usersError && usersPagination.page < usersPagination.totalPages,
    loading: loading || usersLoading, loadingMore: usersLoadingMore,
    onLoadMore: () => { if (!usersFetching.current) { usersFetching.current = true; setUsersLoadingMore(true); setUsersPage((value) => value + 1); } },
  });

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setUsersLoading(true);
    setUsersError('');
    setSubmittedSearch(userSearch.trim());
    setUsersPage(1);
  };

  const handleToggleSuspend = async () => {
    if (!collegeData?.college) return;
    const isCurrentlySuspended = collegeData.college.status === 'suspended';
    const targetSuspend = !isCurrentlySuspended;

    setActionLoading(true);
    try {
      const res = await platformService.suspendOrganization(id, {
        suspend: targetSuspend,
        reason: suspendReason || (targetSuspend ? 'Suspended by Super Admin' : 'Reactivated by Super Admin'),
      });
      toast.success(res.message);
      setShowSuspendModal(false);
      setSuspendReason('');
      await loadCollegeData();
      if (activeTab === 'users') await loadUsers();
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportData = async () => {
    try {
      const res = await platformService.exportOrganizationData(id);
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `${collegeData?.college?.slug || 'college'}_backup_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      toast.success('Organization backup exported successfully!');
    } catch {
      toast.error('Failed to export organization data.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
        <p className="text-xs text-stone-500 font-ibm-mono">Loading organization workspace...</p>
      </div>
    );
  }

  if (!collegeData?.college) {
    return (
      <div className="p-8 text-center space-y-3">
        <AlertTriangle className="mx-auto text-amber-600" size={36} />
        <h3 className="font-bold text-lg text-stone-900 dark:text-stone-100">Organization not found</h3>
        <Link to="/admin" className="btn-secondary inline-flex items-center gap-2">
          <ArrowLeft size={14} /> Back to Organizations
        </Link>
      </div>
    );
  }

  const { college, adminUser, departments, recentUsage, recentAuditLogs } = collegeData;
  const isSuspended = college.status === 'suspended';

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Navigation & Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-amber-600 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Organizations Hub
          </Link>
          <div className="flex items-center gap-2">
            {college.kind === 'micro_hub' && <Link to={`/admin/organizations/${id}/team`} className="btn-primary btn-sm">Team & Students</Link>}
            <button onClick={() => { loadCollegeData(); loadUsers(); }} className="btn-secondary btn-sm">
              <RefreshCw size={13} /> Refresh
            </button>
            <button
              onClick={() => {
                setActiveTab('plan');
                setEditPlanSignal((n) => n + 1);
              }}
              className="btn-primary btn-sm"
            >
              <Pencil size={13} /> Edit Subscription
            </button>
            <button onClick={handleExportData} className="btn-secondary btn-sm">
              <Download size={13} /> Export Backup
            </button>
            <button
              onClick={() => setShowSuspendModal(true)}
              className={isSuspended ? 'btn-success btn-sm' : 'btn-danger btn-sm'}
            >
              {isSuspended ? (
                <>
                  <CheckCircle2 size={13} /> Reactivate Organization
                </>
              ) : (
                <>
                  <Ban size={13} /> Suspend Organization & Admin
                </>
              )}
            </button>
          </div>
        </div>

        {/* Organization Hero Banner */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-600/10 dark:bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 flex-shrink-0">
              <Building2 size={28} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
                  {college.name}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-ibm-mono font-bold uppercase tracking-wider ${
                    isSuspended
                      ? 'bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800'
                      : college.status === 'active'
                      ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                  }`}
                >
                  ● {college.status}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-ibm-mono font-semibold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                  {college.plan?.code || 'trial'} plan
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-stone-500 font-ibm-mono">
                <span>
                  Code: <strong className="text-stone-700 dark:text-stone-300">{college.code}</strong>
                </span>
                <span>
                  Slug: <strong className="text-stone-700 dark:text-stone-300">{college.slug}</strong>
                </span>
                {college.domain && (
                  <span className="flex items-center gap-1">
                    <Globe size={11} /> {college.domain}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock size={11} /> {college.timezone || 'Asia/Kolkata'}
                </span>
              </div>
            </div>
          </div>

          {/* Org Admin Snapshot Card */}
          <div className="p-3.5 rounded-xl bg-[#fbfaf7] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] w-full md:w-auto md:min-w-[280px]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-ibm-mono">
                Organization Admin
              </span>
              <span
                className={`text-[10px] font-ibm-mono px-1.5 py-0.2 rounded font-semibold ${
                  adminUser?.isActive !== false
                    ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50'
                    : 'text-red-600 bg-red-50 dark:bg-red-950/50'
                }`}
              >
                {adminUser?.isActive !== false ? 'Active' : 'Suspended'}
              </span>
            </div>
            <p className="font-bold text-xs text-stone-900 dark:text-stone-100">
              {adminUser?.fullName || 'Not Provisioned'}
            </p>
            <p className="text-xs text-stone-500 font-ibm-mono truncate">{adminUser?.email || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Suspension Alert if Suspended */}
      {isSuspended && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-3 animate-fade-in">
          <ShieldAlert className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-bold text-sm text-red-900 dark:text-red-200">
              Organization is Currently Suspended
            </h4>
            <p className="text-xs text-red-700 dark:text-red-400 mt-0.5 leading-relaxed">
              All students, faculty, and administrators belonging to this college are blocked from logging in. All
              in-flight JWT sessions and background code evaluation runs have been terminated.
            </p>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-stone-200 dark:border-stone-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400'
              : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Users size={14} /> Organization Users ({usersTotal})
        </button>
        <button
          onClick={() => setActiveTab('departments')}
          className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'departments'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400'
              : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Building2 size={14} /> Departments ({departments?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('plan')}
          className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'plan'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400'
              : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Shield size={14} /> Plan & Quota Usage
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400'
              : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Clock size={14} /> Audit Trail
        </button>
        <button
          onClick={() => setActiveTab('rankings')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'rankings'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400'
              : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Trophy size={14} /> Student & Dept Rankings
        </button>
      </div>

      {/* Tab 1: Organization Users Directory */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] flex flex-col md:flex-row items-center justify-between gap-3 shadow-2xs">
            <form onSubmit={handleSearchSubmit} className="flex-1 w-full md:w-auto flex items-center gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
                <input
                  type="text"
                  placeholder="Search users by name, email, roll number..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="input pl-10 text-xs py-2"
                />
              </div>
              <button type="submit" className="btn-secondary btn-sm cursor-pointer whitespace-nowrap">
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <select
                value={userRole}
                onChange={(e) => {
                  setUserRole(e.target.value);
                  setUsersPage(1);
                }}
                className="input text-xs py-2 min-w-[120px] font-ibm-sans"
              >
                <option value="">All Roles</option>
                <option value="student">Students</option>
                <option value="teacher">Teachers</option>
                <option value="hod">HODs</option>
                <option value="college_admin">College Admins</option>
              </select>

              <select
                value={userStatus}
                onChange={(e) => {
                  setUserStatus(e.target.value);
                  setUsersPage(1);
                }}
                className="input text-xs py-2 min-w-[130px] font-ibm-sans"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Suspended / Inactive</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden shadow-2xs">
            {usersLoading ? (
              <div className="p-8 text-center text-xs text-stone-400 font-ibm-mono">Loading users directory...</div>
            ) : users.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-400 font-ibm-mono">
                No users found matching the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-[#fbfaf7] dark:bg-[#1c1917] text-stone-500 font-ibm-mono">
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold">Department</th>
                      <th className="py-3 px-4 font-semibold">Roll No / Year</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-stone-50/50 dark:hover:bg-stone-900/30 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-stone-900 dark:text-stone-100">{u.fullName}</p>
                          <p className="text-[11px] text-stone-500 font-ibm-mono">{u.email}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-ibm-mono text-[10px] font-bold uppercase tracking-wider ${
                              u.role === 'college_admin' || u.role === 'admin'
                                ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300'
                                : u.role === 'hod'
                                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                                : u.role === 'teacher'
                                ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300'
                                : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-stone-600 dark:text-stone-400">
                          {u.departmentId?.name ? (
                            <span>
                              {u.departmentId.name} <span className="font-ibm-mono text-[10px]">({u.departmentId.code})</span>
                            </span>
                          ) : (
                            <span className="text-stone-400 italic">None</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-ibm-mono text-stone-600 dark:text-stone-400">
                          {u.rollNumber || (u.passingYear ? `Class ${u.passingYear}` : '—')}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              u.isActive !== false
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                            }`}
                          >
                            {u.isActive !== false ? '● Active' : '● Deactivated'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-ibm-mono text-stone-500">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="p-4 text-xs text-stone-500" ref={usersSentinel}>
              {usersError ? <p role="alert">{usersError} <button className="btn-secondary btn-sm" onClick={() => setUsersReload((value) => value + 1)}>Retry users</button></p>
                : usersLoadingMore ? 'Loading more users…' : `Loaded ${users.length} of ${usersTotal} users${users.length >= usersTotal ? ' · All users loaded' : ''}`}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Departments */}
      {activeTab === 'departments' && (
        <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden shadow-2xs">
          {departments?.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-400 font-ibm-mono">
              No departments registered in this organization.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-[#fbfaf7] dark:bg-[#1c1917] text-stone-500 font-ibm-mono">
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Code</th>
                  <th className="py-3 px-4 font-semibold">Head of Department (HOD)</th>
                  <th className="py-3 px-4 font-semibold">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
                {departments.map((d) => (
                  <tr key={d._id} className="hover:bg-stone-50/50 dark:hover:bg-stone-900/30">
                    <td className="py-3 px-4 font-bold text-stone-900 dark:text-stone-100">{d.name}</td>
                    <td className="py-3 px-4 font-ibm-mono text-amber-700 dark:text-amber-400 font-semibold">{d.code}</td>
                    <td className="py-3 px-4">
                      {d.hodId ? (
                        <div>
                          <p className="font-semibold text-stone-800 dark:text-stone-200">{d.hodId.fullName}</p>
                          <p className="text-[10px] text-stone-500 font-ibm-mono">{d.hodId.email}</p>
                        </div>
                      ) : (
                        <span className="text-stone-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-ibm-mono text-stone-500">
                      {new Date(d.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Tab 3: Plan & Quota Usage */}
      {activeTab === 'plan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PlanEditorCard collegeId={id} plan={college.plan} onSaved={loadCollegeData} openSignal={editPlanSignal} />

          <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] space-y-4 shadow-2xs">
            <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Clock size={16} className="text-amber-600" /> Recent Monthly Usage
            </h4>
            {recentUsage?.length === 0 ? (
              <p className="text-xs text-stone-400 italic">No historical usage recorded yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {recentUsage.map((u) => (
                  <div
                    key={u._id}
                    className="flex justify-between items-center p-2 rounded bg-stone-50 dark:bg-stone-900/50 font-ibm-mono"
                  >
                    <span className="font-semibold text-stone-700 dark:text-stone-300">{u.month}</span>
                    <span className="text-amber-600 font-bold">{u.judgeRuns.toLocaleString()} runs</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Audit Trail */}
      {activeTab === 'audit' && (
        <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden shadow-2xs">
          {recentAuditLogs?.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-400 font-ibm-mono">
              No audit logs recorded for this organization.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs font-ibm-mono">
              <thead>
                <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-[#fbfaf7] dark:bg-[#1c1917] text-stone-500">
                  <th className="py-3 px-4 font-semibold font-ibm-sans">Action</th>
                  <th className="py-3 px-4 font-semibold font-ibm-sans">Actor Role</th>
                  <th className="py-3 px-4 font-semibold font-ibm-sans">Details</th>
                  <th className="py-3 px-4 font-semibold font-ibm-sans">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
                {recentAuditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-stone-50/50 dark:hover:bg-stone-900/30">
                    <td className="py-3 px-4 font-bold text-amber-700 dark:text-amber-400">{log.action}</td>
                    <td className="py-3 px-4 text-stone-600 dark:text-stone-400">{log.actorRole || 'system'}</td>
                    <td className="py-3 px-4 text-stone-500 truncate max-w-xs">
                      {JSON.stringify(log.meta || {})}
                    </td>
                    <td className="py-3 px-4 text-stone-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Tab 5: Student & Department Rankings */}
      {activeTab === 'rankings' && (
        <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl p-5 shadow-2xs">
          <StudentRankingsPanel
            key={id}
            fetchRankings={(params) => platformService.getOrganizationRankings(id, params)}
            showDepartmentSummary={true}
            title={`${college.name} — Student & Department Rankings`}
          />
        </div>
      )}

      {/* Suspend Confirmation Modal */}
      {showSuspendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isSuspended ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {isSuspended ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
              </div>
              <div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">
                  {isSuspended ? 'Reactivate Organization?' : 'Suspend Organization & Admin?'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  {isSuspended
                    ? `This will restore platform access for ${college.name} and unblock its organization administrators.`
                    : `Suspending ${college.name} will immediately deactivate its organization administrators and terminate all active student & teacher sessions.`}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Reason / Internal Note:
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Non-payment, term end, security review..."
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                className="input text-xs resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSuspendModal(false)}
                disabled={actionLoading}
                className="btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleToggleSuspend}
                disabled={actionLoading}
                className={isSuspended ? 'btn-success btn-sm' : 'btn-danger btn-sm'}
              >
                {actionLoading
                  ? 'Processing...'
                  : isSuspended
                  ? 'Confirm Reactivation'
                  : 'Confirm Suspension'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationDetailPage;
