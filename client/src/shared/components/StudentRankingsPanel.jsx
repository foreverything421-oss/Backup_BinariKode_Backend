import React, { useState, useEffect, useRef } from 'react';
import StudentQuestionActivity from './StudentQuestionActivity';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import {
  Trophy,
  Award,
  Search,
  Building2,
  Users,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';

function RankBadge({ rank, variant = 'college' }) {
  if (!rank) {
    return <span className="text-xs font-ibm-mono text-stone-400">—</span>;
  }

  if (rank === 1) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold font-ibm-mono bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/50">
        <Trophy size={11} /> #{rank}
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold font-ibm-mono bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-200 border border-stone-300 dark:border-stone-600">
        <Award size={11} /> #{rank}
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold font-ibm-mono bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300 border border-orange-300/70 dark:border-orange-700/50">
        <Award size={11} /> #{rank}
      </span>
    );
  }

  return (
    <span
      className={`text-xs font-bold font-ibm-mono ${
        variant === 'college'
          ? 'text-stone-700 dark:text-stone-300'
          : 'text-stone-600 dark:text-stone-400'
      }`}
    >
      #{rank}
    </span>
  );
}

export default function StudentRankingsPanel({
  fetchRankings,
  fetchStudentActivity,
  showDepartmentSummary = true,
  initialDepartmentId = '',
  title = 'Student & Department Rankings',
  subtitle = 'Live leaderboard ranked by unique accepted problems solved and earliest solve time.',
}) {
  const [data, setData] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retry, setRetry] = useState(0);
  const fetching = useRef(false);
  const fetchRef = useRef(fetchRankings);
  useEffect(() => { fetchRef.current = fetchRankings; }, [fetchRankings]);

  const [departmentId, setDepartmentId] = useState(initialDepartmentId);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 25;

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setLoading(true);
      setError(null);
      setSearch(trimmed);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    fetching.current = true;
    const params = { page, limit };
    if (departmentId) params.departmentId = departmentId;
    if (search) params.search = search;
    fetchRef.current(params).then((res) => {
      if (cancelled) return;
      const payload = res?.data?.data || res?.data || res;
      setError(null);
      setData((previous) => {
        if (page === 1) return payload;
        const seen = new Set((previous?.students || []).map((student) => student._id));
        return { ...payload, students: [...(previous?.students || []), ...(payload.students || []).filter((student) => !seen.has(student._id))] };
      });
    }).catch((err) => { if (!cancelled) setError(err?.response?.data?.message || err?.message || 'Failed to load rankings'); })
      .finally(() => { if (!cancelled) { fetching.current = false; setLoading(false); setLoadingMore(false); } });
    return () => { cancelled = true; };
  }, [page, departmentId, search, retry]);

  const sentinel = useInfiniteScroll({
    hasMore: !error && (data?.pagination?.page || 1) < (data?.pagination?.totalPages || 1), loading, loadingMore,
    onLoadMore: () => { if (!fetching.current) { fetching.current = true; setLoadingMore(true); setPage((value) => value + 1); } },
  });

  const handleSelectDepartment = (deptId) => {
    setLoading(true);
    setError(null);
    setDepartmentId((prev) => (prev === deptId ? '' : deptId));
    setPage(1);
  };

  const departments = data?.departments || [];
  const students = data?.students || [];
  const pagination = data?.pagination || { page: 1, limit, total: 0, totalPages: 1 };
  const activeDept = departments.find((d) => String(d._id) === String(departmentId));

  return (
    <div className="space-y-5">
      {/* Header + Summary Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Trophy size={16} className="text-amber-600 dark:text-amber-400" />
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        {data && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-ibm-mono">
            <span className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
              Total Students: <strong>{data.totalCollegeStudents ?? pagination.total}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
              Active Solvers: <strong>{data.rankedCount ?? 0}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Department-Wise Leaderboard Cards */}
      {showDepartmentSummary && departments.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Building2 size={13} /> Department Rankings (Click to filter students)
            </span>
            {departmentId && (
              <button
                type="button"
                onClick={() => {
                  setDepartmentId('');
                  setPage(1);
                }}
                className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1"
              >
                <X size={12} /> Show All Departments
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {departments.map((dept) => {
              const isSelected = String(departmentId) === String(dept._id);
              return (
                <button
                  key={dept._id}
                  type="button"
                  onClick={() => handleSelectDepartment(String(dept._id))}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-500 dark:border-amber-600 ring-1 ring-amber-500/40'
                      : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <RankBadge rank={dept.deptLeaderboardRank} />
                        <span className="text-xs font-bold font-ibm-mono text-stone-500 dark:text-stone-400 uppercase">
                          {dept.code}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate mt-1">
                        {dept.name}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold font-ibm-mono text-emerald-700 dark:text-emerald-400">
                        {dept.totalSolved}
                      </div>
                      <div className="text-[10px] font-ibm-mono uppercase text-stone-400">
                        Total Solved
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                    <span className="flex items-center gap-1 font-ibm-mono">
                      <Users size={12} /> {dept.activeSolvers}/{dept.studentCount} active
                    </span>
                    {dept.topStudent ? (
                      <span className="truncate max-w-[55%] text-stone-700 dark:text-stone-300">
                        Top: <strong>{dept.topStudent.fullName}</strong> ({dept.topStudent.solvedCount})
                      </span>
                    ) : (
                      <span className="text-stone-400">No solves yet</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search + Active Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, roll number, or email..."
            className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {showDepartmentSummary && departments.length > 0 && (
            <select
              value={departmentId}
              onChange={(e) => {
                setDepartmentId(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            >
              <option value="">All Departments ({data?.totalCollegeStudents ?? 0})</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code}) — {d.studentCount}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {activeDept && (
        <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
          <span>
            Showing students in <strong>{activeDept.name} ({activeDept.code})</strong> — Dept
            Rank #{activeDept.deptLeaderboardRank}
          </span>
          <button
            type="button"
            onClick={() => {
              setDepartmentId('');
              setPage(1);
            }}
            className="font-semibold underline hover:no-underline"
          >
            Clear filter
          </button>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Student Rankings Table */}
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/50 text-[11px] font-bold font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <th className="py-3 px-4">College Rank</th>
                <th className="py-3 px-4">Dept Rank</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Batch / Sec</th>
                <th className="py-3 px-4 text-right">Solved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    <div className="inline-flex items-center gap-2 text-xs font-ibm-mono">
                      <Loader2 size={15} className="animate-spin text-amber-600" />
                      Loading rankings...
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500 text-sm">
                    No students match the current filter.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr
                    key={s._id}
                    className="hover:bg-stone-50/80 dark:hover:bg-stone-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <RankBadge rank={s.collegeRank} variant="college" />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <RankBadge rank={s.departmentRank} variant="dept" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-stone-900 dark:text-stone-100">
                        {fetchStudentActivity ? <button type="button" className="text-amber-700 dark:text-amber-400 hover:underline text-left" onClick={() => setSelectedStudent(s)} aria-label={`View question activity for ${s.fullName}`}>{s.fullName}</button> : s.fullName}
                      </div>
                      <div className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">
                        {s.email}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-ibm-mono text-xs text-stone-700 dark:text-stone-300">
                      {s.rollNumber || '—'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs">
                      {s.departmentCode ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-ibm-mono font-medium">
                          {s.departmentCode}
                        </span>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs font-ibm-mono text-stone-600 dark:text-stone-400">
                      {s.passingYear || '—'}
                      {s.section ? ` / ${s.section}` : ''}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold font-ibm-mono ${
                          s.solvedCount > 0
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                            : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
                        }`}
                      >
                        <CheckCircle2 size={11} />
                        {s.solvedCount}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div ref={sentinel} className="px-4 py-3 border-t border-stone-300/30 text-xs text-stone-500">
          {loadingMore ? 'Loading more students…' : `Loaded ${students.length} of ${pagination.total} students${students.length >= pagination.total ? ' · All students loaded' : ''}`}
          {error && <button className="btn-secondary btn-sm ml-2" onClick={() => setRetry((value) => value + 1)}>Retry rankings</button>}
        </div>
      </div>
      {selectedStudent && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={() => setSelectedStudent(null)}>
        <div role="dialog" aria-modal="true" aria-label={`${selectedStudent.fullName} question activity`} className="card w-full max-w-4xl max-h-[90vh] overflow-y-auto p-5 space-y-4" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => { if (event.key === 'Escape') setSelectedStudent(null); }}>
          <div className="flex justify-between gap-3"><h3 className="font-bold">{selectedStudent.fullName} — Question activity</h3><button autoFocus type="button" className="btn-secondary btn-sm" onClick={() => setSelectedStudent(null)}>Close activity</button></div>
          <StudentQuestionActivity key={selectedStudent._id} userId={selectedStudent._id} fetchActivity={fetchStudentActivity} />
        </div>
      </div>}
    </div>
  );
}
