import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen, Search, Terminal, RefreshCw,
  GraduationCap, Compass, Layers, Tag, X
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import VirtualizedQuestionList, { QuestionRowSkeleton } from '../components/VirtualizedQuestionList';
import CompanyMarks from '../components/CompanyMarks';
import { learningService } from '@/student/services/learningService';
import { useAuth } from '@/auth/hooks/useAuth';
import LearningPathPanel from '@/student/features/learning/components/LearningPathPanel';
import toast from 'react-hot-toast';

const PAGE_SIZE = 30;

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

const ProblemList = ({ tab }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTag = searchParams.get('tag') || '';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [companies, setCompanies] = useState([]);
  const [companySearch, setCompanySearch] = useState('');
  const companiesParam = searchParams.get('companies') || '';
  const [selectedCompanies, setSelectedCompanies] = useState(() => (tab === 'all' ? companiesParam.split(',').filter(Boolean) : []));
  const [prevCompaniesSync, setPrevCompaniesSync] = useState(`${tab}:${companiesParam}`);
  const source = tab === 'faculty' ? 'faculty' : '';   // Faculty Questions: institution-scoped; All Problems: everything accessible

  const companiesSyncKey = `${tab}:${companiesParam}`;
  if (companiesSyncKey !== prevCompaniesSync) {
    setPrevCompaniesSync(companiesSyncKey);
    if (tab === 'all') {
      setSelectedCompanies(companiesParam.split(',').filter(Boolean));
    }
  }

  useEffect(() => {
    if (tab !== 'all') return;
    let active = true;
    studentService.getCompanies().then(res => { if (active) setCompanies(res.data?.data?.companies || []); }).catch(() => {});
    return () => { active = false; };
  }, [tab]);

  const loadMoreRef = useRef(null);
  const isFetchingRef = useRef(false);

  // Sync state if URL searchParams change externally (e.g. back/forward navigation)
  const urlTag = searchParams.get('tag') || '';
  const [prevUrlTag, setPrevUrlTag] = useState(urlTag);
  if (urlTag !== prevUrlTag) {
    setPrevUrlTag(urlTag);
    if (urlTag !== selectedTag) {
      setSelectedTag(urlTag);
    }
  }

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
  const toggleCompany = (slug) => {
    const next = selectedCompanies.includes(slug) ? selectedCompanies.filter(s => s !== slug) : [...selectedCompanies, slug];
    if (next.length > 8) return;
    setSelectedCompanies(next);
    setSearchParams(prev => {
      const params = new URLSearchParams(prev);
      if (next.length) params.set('companies', next.join(',')); else params.delete('companies');
      return params;
    });
  };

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
        search: search || undefined,
        difficulty: difficulty || undefined,
        tag: selectedTag || undefined,
        companies: tab === 'all' && selectedCompanies.length ? selectedCompanies.join(',') : undefined,
        source: source || undefined,
      };
      const res = await studentService.getQuestions(params);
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
      toast.error('Failed to load coding questions.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [difficulty, search, selectedTag, selectedCompanies, source, tab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions(1, false);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchQuestions]);

  const hasMore = pagination.page < pagination.totalPages;

  // Infinite scroll IntersectionObserver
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

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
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
          {tab === 'all' && <details className="relative group">
            <summary className="list-none cursor-pointer rounded-md border border-[#e0dbce] dark:border-[#292524] px-3 py-1.5 text-xs text-stone-700 dark:text-stone-200">
              Companies {selectedCompanies.length ? `(${selectedCompanies.length})` : ''}
            </summary>
            <div className="absolute z-30 mt-1 w-64 max-h-72 overflow-auto rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#1c1917] p-2 shadow-lg">
              <input aria-label="Search companies" value={companySearch} onChange={e => setCompanySearch(e.target.value)}
                placeholder="Search companies" className="input w-full mb-2 text-xs" />
              {companies.filter(c => c.name.toLowerCase().includes(companySearch.toLowerCase())).map(c =>
                <label key={c.slug} className="flex items-center gap-2 px-1 py-1 cursor-pointer text-xs">
                  <input type="checkbox" checked={selectedCompanies.includes(c.slug)} onChange={() => toggleCompany(c.slug)} />
                  <CompanyMarks companies={[c]} maxVisible={1} />
                </label>)}
              {!companies.length && <span className="text-xs text-stone-500">No verified company tags yet.</span>}
            </div>
          </details>}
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
              onClick={() => fetchQuestions(1, false)}
              className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 ml-1 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips (if any filter is selected) */}
      {(selectedTag || difficulty || search || selectedCompanies.length > 0) && (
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
          {selectedCompanies.map(slug => <button key={slug} type="button" onClick={() => toggleCompany(slug)}
            className="px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs">
            {companies.find(c => c.slug === slug)?.name || slug} ×
          </button>)}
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
              setSelectedCompanies([]);
              setSearchParams(prev => { const next = new URLSearchParams(prev); next.delete('companies'); return next; });
            }}
            className="text-[11px] text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline ml-1 cursor-pointer"
          >
            Reset all
          </button>
        </div>
      )}

      {/* Main Content Area: Virtualized FlatList + Skeleton Loading */}
      {loading ? (
        <div className="card p-0 overflow-hidden shadow-sm border border-[#e0dbce] dark:border-[#292524]">
          <div className="bg-[#f6f4ee] dark:bg-[#141210] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-500 dark:text-stone-400 font-semibold font-ibm-mono px-4 sm:px-5 py-3 flex items-center gap-4">
            <div className="w-10 text-center shrink-0">Status</div>
            <div className="flex-1 min-w-0">Title</div>
            <div className="w-20 shrink-0 hidden sm:block">Difficulty</div>
            <div className="w-24 shrink-0 hidden md:block">Category</div>
            <div className="w-28 sm:w-52 text-right shrink-0">Actions</div>
          </div>
          <QuestionRowSkeleton count={10} />
        </div>
      ) : questions.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen size={40} className="mx-auto mb-3 text-stone-400 dark:text-stone-600" />
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">No questions available</h3>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-1 font-ibm-mono">
            There are currently no published questions matching your search filters.
          </p>
        </div>
      ) : (
        <VirtualizedQuestionList
          items={questions}
          selectedTag={selectedTag}
          onTagClick={handleTagChange}
          loadingMore={loadingMore}
        />
      )}

      {/* Infinite Scroll Sentinel & Status Footer */}
      <div ref={loadMoreRef} className="h-2" />

      {!loading && pagination.total > 0 && (
        <div className="flex items-center justify-between card p-3 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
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

const TABS = [
  { id: 'learning', label: 'Learning Path', icon: Compass },
  { id: 'faculty', label: 'Faculty Questions', icon: GraduationCap },
  { id: 'all', label: 'All Problems', icon: Layers },
];

const LAST_KEY = 'practiceLastView:v1:';
const readLast = (uid) => { try { return JSON.parse(localStorage.getItem(LAST_KEY + uid) || 'null'); } catch { return null; } };

const StudentQuestionListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const uid = user?._id || user?.id || '';
  const requested = searchParams.get('tab');
  // Learning Path is only offered when the server reports it enabled for this student.
  // The last known answer is cached per student, so the right tabs/page render immediately (no All Problems -> Learning Path flip).
  const cacheKey = `learningRollout:v1:${uid}`;
  const cached = (() => { try { return localStorage.getItem(cacheKey); } catch { return null; } })();
  const [learningEnabled, setLearningEnabled] = useState(cached === '1');
  const [stateLoaded, setStateLoaded] = useState(cached !== null);
  useEffect(() => {
    let alive = true;
    learningService.getState()
      .then((res) => { const on = Boolean(res.data?.data?.rolloutEnabled); if (alive) setLearningEnabled(on); try { localStorage.setItem(cacheKey, on ? '1' : '0'); } catch { /* storage unavailable */ } })
      .catch(() => { if (alive) setLearningEnabled(false); })
      .finally(() => { if (alive) setStateLoaded(true); });
    return () => { alive = false; };
  }, [cacheKey]);
  const visibleTabs = learningEnabled ? TABS : TABS.filter((t) => t.id !== 'learning');
  const isValid = (id) => visibleTabs.some((t) => t.id === id);

  // Landing without an explicit tab: resume where the student left (tab + filters); first visit opens Learning Path when live, else All Problems.
  useEffect(() => {
    if (!stateLoaded || requested) return;
    const last = readLast(uid);
    const target = last && isValid(last.tab) ? last : { tab: learningEnabled ? 'learning' : 'all', query: '' };
    const next = new URLSearchParams(target.query || ''); next.set('tab', target.tab);
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateLoaded, requested, learningEnabled, uid]);

  const tab = !stateLoaded && requested === 'learning' ? 'learning' : isValid(requested) ? requested : 'all';
  // Remember the current view (tab and its filters) for next time.
  useEffect(() => {
    if (!stateLoaded || !requested || !uid) return;
    const q = new URLSearchParams(searchParams); q.delete('tab');
    try { localStorage.setItem(LAST_KEY + uid, JSON.stringify({ tab, query: q.toString() })); } catch { /* storage unavailable */ }
  }, [stateLoaded, requested, tab, searchParams, uid]);

  const selectTab = (id) => setSearchParams((prev) => {
    const next = new URLSearchParams();
    next.set('tab', id);
    if (id !== 'learning' && prev.get('tag')) next.set('tag', prev.get('tag'));
    return next;
  });

  return (
    <div className="space-y-5 animate-fade-in font-ibm-sans">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
          <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
          Practice
        </h2>
        <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
          Solve faculty-assigned questions or browse every problem.
        </p>
      </div>

      <div className="flex items-center gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2 overflow-x-auto" role="tablist" aria-label="Practice sections">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => selectTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-ibm-sans transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              tab === id ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-xs' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917]'}`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {!stateLoaded && (!requested || requested === 'learning') ? <div className="p-6 text-sm text-stone-500">Loading…</div> : tab === 'learning' ? <LearningPathPanel /> : <ProblemList key={tab} tab={tab} />}
    </div>
  );
};

export default StudentQuestionListPage;
