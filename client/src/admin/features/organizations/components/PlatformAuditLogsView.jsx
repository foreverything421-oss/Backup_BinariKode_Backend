import { useState, useEffect, useCallback } from 'react';
import { Shield, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import platformService from '@/admin/services/platformService';
import toast from 'react-hot-toast';

export const PlatformAuditLogsView = ({ colleges = [] }) => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [actorRole, setActorRole] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const loadLogs = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await platformService.getAuditLogs({
          page,
          limit: 20,
          actorRole: actorRole || undefined,
          collegeId: collegeId || undefined,
          action: actionFilter.trim() || undefined,
        });
        setLogs(res.data.logs || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch {
        toast.error('Failed to load platform audit logs.');
      } finally {
        setLoading(false);
      }
    },
    [actorRole, collegeId, actionFilter]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await platformService.getAuditLogs({
          page: 1,
          limit: 20,
          actorRole: actorRole || undefined,
          collegeId: collegeId || undefined,
          action: actionFilter.trim() || undefined,
        });
        if (!cancelled) {
          setLogs(res.data.logs || []);
          setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      } catch {
        if (!cancelled) toast.error('Failed to load platform audit logs.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [actorRole, collegeId, actionFilter]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <input
            type="text"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Exact action key (e.g. IMPERSONATE_COLLEGE)..."
            className="input text-xs py-2 max-w-xs"
          />
          <select
            value={actorRole}
            onChange={(e) => setActorRole(e.target.value)}
            className="input text-xs py-2 w-auto"
          >
            <option value="">All Actor Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="college_admin">College Admin</option>
            <option value="hod">HOD</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
          </select>
          <select
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            className="input text-xs py-2 w-auto max-w-xs"
          >
            <option value="">All Campuses</option>
            {colleges.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button onClick={() => loadLogs(pagination.page)} className="btn-secondary btn-sm cursor-pointer">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Logs Table */}
      <div className="rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e0dbce] dark:border-[#292524] bg-stone-50 dark:bg-stone-900/60 text-stone-500 uppercase font-ibm-mono text-[11px]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Campus</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-400">
                    Loading audit logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-stone-400">
                    <Shield size={22} className="mx-auto mb-2 opacity-50" />
                    No audit log entries match the current filters.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40">
                    <td className="py-3 px-4 font-ibm-mono text-stone-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-ibm-mono font-bold text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-ibm-mono">
                      <span className="text-stone-800 dark:text-stone-200">{log.actorRole || 'system'}</span>
                      {log.actorEmail && (
                        <span className="block text-[10px] text-stone-400">{log.actorEmail}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-stone-700 dark:text-stone-300">
                      {log.collegeId?.name || 'Platform'}
                    </td>
                    <td className="py-3 px-4 text-stone-500 max-w-md truncate font-ibm-mono text-[11px]">
                      {log.metadata ? JSON.stringify(log.metadata) : log.reason || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#e0dbce] dark:border-[#292524] flex items-center justify-between text-xs text-stone-500">
          <span className="font-ibm-mono">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} entries)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadLogs(pagination.page - 1)}
              className="btn-secondary btn-sm cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadLogs(pagination.page + 1)}
              className="btn-secondary btn-sm cursor-pointer disabled:opacity-40"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformAuditLogsView;
