import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck, Plus, Search, Calendar, Clock, Users,
  BarChart2, RefreshCw, Edit, Trash2, ArrowUpRight,
  GraduationCap, UserCheck, Building2, Play
} from 'lucide-react';
import teacherService from '@/teacher/services/teacherService';
import { useAuth } from '@/auth/hooks/useAuth';
import { CardGridSkeleton } from '@/shared/components/DashboardSkeletons';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import toast from 'react-hot-toast';

const PAGE_SIZE = 12;

const TeacherAssessmentListPage = () => {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // all, live, upcoming, completed
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const isFetchingRef = useRef(false);

  const fetchAssessments = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const res = await teacherService.getMyAssessments({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
      });
      const incoming = res.data.data.assessments || [];
      const nextPagination = res.data.data.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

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
  }, [search]);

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

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to archive test "${title}"?`)) return;
    try {
      await teacherService.deleteAssessment(id);
      toast.success('Assessment archived.');
      setAssessments((prev) => prev.filter((a) => a._id !== id));
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
    } catch {
      toast.error('Failed to archive assessment.');
    }
  };

  const handleStartNow = async (id, title) => {
    try {
      await teacherService.startAssessmentNow(id);
      toast.success(`"${title}" started now!`);
      fetchAssessments(1, false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start assessment.');
    }
  };

  const filteredList = assessments.filter((item) => {
    if (filterTab === 'all') return true;
    return item.liveStatus === filterTab;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'draft':
        return <span className="badge-pending">DRAFT</span>;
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
            {user?.role === 'hod' ? 'Department Assessments & Exams' : 'Assessments & Scheduled Exams'}
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
            {user?.role === 'hod'
              ? 'Oversee all assessments conducted by teachers in your department, schedule exams, and review live proctored submissions.'
              : 'Create assessments with MCQ and programming sections, set timing windows, and review evaluations.'}
          </p>
        </div>
        <div>
          <Link to="/teacher/tests/new" className="btn-primary">
            <Plus size={16} /> Create Assessment
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
          <input
            type="text"
            placeholder="Search assessments by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-[#f6f4ee] dark:bg-[#1c1917] p-1 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
          {[
            { label: 'All', value: 'all' },
            { label: 'Drafts', value: 'draft' },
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
              ? 'Click "Create Assessment" above to schedule your first proctored exam.'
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

                {/* Conducting Teacher & Department Badge */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {test.teacherId?._id === user?._id ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 font-ibm-mono">
                      <UserCheck size={12} /> Conducted by You {user?.role === 'hod' ? '(HOD)' : ''}
                    </span>
                  ) : test.teacherId ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 dark:bg-[#1f1d1a] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800">
                      <GraduationCap size={13} className="text-amber-600 dark:text-amber-400" />
                      <span>Conducted by: <strong className="font-semibold text-stone-900 dark:text-stone-100">{test.teacherId.fullName || test.teacherId.email}</strong></span>
                    </span>
                  ) : null}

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

              <div className="pt-4 border-t border-[#e0dbce] dark:border-[#292524] mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {(user?.role === 'hod' || test.teacherId?._id === user?._id) && (
                    <>
                      <Link
                        to={`/teacher/tests/${test._id}/edit`}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917] transition-colors"
                        title="Edit settings"
                      >
                        <Edit size={15} />
                      </Link>
                      <button
                        onClick={() => handleDelete(test._id, test.title)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Archive test"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {(user?.role === 'hod' || test.teacherId?._id === user?._id) &&
                    (test.liveStatus === 'upcoming' || test.liveStatus === 'draft' || (test.startMode === 'manual' && !test.manualStartedAt)) && (
                      <button
                        type="button"
                        onClick={() => handleStartNow(test._id, test.title)}
                        className="btn-primary btn-sm inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                        title="Start assessment immediately"
                      >
                        <Play size={12} /> Start Now
                      </button>
                    )}
                  <Link
                    to={`/teacher/tests/${test._id}/results`}
                    className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs font-semibold"
                  >
                    Results & Audit <ArrowUpRight size={13} />
                  </Link>
                </div>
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

export default TeacherAssessmentListPage;
