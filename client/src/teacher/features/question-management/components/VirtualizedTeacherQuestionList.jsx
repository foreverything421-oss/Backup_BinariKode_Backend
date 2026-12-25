import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, Code2, Edit2, Trash2 } from 'lucide-react';

const ROW_HEIGHT = 80;
const OVERSCAN = 6;

export const TeacherQuestionRowSkeleton = ({ count = 8 }) => (
  <div className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="h-[80px] px-5 flex items-center justify-between gap-4 animate-pulse"
      >
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-3/5 max-w-md" />
          <div className="flex items-center gap-1.5">
            <div className="h-3.5 w-14 bg-stone-200/80 dark:bg-stone-800/80 rounded" />
            <div className="h-3.5 w-16 bg-stone-200/80 dark:bg-stone-800/80 rounded" />
          </div>
        </div>
        <div className="w-20 shrink-0 hidden sm:block">
          <div className="h-5 w-14 bg-stone-200 dark:bg-stone-800 rounded-full" />
        </div>
        <div className="w-24 shrink-0 hidden md:block">
          <div className="h-6 w-20 bg-stone-200 dark:bg-stone-800 rounded-md" />
        </div>
        <div className="w-28 shrink-0 hidden lg:block space-y-1">
          <div className="h-3.5 w-20 bg-stone-200 dark:bg-stone-800 rounded" />
          <div className="h-3 w-16 bg-stone-200/80 dark:bg-stone-800/80 rounded" />
        </div>
        <div className="w-32 shrink-0 hidden md:block space-y-1">
          <div className="h-3.5 w-24 bg-stone-200 dark:bg-stone-800 rounded" />
        </div>
        <div className="w-24 flex justify-end gap-1.5 shrink-0">
          <div className="w-7 h-7 bg-stone-200 dark:bg-stone-800 rounded-md" />
          <div className="w-7 h-7 bg-stone-200 dark:bg-stone-800 rounded-md" />
          <div className="w-7 h-7 bg-stone-200 dark:bg-stone-800 rounded-md" />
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

/**
 * Windowed FlatList for Teacher/HOD Question Management.
 * Renders only rows visible inside the viewport (+ overscan buffer).
 */
const VirtualizedTeacherQuestionList = ({
  items,
  scopeTab,
  onToggleStatus,
  onDelete,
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

  const topSpacerHeight = startIndex * ROW_HEIGHT;
  const bottomSpacerHeight = Math.max(0, (items.length - 1 - endIndex) * ROW_HEIGHT);

  return (
    <div className="font-ibm-sans">
      {/* Header */}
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

      {/* Windowed Rows */}
      <div ref={containerRef}>
        {topSpacerHeight > 0 && <div style={{ height: topSpacerHeight }} aria-hidden="true" />}

        <div className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60">
          {visibleItems.map((q) => (
            <div
              key={q._id}
              className="h-[80px] px-5 flex items-center justify-between gap-4 hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-stone-900 dark:text-stone-100 truncate" title={q.title}>
                    {q.title}
                  </span>
                  {scopeTab === 'all' && (
                    q.isFaculty ? (
                      <span className="text-[10px] font-ibm-mono px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 shrink-0">
                        By {q.postedBy?.name || q.createdBy?.fullName || 'Faculty'}
                      </span>
                    ) : (
                      <span className="text-[10px] font-ibm-mono px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 border border-stone-200 dark:border-stone-700 shrink-0">
                        Platform
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-1 overflow-hidden">
                  {q.tags?.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-ibm-mono bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded shrink-0"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="w-20 shrink-0 hidden sm:block">
                {getDifficultyBadge(q.difficulty)}
              </div>

              <div className="w-24 shrink-0 hidden md:block">
                <button
                  onClick={() => onToggleStatus(q)}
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
              </div>

              <div className="w-28 shrink-0 hidden lg:block text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">
                {q.testCases?.length || 0} tests{' '}
                <span className="text-stone-400 dark:text-stone-500">
                  ({q.testCases?.filter((t) => t.isHidden).length || 0} hidden)
                </span>
              </div>

              <div className="w-32 shrink-0 hidden md:block">
                {scopeTab === 'me' ? (
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-ibm-mono text-stone-900 dark:text-stone-100 font-bold text-xs">
                        {q.submissionCount || 0}
                      </span>
                      <span className="text-[10px] font-ibm-mono px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 font-medium">
                        {q.solvedCount || 0} solved
                      </span>
                    </div>
                    <div className="text-[10px] text-stone-400 dark:text-stone-500 font-ibm-sans mt-0.5 truncate">
                      {q.submissionCount > 0
                        ? `${Math.round(((q.solvedCount || 0) / q.submissionCount) * 100)}% pass rate`
                        : 'No submissions'}
                    </div>
                  </div>
                ) : (
                  <span className="font-ibm-mono text-stone-700 dark:text-stone-300 text-xs">
                    {q.submissionCount || 0} submissions
                  </span>
                )}
              </div>

              <div className="w-28 text-right shrink-0">
                <div className="flex items-center justify-end gap-1.5">
                  {q.kind !== 'mcq' && (
                    <Link
                      to={`/student/workspace/${q._id}`}
                      className="p-1.5 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-md transition-colors"
                      title="Solve in IDE Workspace"
                    >
                      <Code2 size={16} />
                    </Link>
                  )}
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
                    onClick={() => onDelete(q._id, q.title)}
                    className="p-1.5 text-stone-400 dark:text-stone-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-colors cursor-pointer"
                    title="Delete / Archive Question"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {bottomSpacerHeight > 0 && <div style={{ height: bottomSpacerHeight }} aria-hidden="true" />}

        {loadingMore && (
          <div className="border-t border-[#e0dbce]/60 dark:border-[#292524]/60">
            <TeacherQuestionRowSkeleton count={4} />
          </div>
        )}
      </div>
    </div>
  );
};

export default VirtualizedTeacherQuestionList;
