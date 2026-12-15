import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

import { useSolveLater } from '../../solve-later/hooks/useSolveLater';
import CompanyMarks from './CompanyMarks';

const ROW_HEIGHT = 92;
const OVERSCAN = 6;

export const QuestionRowSkeleton = ({ count = 8 }) => (
  <div className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="h-[92px] px-4 sm:px-5 flex items-center justify-between gap-4 animate-pulse"
      >
        <div className="w-10 flex justify-center shrink-0">
          <div className="w-4 h-4 rounded-full bg-stone-200 dark:bg-stone-800" />
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-3/5 max-w-md" />
          <div className="flex items-center gap-1.5">
            <div className="h-3.5 w-14 bg-stone-200/80 dark:bg-stone-800/80 rounded" />
            <div className="h-3.5 w-16 bg-stone-200/80 dark:bg-stone-800/80 rounded" />
            <div className="h-3.5 w-12 bg-stone-200/80 dark:bg-stone-800/80 rounded" />
          </div>
        </div>
        <div className="w-20 shrink-0 hidden sm:block">
          <div className="h-5 w-14 bg-stone-200 dark:bg-stone-800 rounded-full" />
        </div>
        <div className="w-24 shrink-0 hidden md:block">
          <div className="h-5 w-16 bg-stone-200 dark:bg-stone-800 rounded" />
        </div>
        <div className="w-28 sm:w-52 flex justify-end shrink-0">
          <div className="h-7 w-16 bg-stone-200 dark:bg-stone-800 rounded-md" />
        </div>
      </div>
    ))}
  </div>
);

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

/**
 * Windowed FlatList for coding questions.
 * Only mounts rows currently visible inside the viewport (+ overscan buffer).
 */
