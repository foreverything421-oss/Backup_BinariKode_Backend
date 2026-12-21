import MicroHubPage from '../../micro-hub/MicroHubPage';
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, Users, Upload, GraduationCap, UserCheck,
  ChevronRight, ArrowUpRight, Terminal, RefreshCw, Building2, ClipboardCheck
} from 'lucide-react';
import { adminService } from '@/admin/services/adminService';
import { teacherService } from '@/teacher/services/teacherService';
import { useAuth } from '@/auth/hooks/useAuth';
import SuperAdminDashboardHub from '../../organizations/pages/SuperAdminDashboardHub';
import { StatValueSkeleton, TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import StudentRankingsPanel from '@/shared/components/StudentRankingsPanel';
import toast from 'react-hot-toast';

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('auto'); // 'auto' | 'campus'
  const [stats, setStats] = useState({
    totalAuthorized: 0,
    activeAuthorized: 0,
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
  });
  const [recentEmails, setRecentEmails] = useState([]);
  const [seats, setSeats] = useState(null);
  const [loading, setLoading] = useState(true);

  const isSuperAdmin = user?.role === 'super_admin';
  const tenantKind = user?.tenantKind;
  const isMicroHubAdmin = !isSuperAdmin && tenantKind === 'micro_hub' && user?.hubManagement === true;

  const fetchCampusRankings = useCallback(
    (params) => (isMicroHubAdmin ? teacherService.getStudentRankings(params) : adminService.getRankings(params)),
    [isMicroHubAdmin]
  );

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      if (isMicroHubAdmin) {
        const res = await teacherService.getMicroHubDashboard();
        const data = res.data?.data || {};
        setSeats(data.seats || null);
        setStats(data.stats || { totalAuthorized: 0, activeAuthorized: 0, totalUsers: 0, totalStudents: 0, totalTeachers: 0 });
        setRecentEmails(data.recentEmails || []);
      } else {
        const [statsRes, emailsRes, seatsRes] = await Promise.all([
          adminService.getStats(),
          adminService.getAuthorizedEmails({ limit: 5 }),
          adminService.getSeats().catch(() => null),
        ]);
        setSeats(seatsRes?.data?.data || null);
        setStats(statsRes.data.data);
        setRecentEmails(emailsRes.data.data.authorizedEmails || []);
      }
    } catch {
      toast.error('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, [isMicroHubAdmin]);

  useEffect(() => {
    if ((tenantKind === 'micro_hub' && !isMicroHubAdmin) || (isSuperAdmin && viewMode !== 'campus')) return undefined;
    let cancelled = false;
    (async () => {
      try {
        if (isMicroHubAdmin) {
          const res = await teacherService.getMicroHubDashboard();
          if (cancelled) return;
          const data = res.data?.data || {};
          setSeats(data.seats || null);
          setStats(data.stats || { totalAuthorized: 0, activeAuthorized: 0, totalUsers: 0, totalStudents: 0, totalTeachers: 0 });
          setRecentEmails(data.recentEmails || []);
        } else {
          const [statsRes, emailsRes, seatsRes] = await Promise.all([
            adminService.getStats(),
            adminService.getAuthorizedEmails({ limit: 5 }),
            adminService.getSeats().catch(() => null),
          ]);
          if (cancelled) return;
          setSeats(seatsRes?.data?.data || null);
          setStats(statsRes.data.data);
          setRecentEmails(emailsRes.data.data.authorizedEmails || []);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load dashboard metrics.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tenantKind, isMicroHubAdmin, viewMode, isSuperAdmin]);

  if (!isSuperAdmin && user?.tenantKind === 'micro_hub' && !user?.hubManagement) return <MicroHubPage />;

  // If Super Admin and not manually toggled to campus view, show the Multi-Tenant Organizations Hub
  if (isSuperAdmin && viewMode !== 'campus') {
    return <SuperAdminDashboardHub onSwitchToCampusView={() => setViewMode('campus')} />;
  }

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Super Admin Campus Mode Notice */}
      {isSuperAdmin && (
        <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-purple-600" />
            <span className="text-xs font-semibold text-purple-900 dark:text-purple-300">
              Viewing Default Campus View. Multi-tenant control plane is active.
            </span>
          </div>
          <button
            onClick={() => setViewMode('auto')}
            className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1"
          >
            Switch to Organizations Hub →
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Admin Overview
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-0.5">
            {isMicroHubAdmin
              ? 'Organisation enrollment governance, team permissions, and account activation metrics.'
              : 'Campus enrollment governance, allowlist permissions, and account activation metrics.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isMicroHubAdmin ? (
            <>
              <Link to="/teacher/faculty" className="btn-primary btn-sm">
                <Shield size={14} /> Manage Faculty
              </Link>
              <Link to="/teacher/students" className="btn-secondary btn-sm">
                <Users size={14} /> Manage Students
              </Link>
            </>
          ) : (
            <>
              <Link to="/admin/emails" className="btn-primary btn-sm">
                <Shield size={14} /> Manage Allowlist
              </Link>
              <Link to="/admin/users" className="btn-secondary btn-sm">
                <Users size={14} /> View Users
              </Link>
            </>
          )}
          <button
            onClick={loadDashboardData}
            className="btn-secondary btn-sm cursor-pointer"
            title="Refresh stats"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Student seat usage (admins, HODs and teachers are not counted) */}
      {seats && (() => {
        const pct = Math.min(100, Math.round((seats.usedSeats / Math.max(1, seats.maxStudents)) * 100));
        const full = seats.remainingSeats === 0;
        const low = !full && pct >= 85;
        const bar = full ? 'bg-red-600' : low ? 'bg-amber-500' : 'bg-emerald-600';
        return (
          <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xs">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 font-ibm-mono">
                  Student Seats · {seats.planCode} plan
                </p>
                <p className="text-3xl font-extrabold text-stone-900 dark:text-stone-100 font-ibm-mono mt-1">
                  {seats.activeStudents.toLocaleString()}
                  <span className="text-stone-400"> / {seats.maxStudents.toLocaleString()}</span>
                </p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${full ? 'text-red-600' : low ? 'text-amber-600' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {seats.remainingSeats.toLocaleString()} seat{seats.remainingSeats === 1 ? '' : 's'} left
                </p>
                {seats.expiresAt && (
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Plan renews / expires {new Date(seats.expiresAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
            <div className="h-2.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden mt-3">
              <div className={`h-full transition-all ${bar}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-[11px] text-stone-500 mt-2">
              {seats.pendingInvites > 0
                ? `${seats.pendingInvites.toLocaleString()} seat${seats.pendingInvites === 1 ? ' is' : 's are'} reserved by pending invitations. `
                : ''}
              {full
                ? 'Seat limit reached: no more students can be invited. Contact the platform team to upgrade.'
                : low
                  ? 'Running low on seats. Contact the platform team to upgrade.'
                  : 'Admins, HODs and teachers do not use seats.'}
            </p>
          </div>
        );
      })()}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Authorized',
            value: stats.totalAuthorized,
            subtitle: `${stats.activeAuthorized} active accounts`,
            icon: Shield,
            color: 'text-amber-800 dark:text-amber-400',
            bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/50',
          },
          {
            label: 'Registered Users',
            value: stats.totalUsers,
            subtitle: 'Activated logins',
            icon: UserCheck,
            color: 'text-emerald-700 dark:text-emerald-400',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/50',
          },
          {
            label: 'Faculty & Teachers',
            value: stats.totalTeachers,
            subtitle: 'Question creators',
            icon: GraduationCap,
            color: 'text-stone-700 dark:text-stone-300',
            bg: 'bg-stone-100 dark:bg-stone-800 border-stone-300 dark:border-stone-700',
          },
          {
            label: 'Enrolled Students',
            value: stats.totalStudents,
            subtitle: 'Active participants',
            icon: Users,
            color: 'text-amber-700 dark:text-amber-400',
            bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/50',
          },
        ].map(({ label, value, subtitle, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between">
              <span className="stat-label">{label}</span>
              <div className={`w-8 h-8 rounded-lg ${bg} border flex items-center justify-center`}>
                <Icon size={16} className={color} />
              </div>
            </div>
            <div className="stat-value">{loading ? <StatValueSkeleton /> : value}</div>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">{subtitle}</p>
          </div>
        ))}
      </div>

      {/* Quick Action Cards & Recent Allowlist Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Action Highlights */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Administrative Actions</h3>

          <Link
            to={isMicroHubAdmin ? '/teacher/students' : '/admin/emails'}
            className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                <Upload size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  Bulk CSV Import
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isMicroHubAdmin ? 'Import students or teachers via CSV' : 'Upload spreadsheet of email IDs'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            to={isMicroHubAdmin ? '/teacher/faculty' : '/admin/emails'}
            className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center justify-center flex-shrink-0">
                <Shield size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  {isMicroHubAdmin ? 'Teachers & Co-admins' : 'Authorize Email'}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isMicroHubAdmin ? 'Invite & manage teaching staff' : 'Add faculty or student manually'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            to={isMicroHubAdmin ? '/teacher/assessments' : '/admin/users'}
            className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                {isMicroHubAdmin ? <ClipboardCheck size={18} /> : <Users size={18} />}
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  {isMicroHubAdmin ? 'Assessments & Exams' : 'User Directory'}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isMicroHubAdmin ? 'Schedule & monitor proctored tests' : 'Review all registered accounts'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Recently Added Allowlist Table */}
        <div className="lg:col-span-2 card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-3">
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Recently Authorized Emails</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Most recent accounts approved for registration</p>
            </div>
            <Link
              to={isMicroHubAdmin ? '/teacher/students' : '/admin/emails'}
              className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold font-ibm-mono inline-flex items-center gap-1 group"
            >
              View all <ArrowUpRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-stone-600 dark:text-stone-400 uppercase border-b border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 font-ibm-sans">
                <tr>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-0">
                      <TableRowsSkeleton rows={5} cols={4} />
                    </td>
                  </tr>
                ) : recentEmails.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                      No emails authorized yet.
                    </td>
                  </tr>
                ) : (
                  recentEmails.map((item) => (
                    <tr key={item._id} className="text-xs hover:bg-stone-50/70 dark:hover:bg-stone-800/40 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-stone-900 dark:text-stone-100">{item.fullName}</td>
                      <td className="py-2.5 px-3 font-ibm-mono text-stone-600 dark:text-stone-400">{item.email}</td>
                      <td className="py-2.5 px-3">
                        <span className={`capitalize font-ibm-mono text-[11px] font-semibold ${
                          item.role === 'admin'
                            ? 'text-stone-800 dark:text-stone-300'
                            : item.role === 'teacher'
                            ? 'text-amber-800 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-ibm-mono font-medium ${
                          item.isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-400 dark:text-stone-500'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${item.isActive ? 'bg-emerald-600' : 'bg-stone-300 dark:bg-stone-600'}`} />
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Campus & Department Rankings */}
      <div className="card p-5">
        <StudentRankingsPanel
          fetchRankings={fetchCampusRankings}
          showDepartmentSummary={!isMicroHubAdmin}
          title={isMicroHubAdmin ? 'Organisation Student Rankings' : 'Campus & Department Rankings'}
          subtitle={
            isMicroHubAdmin
              ? 'Student rankings across assessments and practice in your organisation.'
              : 'Click any department card to inspect its students alongside their Department Rank and College Rank.'
          }
        />
      </div>
    </div>
  );
};

export default AdminDashboardPage;
