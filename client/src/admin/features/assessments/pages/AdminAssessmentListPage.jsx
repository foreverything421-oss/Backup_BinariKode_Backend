import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck,
  Search,
  Calendar,
  Clock,
  Users,
  BarChart2,
  RefreshCw,
  ArrowUpRight,
  GraduationCap,
  Building2,
  Filter,
  Plus,
} from 'lucide-react';
import { adminService } from '@/admin/services/adminService';
import { platformService } from '@/admin/services/platformService';
import { useAuth } from '@/auth/hooks/useAuth';
import { CardGridSkeleton } from '@/shared/components/DashboardSkeletons';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import toast from 'react-hot-toast';

const PAGE_SIZE = 12;

const AdminAssessmentListPage = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [assessments, setAssessments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // all, live, upcoming, completed
  const [selectedDept, setSelectedDept] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const isFetchingRef = useRef(false);

  // Fetch organizations if super admin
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

  // Fetch departments for filter dropdown
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const params = {};
        if (isSuperAdmin && selectedOrg !== 'all') {
          params.collegeId = selectedOrg;
        }
        const res = await adminService.getDepartments(params);
        setDepartments(res.data?.data || []);
      } catch (err) {
        console.error('Failed to load departments', err);
      }
    };
    fetchDepts();
  }, [isSuperAdmin, selectedOrg]);

  const fetchAssessments = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        departmentId: selectedDept !== 'all' ? selectedDept : undefined,
      };
      if (isSuperAdmin && selectedOrg !== 'all') {
        params.collegeId = selectedOrg;
      }
      const res = await adminService.getAssessments(params);
      const incoming = res.data?.data?.assessments || [];
      const nextPagination = res.data?.data?.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

      setAssessments((prev) => {
        if (!append) return incoming;
        const seen = new Set(prev.map((a) => a._id));
        return [...prev, ...incoming.filter((a) => !seen.has(a._id))];
      });
      setPagination(nextPagination);
    } catch {
      toast.error('Failed to load assessments.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [search, selectedDept, selectedOrg, isSuperAdmin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAssessments(1, false);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchAssessments]);

  const hasMore = pagination.page < pagination.totalPages;
  const loadMoreRef = useInfiniteScroll({
    hasMore,
    loading,
    loadingMore,
    onLoadMore: () => fetchAssessments(pagination.page + 1, true),
  });

  // Client-side status tab filter
  const filteredList = useMemo(() => {
    return assessments.filter((item) => {
      if (filterTab === 'all') return true;
      return item.liveStatus === filterTab;
    });
  }, [assessments, filterTab]);

  // Overall metric counters
  const metrics = useMemo(() => {
    const total = pagination.total || assessments.length;
    const liveNow = assessments.filter((a) => a.liveStatus === 'live').length;
    const totalSubmissions = assessments.reduce((sum, a) => sum + (a.completedCount || 0), 0);
    const activeDepts = new Set(
      assessments.map((a) => a.departmentId?._id || a.departmentId).filter(Boolean)
    ).size;
    return { total, liveNow, totalSubmissions, activeDepts };
  }, [assessments, pagination.total]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'live':
        return (
          <span className="badge-running flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            LIVE NOW
          </span>
        );
      case 'upcoming':
        return (
          <span className="badge-medium flex items-center gap-1.5">
            <Clock size={12} />
            UPCOMING
          </span>
        );
      default:
        return (
          <span className="badge-pending">
            COMPLETED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <FileCheck className="text-amber-700 dark:text-amber-400" size={24} />
            {isSuperAdmin ? 'Platform Assessments & Exam Oversight' : 'College Assessments & Exam Oversight'}
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
            {isSuperAdmin
              ? 'Supervise proctored coding assessments, monitor live sessions, and review evaluation results across all college campuses.'
              : 'Supervise proctored coding assessments, monitor live sessions, and review evaluation results across all departments.'}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="text-xs font-ibm-mono text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            {isSuperAdmin ? 'Total Platform Exams' : 'Total College Exams'}
          </div>
          <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1 font-ibm-mono">
            {metrics.total}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 font-ibm-mono">
            Scheduled across campus
          </p>
        </div>

        <div className="card p-4">
          <div className="text-xs font-ibm-mono text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            Exams Live Now
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 font-ibm-mono flex items-center gap-2">
            {metrics.liveNow > 0 && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />}
            {metrics.liveNow}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 font-ibm-mono">
            Currently in progress
          </p>
        </div>

        <div className="card p-4">
          <div className="text-xs font-ibm-mono text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            Total Submissions
          </div>
          <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 mt-1 font-ibm-mono">
            {metrics.totalSubmissions}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 font-ibm-mono">
            Evaluated attempts
          </p>
        </div>

        <div className="card p-4">
          <div className="text-xs font-ibm-mono text-stone-500 dark:text-stone-400 uppercase tracking-wider">
            Participating Depts
          </div>
          <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1 font-ibm-mono">
            {metrics.activeDepts}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 font-ibm-mono">
            With scheduled exams
          </p>
        </div>
      </div>

      {isSuperAdmin && <Link to="/teacher/tests/new" className="btn-primary inline-flex"><Plus size={16} /> Create assessment</Link>}
      {/* Filter & Search Bar */}
      <div className="card p-3.5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 items-stretch sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
            <input
              type="text"
              placeholder="Search by exam title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>

          {/* Organization Filter Dropdown (Super Admin only) */}
          {isSuperAdmin && (
            <div className="relative min-w-[200px]">
              <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-600 dark:text-purple-400 pointer-events-none" />
              <select
                value={selectedOrg}
                onChange={(e) => {
                  setSelectedOrg(e.target.value);
                  setSelectedDept('all');
                }}
                className="input pl-9 pr-8 text-xs font-ibm-mono cursor-pointer w-full border-purple-300 dark:border-purple-800/60 focus:border-purple-500 bg-purple-500/5"
              >
                <option value="all">All Organizations</option>
                {organizations.map((org) => (
                  <option key={org._id} value={org._id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Department Filter Dropdown */}
          <div className="relative min-w-[200px]">
            <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="input pl-9 pr-8 text-xs font-ibm-mono cursor-pointer w-full"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.code ? `[${d.code}] ` : ''}{d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-[#f6f4ee] dark:bg-[#1c1917] p-1 rounded-lg border border-[#e0dbce] dark:border-[#292524] self-start sm:self-auto">
          {[
            { label: 'All', value: 'all' },
            { label: 'Live Now', value: 'live' },
            { label: 'Upcoming', value: 'upcoming' },
            { label: 'Completed', value: 'completed' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilterTab(tab.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-ibm-mono font-medium transition-colors cursor-pointer ${
                filterTab === tab.value
                  ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-2xs font-bold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => fetchAssessments(1, false)}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 ml-1 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Assessments Grid */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filteredList.length === 0 ? (
        <div className="card text-center py-16">
          <FileCheck size={40} className="mx-auto mb-3 text-stone-400 dark:text-stone-600" />
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">No assessments found</h3>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-1 font-ibm-mono">
            {filterTab === 'all'
              ? 'No assessments found matching the selected criteria.'
              : `No assessments currently categorized under "${filterTab}".`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredList.map((test) => (
            <div
              key={test._id}
              className="card flex flex-col justify-between hover:border-[#cac4b5] dark:hover:border-stone-700 hover:shadow-md transition-all p-5 group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  {getStatusBadge(test.liveStatus)}
                  <span className="text-xs font-ibm-mono text-stone-500 dark:text-stone-400 flex items-center gap-1">
                    <Clock size={13} /> {test.durationMinutes} mins
                  </span>
                </div>

                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                  {test.title}
                </h3>
                {test.description && (
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                    {test.description}
                  </p>
                )}

                {/* Conducting Faculty, Department & Organization Badge */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {test.collegeId && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                      <Building2 size={12} className="text-purple-600 dark:text-purple-400" />
                      <span>{test.collegeId.name}</span>
                    </span>
                  )}

                  {test.teacherId && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 dark:bg-[#1f1d1a] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800">
                      <GraduationCap size={13} className="text-amber-600 dark:text-amber-400" />
                      <span>Conducted by: <strong className="font-semibold text-stone-900 dark:text-stone-100">{test.teacherId.fullName || test.teacherId.email}</strong></span>
                    </span>
                  )}

                  {test.departmentId && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-ibm-mono bg-stone-100 dark:bg-stone-800/80 text-stone-600 dark:text-stone-400 border border-stone-200/80 dark:border-stone-700">
                      <Building2 size={11} />
                      {test.departmentId.code || test.departmentId.name}
                    </span>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-[#e0dbce] dark:border-[#292524] space-y-2 text-xs font-ibm-mono">
                  <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-stone-400" /> Start:
                    </span>
                    <span className="text-stone-900 dark:text-stone-200">
                      {new Date(test.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                    <span className="flex items-center gap-1.5">
                      <Users size={13} className="text-stone-400" /> Enrolled:
                    </span>
                    <span className="text-stone-900 dark:text-stone-200 font-semibold">
                      {test.registeredCount} students
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                    <span className="flex items-center gap-1.5">
                      <BarChart2 size={13} className="text-stone-400" /> Submissions:
                    </span>
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">
                      {test.completedCount} completed
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#e0dbce] dark:border-[#292524] mt-4 flex items-center justify-end">
                <Link
                  to={`/admin/assessments/${test._id}/results`}
                  className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs font-semibold"
                >
                  Results & Audit <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {loadingMore && <CardGridSkeleton count={3} />}
      <div ref={loadMoreRef} className="h-1" />
    </div>
  );
};

export default AdminAssessmentListPage;
