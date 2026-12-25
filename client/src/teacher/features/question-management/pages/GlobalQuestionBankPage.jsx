import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search, X, Lock, Code2, CheckSquare, Loader2 } from 'lucide-react';
import { teacherService } from '@/teacher/services/teacherService';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import toast from 'react-hot-toast';

export default function GlobalQuestionBankPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [kind, setKind] = useState('');
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeLang, setActiveLang] = useState('java');

  useEffect(() => {
    let active = true;
    const isFirstPage = page === 1;
    const timer = setTimeout(() => {
      if (isFirstPage) setLoading(true);
      else setLoadingMore(true);

      teacherService.getGlobalQuestionBank({
        page,
        limit: 25,
        search: search.trim() || undefined,
        difficulty: difficulty || undefined,
        kind: kind || undefined,
      }).then((response) => {
        if (!active) return;
        const payload = response.data?.data || {};
        const incoming = payload.questions || [];
        setError(false);
        setQuestions((prev) => {
          if (isFirstPage) return incoming;
          const seen = new Set(prev.map((q) => q.masterQuestionId));
          return [...prev, ...incoming.filter((q) => !seen.has(q.masterQuestionId))];
        });
        setPagination(payload.pagination || { page, totalPages: 1, total: incoming.length });
      }).catch(() => {
        if (active) setError(true);
      }).finally(() => {
        if (active) {
          setLoading(false);
          setLoadingMore(false);
        }
      });
    }, isFirstPage ? 200 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, search, difficulty, kind]);

  const hasMore = page < (pagination.totalPages || 1);
  const handleLoadMore = useCallback(() => {
    setPage((p) => p + 1);
  }, []);
  const loadMoreRef = useInfiniteScroll({
    hasMore,
    loading,
    loadingMore,
    onLoadMore: handleLoadMore,
  });

  const openQuestionPreview = async (question) => {
    setSelectedQuestion(question);
    setDetailLoading(true);
    try {
      const res = await teacherService.getGlobalQuestionDetail(question.masterQuestionId);
      setSelectedQuestion(res.data?.data || question);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load question details.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-4 font-ibm-sans">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Global Question Bank</h2>
          <p className="text-sm text-stone-500 mt-0.5">
            Shared questions are read-only. Click any question to inspect its full statement, or select it when creating an assessment.
          </p>
        </div>
        <Link className="btn-secondary btn-sm" to="/teacher/questions">Institution Questions</Link>
      </div>

      {/* Search & Filters */}
      <div className="card p-3 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search global questions by title or tag..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input pl-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 font-ibm-mono">
          <select
            value={kind}
            onChange={(e) => { setKind(e.target.value); setPage(1); }}
            className="input !py-1.5 text-xs w-auto"
          >
            <option value="">All Types</option>
            <option value="programming">Coding</option>
            <option value="mcq">MCQ</option>
          </select>
          <select
            value={difficulty}
            onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
            className="input !py-1.5 text-xs w-auto"
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">Could not load global questions.</p>}
      {loading && questions.length === 0 && !error && (
        <p className="text-sm text-stone-500 font-ibm-mono flex items-center gap-2">
          <Loader2 size={14} className="animate-spin" /> Loading questions…
        </p>
      )}
      {!loading && !error && questions.length === 0 && (
        <p className="text-sm text-stone-500 font-ibm-mono">No global questions match your filters.</p>
      )}

      <div className="space-y-2.5">
        {questions.map((question) => (
          <div
            key={question.masterQuestionId}
            onClick={() => openQuestionPreview(question)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openQuestionPreview(question); } }}
            className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:border-amber-500/60 transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-stone-900 dark:text-stone-100">{question.title}</span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-ibm-mono font-semibold ${
                  question.difficulty === 'Easy'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : question.difficulty === 'Medium'
                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                    : 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                }`}>
                  {question.difficulty}
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-ibm-mono bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 inline-flex items-center gap-1">
                  {question.kind === 'mcq' ? <><CheckSquare size={11} /> MCQ</> : <><Code2 size={11} /> Coding</>}
                </span>
                <span className="text-xs font-ibm-mono text-stone-400">v{question.version}</span>
              </div>
              {Array.isArray(question.tags) && question.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {question.tags.slice(0, 5).map((tag) => (
                    <span key={tag} className="text-[11px] font-ibm-mono px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800/80 text-stone-500">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-ibm-mono text-stone-400 inline-flex items-center gap-1">
                <Lock size={12} /> Read-only
              </span>
              {question.kind !== 'mcq' && (
                <Link
                  to={`/student/workspace/${question.masterQuestionId}`}
                  onClick={(e) => e.stopPropagation()}
                  className="btn-primary btn-sm text-xs inline-flex items-center gap-1.5"
                >
                  <Code2 size={13} /> Solve
                </Link>
              )}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); openQuestionPreview(question); }}
                className="btn-secondary btn-sm text-xs inline-flex items-center gap-1.5"
              >
                <Eye size={13} /> View
              </button>
            </div>
          </div>
        ))}
      </div>

      <div ref={loadMoreRef} className="h-2" />

      {!loading && pagination.total > 0 && (
        <div className="flex items-center justify-between card p-3.5 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
          <div>
            Loaded {questions.length} of {pagination.total} questions
          </div>
          <div className="text-stone-500 dark:text-stone-400 flex items-center gap-2">
            {loadingMore ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Loading more questions...</span>
              </>
            ) : hasMore ? (
              'Scroll down to load more'
            ) : (
              'All questions loaded'
            )}
          </div>
        </div>
      )}

      {/* Read-only Question Preview Modal */}
      {selectedQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="card max-w-3xl w-full max-h-[88vh] flex flex-col bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[#e0dbce] dark:border-[#292524] flex items-start justify-between gap-3 bg-[#f6f4ee] dark:bg-[#1c1917]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                    {selectedQuestion.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[11px] font-ibm-mono font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    {selectedQuestion.difficulty}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-ibm-mono bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                    v{selectedQuestion.version} · Read-only
                  </span>
                </div>
                {Array.isArray(selectedQuestion.tags) && selectedQuestion.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedQuestion.tags.map((tag) => (
                      <span key={tag} className="text-[11px] font-ibm-mono text-stone-500">#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuestion(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
              {detailLoading ? (
                <div className="py-12 text-center text-stone-500 font-ibm-mono text-xs flex items-center justify-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Loading question statement...
                </div>
              ) : selectedQuestion.kind === 'mcq' && selectedQuestion.mcq ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono mb-1.5">Prompt</h4>
                    <p className="whitespace-pre-wrap text-stone-800 dark:text-stone-200 leading-relaxed">
                      {selectedQuestion.mcq.prompt || selectedQuestion.description}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono mb-2">
                      Options ({selectedQuestion.mcq.multipleCorrect ? 'Multiple Correct' : 'Single Correct'})
                    </h4>
                    <div className="space-y-2">
                      {(selectedQuestion.mcq.options || []).map((opt) => {
                        const isCorrect = (selectedQuestion.mcq.correctOptionIds || []).includes(opt.id);
                        return (
                          <div
                            key={opt.id}
                            className={`p-3 rounded-lg border text-xs font-ibm-sans flex items-center justify-between ${
                              isCorrect
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold'
                                : 'border-[#e0dbce] dark:border-[#292524] text-stone-700 dark:text-stone-300'
                            }`}
                          >
                            <span>{opt.text}</span>
                            {isCorrect && <span className="font-ibm-mono text-[10px] uppercase">Correct</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {selectedQuestion.mcq.explanation && (
                    <div className="p-3 rounded-lg bg-stone-100 dark:bg-stone-900 border border-[#e0dbce] dark:border-[#292524] text-xs">
                      <span className="font-bold block mb-1">Explanation</span>
                      <p className="text-stone-600 dark:text-stone-300 whitespace-pre-wrap">{selectedQuestion.mcq.explanation}</p>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono mb-1.5">Problem Statement</h4>
                    <p className="whitespace-pre-wrap text-stone-800 dark:text-stone-200 leading-relaxed">
                      {selectedQuestion.description || 'No description provided.'}
                    </p>
                  </div>

                  {(selectedQuestion.inputFormat || selectedQuestion.outputFormat) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedQuestion.inputFormat && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono mb-1">Input Format</h4>
                          <p className="whitespace-pre-wrap text-xs font-ibm-mono text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-900/60 p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
                            {selectedQuestion.inputFormat}
                          </p>
                        </div>
                      )}
                      {selectedQuestion.outputFormat && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono mb-1">Output Format</h4>
                          <p className="whitespace-pre-wrap text-xs font-ibm-mono text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-900/60 p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
                            {selectedQuestion.outputFormat}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {Array.isArray(selectedQuestion.constraints) && selectedQuestion.constraints.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono mb-1.5">Constraints</h4>
                      <ul className="list-disc list-inside space-y-1 text-xs font-ibm-mono text-stone-700 dark:text-stone-300">
                        {selectedQuestion.constraints.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(selectedQuestion.examples) && selectedQuestion.examples.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono">Sample Examples</h4>
                      {selectedQuestion.examples.map((ex, idx) => (
                        <div key={idx} className="p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-stone-50 dark:bg-stone-900/50 space-y-2 text-xs font-ibm-mono">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <span className="text-[10px] uppercase text-stone-500 block mb-1">Input</span>
                              <pre className="whitespace-pre-wrap text-stone-800 dark:text-stone-200">{ex.input}</pre>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase text-stone-500 block mb-1">Output</span>
                              <pre className="whitespace-pre-wrap text-stone-800 dark:text-stone-200">{ex.output}</pre>
                            </div>
                          </div>
                          {ex.explanation && (
                            <p className="text-stone-500 pt-1 border-t border-[#e0dbce]/60 dark:border-[#292524]/60">
                              {ex.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedQuestion.starterCode && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 font-ibm-mono">Starter Code</h4>
                        <div className="flex gap-1.5 font-ibm-mono">
                          {['java', 'python', 'cpp', 'c'].filter((l) => selectedQuestion.starterCode[l]).map((lang) => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setActiveLang(lang)}
                              className={`px-2 py-0.5 rounded text-[11px] uppercase ${
                                activeLang === lang
                                  ? 'bg-amber-700 text-white'
                                  : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>
                      <pre className="p-3 rounded-lg bg-stone-950 text-stone-200 text-xs font-ibm-mono overflow-x-auto">
                        {selectedQuestion.starterCode[activeLang] || selectedQuestion.starterCode.java || selectedQuestion.starterCode.python || ''}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-3.5 border-t border-[#e0dbce] dark:border-[#292524] flex justify-end bg-[#f6f4ee] dark:bg-[#1c1917]">
              <button type="button" onClick={() => setSelectedQuestion(null)} className="btn-secondary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
