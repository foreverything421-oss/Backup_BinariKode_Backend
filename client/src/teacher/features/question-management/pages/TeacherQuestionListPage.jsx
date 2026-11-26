import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Edit2, Trash2, Filter, RefreshCw, BarChart2,
  ChevronLeft, ChevronRight, Search, BookOpen, Terminal,
  User, Globe
} from 'lucide-react';
import { teacherService } from '@/teacher/services/teacherService';
import toast from 'react-hot-toast';

const TeacherQuestionListPage = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ difficulty: '', status: '', search: '' });
  const [scopeTab, setScopeTab] = useState('me'); // 'me' | 'all'

  const fetchQuestions = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: pagination.limit,
        difficulty: filters.difficulty || undefined,
        status: filters.status || undefined,
        search: filters.search || undefined,
        scope: scopeTab === 'all' ? 'all' : undefined,
        createdBy: scopeTab === 'me' ? 'me' : undefined,
      };
      const res = await teacherService.getMyQuestions(params);
      setQuestions(res.data.data.questions || []);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error('Failed to load questions.');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit, scopeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchQuestions]);

  const handleToggleStatus = async (question) => {
    const newStatus = question.status === 'published' ? 'draft' : 'published';
    try {
      await teacherService.updateQuestion(question._id, { status: newStatus });
      toast.success(`Question status set to ${newStatus}.`);
      setQuestions((prev) =>
        prev.map((q) => (q._id === question._id ? { ...q, status: newStatus } : q))
      );
    } catch (err) {
      toast.error('Failed to change question status.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete or archive "${title}"?`)) return;
    try {
      const res = await teacherService.deleteQuestion(id);
      if (res.data.data?.archived) {
        toast('Question has submissions and was archived.', { icon: '📦' });
      } else {
        toast.success('Question deleted successfully.');
      }
      fetchQuestions(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete question.');
    }
  };

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Easy':
        return <span className="badge-easy">Easy</span>;
      case 'Medium':
        return <span className="badge-medium">Medium</span>;
      default:
        return <span className="badge-hard">Hard</span>;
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
            onClick={() => fetchQuestions(pagination.page)}
            className="btn-ghost p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden shadow-sm border border-[#e0dbce] dark:border-[#292524]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-ibm-sans">
            <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
              <tr>
                <th className="px-5 py-3.5">Question Title</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Test Cases</th>
                <th className="px-5 py-3.5">
                  {scopeTab === 'me' ? 'Student Submissions' : 'Submissions'}
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500 dark:text-stone-400">
                    <div className="spinner w-8 h-8 mx-auto mb-2" />
                    Loading questions...
                  </td>
                </tr>
              ) : questions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                    <BookOpen size={36} className="mx-auto mb-2 opacity-40 text-stone-400" />
                    No questions found in this section.
                  </td>
                </tr>
              ) : (
                questions.map((q) => (
                  <tr key={q._id} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-stone-900 dark:text-stone-100">{q.title}</div>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        {q.tags?.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] font-ibm-mono bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {getDifficultyBadge(q.difficulty)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleToggleStatus(q)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-ibm-mono font-medium cursor-pointer transition-colors ${
                          q.status === 'published'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/50'
                            : q.status === 'draft'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800/50'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700'
                        }`}
                        title="Click to toggle status"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            q.status === 'published'
                              ? 'bg-emerald-600'
                              : q.status === 'draft'
                              ? 'bg-amber-600'
                              : 'bg-stone-400'
                          }`}
                        />
                        <span className="capitalize">{q.status}</span>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">
                      {q.testCases?.length || 0} tests{' '}
                      <span className="text-stone-400 dark:text-stone-500">
                        ({q.testCases?.filter((t) => t.isHidden).length || 0} hidden)
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {scopeTab === 'me' ? (
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-ibm-mono text-stone-900 dark:text-stone-100 font-bold text-xs">
                              {q.submissionCount || 0} attempts
                            </span>
                            <span className="text-[11px] font-ibm-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 font-medium">
                              {q.solvedCount || 0} solved
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-400 dark:text-stone-500 font-ibm-sans mt-0.5">
                            {q.submissionCount > 0
                              ? `${Math.round(((q.solvedCount || 0) / q.submissionCount) * 100)}% pass rate`
                              : 'No student submissions yet'}
                          </div>
                        </div>
                      ) : (
                        <span className="font-ibm-mono text-stone-700 dark:text-stone-300 text-xs">
                          {q.submissionCount || 0} submissions
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/teacher/questions/${q._id}/dashboard`}
                          className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-amber-800 dark:hover:text-amber-400 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] rounded-md transition-colors"
                          title="Submissions Dashboard & Code Review"
                        >
                          <BarChart2 size={16} />
                        </Link>
                        <Link
                          to={`/teacher/questions/${q._id}/edit`}
                          className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] rounded-md transition-colors"
                          title="Edit Question"
                        >
                          <Edit2 size={16} />
                        </Link>
                        <button
                          onClick={() => handleDelete(q._id, q.title)}
                          className="p-1.5 text-stone-400 dark:text-stone-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-colors cursor-pointer"
                          title="Delete / Archive Question"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {!loading && pagination.total > 0 && (
          <div className="flex items-center justify-between p-3.5 border-t border-[#e0dbce] dark:border-[#292524] text-xs text-stone-600 dark:text-stone-300 font-ibm-mono bg-[#f6f4ee]/50 dark:bg-[#141210]">
            <div>
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} questions
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchQuestions(pagination.page - 1)}
                className="btn-secondary btn-sm disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <span className="px-2 font-medium text-stone-800 dark:text-stone-200">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchQuestions(pagination.page + 1)}
                className="btn-secondary btn-sm disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherQuestionListPage;
