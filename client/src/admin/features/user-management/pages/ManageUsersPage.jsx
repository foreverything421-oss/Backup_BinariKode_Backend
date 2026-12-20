import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users, Search, Filter, RefreshCw, CheckCircle, Clock,
  Terminal, Building2
} from 'lucide-react';
import { adminService } from '@/admin/services/adminService';
import { platformService } from '@/admin/services/platformService';
import { useAuth } from '@/auth/hooks/useAuth';
import RoleBadge from '@/shared/components/RoleBadge';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import UserAnalyticsModal from '../components/UserAnalyticsModal';
import { formatDurationCompact } from '../utils/formatters';
import toast from 'react-hot-toast';

const PAGE_SIZE = 25;

const formatOnlineAgo = (iso) => {
  if (!iso) return 'just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 15) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  return `${Math.floor(diffSec / 60)}m ago`;
};

const ManageUsersPage = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', role: '', isActive: '', collegeId: '', onlineOnly: false });
  const [selectedUserId, setSelectedUserId] = useState(null);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    if (isSuperAdmin) {
      const fetchOrgs = async () => {
        try {
          const res = await platformService.getOrganizations();
          setOrganizations(res.data?.colleges || res.colleges || res.data || []);
        } catch (err) {
          console.error('Failed to load organizations', err);
        }
      };
      fetchOrgs();
    }
  }, [isSuperAdmin]);

  const fetchUsers = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        search: filters.search || undefined,
        role: filters.role || undefined,
        isActive: filters.isActive !== '' ? filters.isActive : undefined,
        collegeId: filters.collegeId || undefined,
        onlineOnly: filters.onlineOnly ? 'true' : undefined,
      };
      const res = await adminService.getUsers(params);
      const incoming = res.data.data.users || [];
      const nextPagination = res.data.data.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

      setUsers((prev) => {
        if (!append) return incoming;
        const seen = new Set(prev.map((u) => u._id));
        return [...prev, ...incoming.filter((u) => !seen.has(u._id))];
      });
      setPagination(nextPagination);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to load users.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(1, false);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  // Keep online dots & last-seen fresh silently every 10s
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden && pagination.page === 1) {
        adminService
          .getUsers({
            page: 1,
            limit: PAGE_SIZE,
            search: filters.search || undefined,
            role: filters.role || undefined,
            isActive: filters.isActive !== '' ? filters.isActive : undefined,
            collegeId: filters.collegeId || undefined,
            onlineOnly: filters.onlineOnly ? 'true' : undefined,
          })
          .then((res) => {
            const incoming = res.data?.data?.users;
            if (Array.isArray(incoming)) setUsers(incoming);
          })
          .catch(() => {});
      }
    }, 10000);
    return () => clearInterval(id);
  }, [filters, pagination.page]);

  const hasMore = pagination.page < pagination.totalPages;
  const loadMoreRef = useInfiniteScroll({
    hasMore,
    loading,
    loadingMore,
    onLoadMore: () => fetchUsers(pagination.page + 1, true),
  });

  const handleCloseModal = useCallback(() => setSelectedUserId(null), []);

  // Roll numbers only exist for students; hide the column when viewing staff only
  const showRoll = !filters.role || filters.role === 'student';

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Registered Users Directory
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
            View student, faculty and admin accounts that have completed registration and email verification.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
          <input
            type="text"
            placeholder="Search registered users by name, email, or roll number..."
            value={filters.search}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
            className="input pl-10"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap font-ibm-mono">
          <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-xs font-medium pl-1">
            <Filter size={14} /> Filter:
          </div>

          {/* Super Admin Organization Filter */}
          {isSuperAdmin && (
            <select
              value={filters.collegeId}
              onChange={(e) => setFilters((p) => ({ ...p, collegeId: e.target.value }))}
              className="input py-1.5 px-3 text-xs w-auto cursor-pointer border-purple-300 dark:border-purple-800/60 bg-purple-500/5 font-ibm-mono"
            >
              <option value="">All Organizations</option>
              {organizations.map((org) => (
                <option key={org._id} value={org._id}>
                  {org.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={filters.role}
            onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
            className="input py-1.5 px-3 text-xs w-auto cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="hod">HODs</option>
            <option value="college_admin">College Admins</option>
          </select>

          <select
            value={filters.isActive}
            onChange={(e) => setFilters((p) => ({ ...p, isActive: e.target.value }))}
            className="input py-1.5 px-3 text-xs w-auto cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>

          <button
            type="button"
            onClick={() => setFilters((p) => ({ ...p, onlineOnly: !p.onlineOnly }))}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-ibm-mono border transition-colors cursor-pointer ${
              filters.onlineOnly
                ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                : 'bg-white dark:bg-[#141210] text-stone-600 dark:text-stone-300 border-[#e0dbce] dark:border-[#292524] hover:border-emerald-500/60'
            }`}
            title="Show only users active in the last 5 minutes"
          >
            <span className={`w-2 h-2 rounded-full ${filters.onlineOnly ? 'bg-white animate-pulse' : 'bg-emerald-500'}`} />
            Online Only
          </button>

          <button
            onClick={() => fetchUsers(1, false)}
            className="btn-ghost p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-ibm-sans">
            <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
              <tr>
                <th className="px-5 py-3.5">User</th>
                {showRoll && <th className="px-5 py-3.5">Roll No</th>}
                <th className="px-5 py-3.5">Role</th>
                {isSuperAdmin && <th className="px-5 py-3.5">Organization</th>}
                <th className="px-5 py-3.5">Verification</th>
                <th className="px-5 py-3.5">Account Status</th>
                <th className="px-5 py-3.5">Last Seen / Time</th>
                <th className="px-5 py-3.5">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
              {loading ? (
                <tr>
                  <td colSpan={(showRoll ? 7 : 6) + (isSuperAdmin ? 1 : 0)} className="p-0">
                    <TableRowsSkeleton rows={8} cols={(showRoll ? 7 : 6) + (isSuperAdmin ? 1 : 0)} />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={(showRoll ? 7 : 6) + (isSuperAdmin ? 1 : 0)} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                    <Users size={36} className="mx-auto mb-2 opacity-40 text-stone-400" />
                    No registered users found matching the query.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u._id}
                    onClick={() => setSelectedUserId(u._id)}
                    className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors cursor-pointer"
                    title="Click to view complete activity & date-wise breakdown"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 flex items-center justify-center font-bold font-ibm-mono text-xs flex-shrink-0">
                          {u.fullName?.charAt(0)?.toUpperCase() || 'U'}
                          {u.isOnline && (
                            <span
                              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#141210]"
                              title="Online Now"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-stone-900 dark:text-stone-100">{u.fullName}</p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    {showRoll && (
                      <td className="px-5 py-3.5 font-ibm-mono text-stone-700 dark:text-stone-300 text-xs">
                        {u.role === 'student' && u.rollNumber ? u.rollNumber : <span className="text-stone-400 dark:text-stone-500">—</span>}
                      </td>
                    )}
                    <td className="px-5 py-3.5">
                      <RoleBadge role={u.role} />
                    </td>
                    {isSuperAdmin && (
                      <td className="px-5 py-3.5">
                        {u.collegeId ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                            <Building2 size={12} className="text-purple-600 dark:text-purple-400" />
                            <span>{u.collegeId.name}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-stone-400 font-ibm-mono">Platform Admin</span>
                        )}
                      </td>
                    )}
                    <td className="px-5 py-3.5">
                      {u.isEmailVerified ? (
                        <span className="badge-accepted">
                          <CheckCircle size={12} /> Verified
                        </span>
                      ) : (
                        <span className="badge-pending">
                          <Clock size={12} /> Unverified
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-ibm-mono font-medium ${
                        u.isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/50'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-stone-400'}`} />
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                      {u.isOnline ? (
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Online now
                          </span>
                          <span className="block text-[10px] text-emerald-600/80 dark:text-emerald-400/80">
                            {formatOnlineAgo(u.lastSeenAt)}
                          </span>
                        </div>
                      ) : u.lastSeenAt || u.lastLoginAt ? (
                        <span>
                          {new Date(u.lastSeenAt || u.lastLoginAt).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      ) : (
                        <span className="text-stone-400 dark:text-stone-500">Never</span>
                      )}
                      {u.totalTimeStayedSeconds > 0 && (
                        <span className="block text-[10px] text-stone-400 mt-0.5">
                          {formatDurationCompact(u.totalTimeStayedSeconds)} ({u.activeDaysCount}d)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                      {new Date(u.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {loadingMore && (
          <div className="border-t border-[#e0dbce]/60 dark:border-[#292524]/60">
            <TableRowsSkeleton rows={4} cols={(showRoll ? 7 : 6) + (isSuperAdmin ? 1 : 0)} />
          </div>
        )}

        <div ref={loadMoreRef} className="h-1" />

        {/* Status Footer */}
        {!loading && pagination.total > 0 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
            <div>
              Loaded {users.length} of {pagination.total} registered users
            </div>
            <div className="text-stone-500 dark:text-stone-400">
              {loadingMore ? 'Loading more users...' : hasMore ? 'Scroll down to load more' : 'All users loaded'}
            </div>
          </div>
        )}
      </div>

      <UserAnalyticsModal
        userId={selectedUserId}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default ManageUsersPage;
