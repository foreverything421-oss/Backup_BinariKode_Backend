import { useAuth } from '@/auth/hooks/useAuth';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  Plus, Filter, RefreshCw,
  Search, BookOpen, Terminal,
  User, Globe
} from 'lucide-react';
import { teacherService } from '@/teacher/services/teacherService';
import VirtualizedTeacherQuestionList, { TeacherQuestionRowSkeleton } from '../components/VirtualizedTeacherQuestionList';
import toast from 'react-hot-toast';

const PAGE_SIZE = 30;

const TenantQuestionListPage = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ difficulty: '', status: '', search: '' });
  const [scopeTab, setScopeTab] = useState('me'); // 'me' | 'all'

  const loadMoreRef = useRef(null);
  const isFetchingRef = useRef(false);

  const fetchQuestions = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        difficulty: filters.difficulty || undefined,
        status: filters.status || undefined,
        search: filters.search || undefined,
        scope: scopeTab === 'all' ? 'all' : undefined,
        createdBy: scopeTab === 'me' ? 'me' : undefined,
      };
      const res = await teacherService.getMyQuestions(params);
      const incoming = res.data.data.questions || [];
      const nextPagination = res.data.data.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

      setQuestions((prev) => {
        if (!append) return incoming;
        const seen = new Set(prev.map((q) => q._id));
        const uniqueIncoming = incoming.filter((q) => !seen.has(q._id));
        return [...prev, ...uniqueIncoming];
      });
      setPagination(nextPagination);
    } catch {
      toast.error('Failed to load questions.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters, scopeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions(1, false);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchQuestions]);

  const hasMore = pagination.page < pagination.totalPages;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingRef.current && hasMore) {
          fetchQuestions(pagination.page + 1, true);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, pagination.page, fetchQuestions]);

  const handleToggleStatus = async (question) => {
    const newStatus = question.status === 'published' ? 'draft' : 'published';
    try {
      await teacherService.updateQuestion(question._id, { status: newStatus });
      toast.success(`Question status set to ${newStatus}.`);
      setQuestions((prev) =>
        prev.map((q) => (q._id === question._id ? { ...q, status: newStatus } : q))
      );
    } catch {
      toast.error('Failed to change question status.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete or archive "${title}"?`)) return;
    try {
      const res = await teacherService.deleteQuestion(id);
      if (res.data.data?.archived) {
        toast('Question has submissions and was archived.', { icon: '📦' });
        setQuestions((prev) =>
          prev.map((q) => (q._id === id ? { ...q, status: 'archived' } : q))
        );
      } else {
        toast.success('Question deleted successfully.');
        setQuestions((prev) => prev.filter((q) => q._id !== id));
        setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete question.');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in font-ibm-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Question Management
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
            Author programming challenges, monitor student submissions and pass rates, or browse the complete institution catalog.
          </p>
        </div>
        <div>
          <Link to="/teacher/questions/new" className="btn-primary">
            <Plus size={16} /> Create Question
          </Link>
        </div>
      </div>

      {/* Dual Tabs: My Questions vs All Questions */}
      <div className="flex items-center gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
        <Link to="/teacher/global-questions" className="btn-secondary btn-sm">Global Question Bank · read-only</Link>
        <button
          onClick={() => setScopeTab('me')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold font-ibm-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
            scopeTab === 'me'
              ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917]'
          }`}
        >
          <User size={14} /> My Questions
        </button>
        <button
          onClick={() => setScopeTab('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold font-ibm-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
            scopeTab === 'all'
              ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917]'
          }`}
        >
          <Globe size={14} /> All Questions
        </button>
      </div>

      {/* Filters & Search */}
      <div className="card p-3 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
          <input
            type="text"
            placeholder="Search questions by title or tags..."
            value={filters.search}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
            className="input pl-10"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap font-ibm-mono">
          <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-xs font-medium pl-1">
            <Filter size={14} /> Filter:
          </div>

          <select
            value={filters.difficulty}
            onChange={(e) => setFilters((p) => ({ ...p, difficulty: e.target.value }))}
            className="input py-1.5 px-3 text-xs w-auto cursor-pointer"
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
            className="input py-1.5 px-3 text-xs w-auto cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <button
            onClick={() => fetchQuestions(1, false)}
            className="btn-ghost p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Virtualized Question List + Skeleton Loading */}
      <div className="card p-0 overflow-hidden shadow-sm border border-[#e0dbce] dark:border-[#292524]">
        {loading ? (
          <div>
            <div className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono px-5 py-3.5 flex items-center gap-4">
              <div className="flex-1 min-w-0">Question Title</div>
              <div className="w-20 shrink-0 hidden sm:block">Difficulty</div>
              <div className="w-24 shrink-0 hidden md:block">Status</div>
              <div className="w-28 shrink-0 hidden lg:block">Test Cases</div>
              <div className="w-32 shrink-0 hidden md:block">
                {scopeTab === 'me' ? 'Student Submissions' : 'Submissions'}
              </div>
              <div className="w-24 text-right shrink-0">Actions</div>
            </div>
            <TeacherQuestionRowSkeleton count={10} />
          </div>
        ) : questions.length === 0 ? (
          <div className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
            <BookOpen size={36} className="mx-auto mb-2 opacity-40 text-stone-400" />
            No questions found in this section.
          </div>
        ) : (
          <VirtualizedTeacherQuestionList
            items={questions}
            scopeTab={scopeTab}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            loadingMore={loadingMore}
          />
        )}
      </div>

      {/* Infinite Scroll Sentinel & Status Footer */}
      <div ref={loadMoreRef} className="h-2" />

      {!loading && pagination.total > 0 && (
        <div className="flex items-center justify-between card p-3.5 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
          <div>
            Loaded {questions.length} of {pagination.total} questions
          </div>
          <div className="text-stone-500 dark:text-stone-400">
            {loadingMore
              ? 'Loading more questions...'
              : hasMore
                ? 'Scroll down to load more'
                : 'All questions loaded'}
          </div>
        </div>
      )}
    </div>
  );
};

export default function TeacherQuestionListPage() {
  const { user } = useAuth();
  return user?.role === 'super_admin' ? <Navigate to="/admin/questions" replace /> : <TenantQuestionListPage />;
}