const VirtualizedQuestionList = ({
  items,
  selectedTag,
  onTagClick,
  loadingMore = false,
}) => {
  const containerRef = useRef(null);
  const [range, setRange] = useState({ start: 0, end: 20 });

  const updateVisibleRange = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const listTop = rect.top + window.scrollY;
    const scrollTop = window.scrollY;
    const viewportHeight = window.innerHeight;

    const relativeTop = Math.max(0, scrollTop - listTop);
    const relativeBottom = Math.max(0, scrollTop + viewportHeight - listTop);

    const start = Math.max(0, Math.floor(relativeTop / ROW_HEIGHT) - OVERSCAN);
    const end = Math.min(
      Math.max(0, items.length - 1),
      Math.ceil(relativeBottom / ROW_HEIGHT) + OVERSCAN
    );

    setRange((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, [items.length]);

  useEffect(() => {
    updateVisibleRange();
    let rafId = null;

    const handleScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateVisibleRange();
      });
    };

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [updateVisibleRange]);

  const startIndex = Math.min(range.start, Math.max(0, items.length - 1));
  const endIndex = Math.min(range.end, Math.max(0, items.length - 1));
  const visibleItems = items.length > 0 ? items.slice(startIndex, endIndex + 1) : [];

  const savedQuestions = useSolveLater(visibleItems.map(question => question._id));

  const topSpacerHeight = startIndex * ROW_HEIGHT;
  const bottomSpacerHeight = Math.max(0, (items.length - 1 - endIndex) * ROW_HEIGHT);

  return (
    <div className="card p-0 overflow-hidden shadow-sm border border-[#e0dbce] dark:border-[#292524]">
      {savedQuestions.error && (
        <div role="alert" className="p-3 text-sm flex items-center justify-between gap-2">
          Could not load saved status.
          <button type="button" className="btn-secondary btn-sm" onClick={savedQuestions.refresh}>Retry</button>
        </div>
      )}
      {/* Table Header */}
      <div className="bg-[#f6f4ee] dark:bg-[#141210] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-500 dark:text-stone-400 font-semibold font-ibm-mono px-4 sm:px-5 py-3 flex items-center gap-4">
        <div className="w-10 text-center shrink-0">Status</div>
        <div className="flex-1 min-w-0">Title</div>
        <div className="w-20 shrink-0 hidden sm:block">Difficulty</div>
        <div className="w-44 lg:w-52 shrink-0 hidden md:block">Category</div>
        <div className="w-28 sm:w-52 text-right shrink-0">Actions</div>
      </div>

      {/* Windowed FlatList Body */}
      <div ref={containerRef} className="font-ibm-sans">
        {topSpacerHeight > 0 && <div style={{ height: topSpacerHeight }} aria-hidden="true" />}

        <div className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60">
          {visibleItems.map((q, offset) => {
            const index = startIndex + offset;
            return (
              <div
                key={q._id}
                className="h-[92px] px-4 sm:px-5 flex items-center justify-between gap-4 hover:bg-amber-50/40 dark:hover:bg-[#1c1917]/60 transition-colors group"
              >
                <div className="w-10 text-center shrink-0">
                  {getUserStatusIcon(q.userStatus)}
                </div>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/student/questions/${q._id}`}
                    className="font-semibold text-sm text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors block truncate"
                    title={`${index + 1}. ${q.title}`}
                  >
                    {index + 1}. {q.title}
                  </Link>
                  {q.tags && q.tags.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-1 overflow-hidden">
                      {q.tags.slice(0, 3).map((t) => {
                        const normalized = t.toLowerCase().trim();
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTagClick(normalized);
                            }}
                            className={`text-[10px] font-ibm-mono px-1.5 py-0.5 rounded border transition-colors cursor-pointer shrink-0 ${
                              selectedTag === normalized
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60 font-semibold'
                                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 border-stone-200 dark:border-stone-700/60'
                            }`}
                            title={`Filter by ${t}`}
                          >
                            #{t}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {!q.isFaculty && <div className="mt-1"><CompanyMarks companies={q.companies} maxVisible={2} /></div>}
                </div>

                <div className="w-20 shrink-0 hidden sm:block">
                  {getDifficultyBadge(q.difficulty)}
                </div>

                <div className="w-44 lg:w-52 shrink-0 hidden md:block text-xs font-ibm-mono">
                  {q.isFaculty ? (
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 text-[11px] font-medium">
                        Faculty
                      </span>
                      <span className="text-[11px] font-ibm-sans text-stone-600 dark:text-stone-300 leading-tight break-words">
                        By {q.postedBy?.name || 'Instructor'}
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border border-stone-200 dark:border-stone-700 text-[11px] font-medium">
                      Practice
                    </span>
                  )}
                </div>

                <div className="w-28 sm:w-52 shrink-0 flex flex-col sm:flex-row items-end sm:items-center justify-end gap-1.5">
                  <button
                    type="button"
                    className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs py-1 px-2.5 font-ibm-mono whitespace-nowrap"
                    disabled={!savedQuestions.states[q._id]?.visible || savedQuestions.pending[q._id]}
                    aria-pressed={Boolean(savedQuestions.states[q._id]?.saved)}
                    aria-label={`${savedQuestions.states[q._id]?.saved ? 'Remove from Solve later:' : 'Solve later:'} ${q.title}`}
                    title={savedQuestions.states[q._id]?.saved ? 'Remove from Solve later' : 'Save this question to solve later'}
                    onClick={() => savedQuestions.toggle(q._id)}
                  >
                    <Bookmark size={12} fill={savedQuestions.states[q._id]?.saved ? 'currentColor' : 'none'} />
                    {savedQuestions.pending[q._id] ? 'Saving…' : savedQuestions.states[q._id]?.saved ? 'Saved' : 'Solve later'}
                  </button>
                  <Link
                    to={`/student/questions/${q._id}`}
                    className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs py-1 px-2.5 font-ibm-mono font-medium group-hover:border-amber-600/40 group-hover:text-amber-700 dark:group-hover:text-amber-400"
                  >
                    Solve <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {bottomSpacerHeight > 0 && <div style={{ height: bottomSpacerHeight }} aria-hidden="true" />}

        {/* Scroll-more Skeleton Loader */}
        {loadingMore && (
          <div className="border-t border-[#e0dbce]/60 dark:border-[#292524]/60">
            <QuestionRowSkeleton count={4} />
          </div>
        )}
      </div>
    </div>
  );
};

export default VirtualizedQuestionList;
