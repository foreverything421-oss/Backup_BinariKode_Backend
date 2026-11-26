import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen, Search, CheckCircle2, AlertCircle,
  Terminal, ArrowRight, RefreshCw, ChevronLeft, ChevronRight,
  GraduationCap, Code2, Tag, X
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import toast from 'react-hot-toast';

const POPULAR_TOPICS = [
  { value: 'array', label: 'Array' },
  { value: 'string', label: 'String' },
  { value: 'hash table', label: 'Hash Table' },
  { value: 'dynamic programming', label: 'Dynamic Programming' },
  { value: 'math', label: 'Math' },
  { value: 'two pointers', label: 'Two Pointers' },
  { value: 'sorting', label: 'Sorting' },
  { value: 'stack', label: 'Stack' },
  { value: 'binary search', label: 'Binary Search' },
  { value: 'greedy', label: 'Greedy' },
  { value: 'recursion', label: 'Recursion' },
  { value: 'bit manipulation', label: 'Bit Manipulation' },
  { value: 'prefix sum', label: 'Prefix Sum' },
  { value: 'searching', label: 'Searching' },
  { value: 'matrix', label: 'Matrix' },
  { value: 'counting', label: 'Counting' },
  { value: 'fundamentals', label: 'Fundamentals' },
];

const StudentQuestionListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTag = searchParams.get('tag') || '';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 100, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [source, setSource] = useState('');

  // Sync state if URL searchParams change externally (e.g. back/forward navigation)
  useEffect(() => {
    const urlTag = searchParams.get('tag') || '';
    if (urlTag !== selectedTag) {
      setSelectedTag(urlTag);
    }
  }, [searchParams]);

  const handleTagChange = (newTag) => {
    setSelectedTag(newTag);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newTag) {
        next.set('tag', newTag);
      } else {
        next.delete('tag');
      }
      return next;
    });
  };

  const fetchQuestions = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: pagination.limit,
        search: search || undefined,
        difficulty: difficulty || undefined,
        tag: selectedTag || undefined,
        source: source || undefined,
      };
      const res = await studentService.getQuestions(params);
      setQuestions(res.data.data.questions || []);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error('Failed to load coding questions.');
    } finally {
      setLoading(false);
    }
  }, [difficulty, pagination.limit, search, selectedTag, source]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchQuestions]);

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

  const getUserStatusIcon = (status) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 mx-auto" title="Solved" />;
      case 'attempted':
        return <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 mx-auto" title="Attempted" />;
      default:
        return <span className="text-stone-300 dark:text-stone-600 font-mono text-xs select-none">—</span>;
    }
  };

  const facultyQuestions = useMemo(
    () => questions.filter((q) => q.isFaculty),
    [questions]
  );

  const practiceQuestions = useMemo(
    () => questions.filter((q) => !q.isFaculty),
    [questions]
  );

  const renderQuestionTable = (list, startIndex = 1) => (
    <div className="card p-0 overflow-hidden shadow-sm border border-[#e0dbce] dark:border-[#292524]">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm font-ibm-sans">
          <thead className="bg-[#f6f4ee] dark:bg-[#141210] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-500 dark:text-stone-400 font-semibold font-ibm-mono">
            <tr>
              <th className="w-12 px-4 py-3 text-center">Status</th>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3 w-28">Difficulty</th>
              <th className="px-5 py-3 w-36">Category</th>
              <th className="px-5 py-3 text-right w-24">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
            {list.map((q, idx) => (
              <tr
                key={q._id}
                className="hover:bg-amber-50/40 dark:hover:bg-[#1c1917]/60 transition-colors group"
              >
                <td className="px-4 py-3.5 text-center">
                  {getUserStatusIcon(q.userStatus)}
                </td>
                <td className="px-5 py-3.5">
                  <Link
                    to={`/student/questions/${q._id}`}
                    className="font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors"
                  >
                    {startIndex + idx}. {q.title}
                  </Link>
                  {q.tags && q.tags.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {q.tags.slice(0, 3).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTagChange(t.toLowerCase().trim());
                          }}
                          className={`text-[10px] font-ibm-mono px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                            selectedTag === t.toLowerCase().trim()
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60 font-semibold'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 border-stone-200 dark:border-stone-700/60'
                          }`}
                          title={`Filter by ${t}`}
                        >
                          #{t}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  {getDifficultyBadge(q.difficulty)}
                </td>
                <td className="px-5 py-3.5 text-xs font-ibm-mono">
                  {q.isFaculty ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 text-[11px] font-medium">
                      Faculty
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border border-stone-200 dark:border-stone-700 text-[11px] font-medium">
                      Practice
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Link
                    to={`/student/questions/${q._id}`}
                    className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs py-1 px-2.5 font-ibm-mono font-medium group-hover:border-amber-600/40 group-hover:text-amber-700 dark:group-hover:text-amber-400"
                  >
                    Solve <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Coding Problem Catalog
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
            Browse published challenges. Code and run tests in Java, Python, or C++ with automated sandboxed evaluation.
          </p>
        </div>
      </div>

      {/* Section Filter Pills */}
      <div className="flex items-center gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
        {[
          { label: 'All Problems', value: '', count: questions.length, icon: null },
          { label: 'Faculty Questions', value: 'faculty', count: facultyQuestions.length, icon: GraduationCap },
          { label: 'Practice Problems', value: 'practice', count: practiceQuestions.length, icon: Code2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = source === tab.value;
          return (
            <button
              key={tab.label}
              onClick={() => setSource(tab.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-ibm-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917]'
              }`}
            >
              {Icon && <Icon size={14} />}
              {tab.label}
              {!loading && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-ibm-mono ${
                  isActive ? 'bg-white/20 text-white' : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="card p-3 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
          <input
            type="text"
            placeholder="Search problems by title, keywords, or topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Topic Dropdown Filter */}
          <div className="relative flex items-center">
            <Tag size={13} className="absolute left-2.5 text-stone-400 dark:text-stone-500 pointer-events-none" />
            <select
              value={selectedTag}
              onChange={(e) => handleTagChange(e.target.value)}
              className="pl-7 pr-8 py-1.5 rounded-md text-xs font-ibm-mono bg-[#f6f4ee] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] text-stone-700 dark:text-stone-200 focus:border-amber-600 focus:outline-none cursor-pointer transition-colors"
            >
              <option value="">All Topics</option>
              {POPULAR_TOPICS.map((topic) => (
                <option key={topic.value} value={topic.value}>
                  {topic.label}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter Tabs */}
          <div className="flex items-center gap-1 bg-[#f6f4ee] dark:bg-[#1c1917] p-1 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
            {[
              { label: 'All', value: '' },
              { label: 'Easy', value: 'Easy' },
              { label: 'Medium', value: 'Medium' },
              { label: 'Hard', value: 'Hard' },
            ].map((tab) => (
              <button
                key={tab.label}
                onClick={() => setDifficulty(tab.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-ibm-mono font-medium transition-colors cursor-pointer ${
                  difficulty === tab.value
                    ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-2xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              onClick={() => fetchQuestions(1)}
              className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 ml-1 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips (if any filter is selected) */}
      {(selectedTag || difficulty || search) && (
        <div className="flex items-center gap-2 flex-wrap text-xs font-ibm-mono">
          <span className="text-stone-500 dark:text-stone-400 text-[11px]">Active Filters:</span>
          {selectedTag && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 text-xs">
              Topic: {POPULAR_TOPICS.find((t) => t.value === selectedTag)?.label || selectedTag}
              <button
                type="button"
                onClick={() => handleTagChange('')}
                className="hover:text-amber-950 dark:hover:text-white cursor-pointer ml-0.5"
                title="Clear topic"
              >
                <X size={12} />
              </button>
            </span>
          )}
          {difficulty && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700 text-xs">
              Difficulty: {difficulty}
              <button
                type="button"
                onClick={() => setDifficulty('')}
                className="hover:text-stone-900 dark:hover:text-white cursor-pointer ml-0.5"
                title="Clear difficulty"
              >
                <X size={12} />
              </button>
            </span>
          )}
          {search && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700 text-xs">
              Query: &quot;{search}&quot;
              <button
                type="button"
                onClick={() => setSearch('')}
                className="hover:text-stone-900 dark:hover:text-white cursor-pointer ml-0.5"
                title="Clear search"
              >
                <X size={12} />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              handleTagChange('');
              setDifficulty('');
              setSearch('');
            }}
            className="text-[11px] text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline ml-1 cursor-pointer"
          >
            Reset all
          </button>
        </div>
      )}

      {/* Main Content Area: Grouped or Filtered Sections */}
      {loading ? (
        <div className="py-24 text-center text-stone-500 dark:text-stone-400 card">
          <div className="spinner w-8 h-8 mx-auto mb-2" />
          Loading challenges...
        </div>
      ) : questions.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen size={40} className="mx-auto mb-3 text-stone-400 dark:text-stone-600" />
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">No questions available</h3>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-1 font-ibm-mono">
            There are currently no published questions matching your search filters.
          </p>
        </div>
      ) : source === '' ? (
        /* When "All Problems" is selected: Render BOTH sections on the same page at one place! */
        <div className="space-y-8">
          {/* Section 1: Faculty Questions */}
          {facultyQuestions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    <GraduationCap size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                      Faculty Assigned Questions
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-sans">
                      Course problems curated and assigned by college instructors
                    </p>
                  </div>
                </div>
                <span className="text-xs font-ibm-mono bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-900/40">
                  {facultyQuestions.length} Problems
                </span>
              </div>
              {renderQuestionTable(facultyQuestions, 1)}
            </div>
          )}

          {/* Section 2: Practice Problems */}
          {practiceQuestions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                    <Code2 size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                      Practice Problems
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-sans">
                      Core competitive programming, algorithm, and data structure challenges
                    </p>
                  </div>
                </div>
                <span className="text-xs font-ibm-mono bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-900/40">
                  {practiceQuestions.length} Problems
                </span>
              </div>
              {renderQuestionTable(practiceQuestions, facultyQuestions.length + 1)}
            </div>
          )}
        </div>
      ) : (
        /* When filtered to specific tab (Faculty or Practice) */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200 flex items-center gap-2">
              {source === 'faculty' ? <GraduationCap size={16} /> : <Code2 size={16} />}
              {source === 'faculty' ? 'Faculty Assigned Questions' : 'Practice Problems'}
            </h3>
            <span className="text-xs font-ibm-mono text-stone-500 dark:text-stone-400">
              {questions.length} Problems
            </span>
          </div>
          {renderQuestionTable(questions, 1)}
        </div>
      )}

      {/* Summary Footer - All at one place, no page switching */}
      {!loading && pagination.total > 0 && (
        <div className="flex items-center justify-between card p-3 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
          <div>
            Showing all {questions.length} of {pagination.total} questions at one place
          </div>
          {pagination.totalPages > 1 && (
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
          )}
        </div>
      )}
    </div>
  );
};

export default StudentQuestionListPage;
