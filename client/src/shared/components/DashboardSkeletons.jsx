/**
 * Shared animated skeleton loaders for role dashboards.
 */

export const StatValueSkeleton = ({ width = 'w-16' }) => (
  <div className={`h-8 ${width} rounded-md bg-stone-200 dark:bg-stone-800 animate-pulse my-1`} />
);

export const TableRowsSkeleton = ({ rows = 4, cols = 4 }) => (
  <div className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 animate-pulse">
    {Array.from({ length: rows }).map((_, rIdx) => (
      <div key={rIdx} className="py-3 px-3 flex items-center justify-between gap-4">
        {Array.from({ length: cols }).map((__, cIdx) => (
          <div
            key={cIdx}
            className={`h-3.5 rounded bg-stone-200 dark:bg-stone-800 ${
              cIdx === 0 ? 'w-2/5' : cIdx === cols - 1 ? 'w-16' : 'w-1/5'
            }`}
          />
        ))}
      </div>
    ))}
  </div>
);

export const CardGridSkeleton = ({ count = 3 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 animate-pulse">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-[#141210] border border-stone-200 dark:border-stone-800 space-y-2.5"
      >
        <div className="flex items-center justify-between">
          <div className="h-4 w-12 rounded-full bg-stone-200 dark:bg-stone-800" />
          <div className="h-3 w-14 rounded bg-stone-200/80 dark:bg-stone-800/80" />
        </div>
        <div className="h-4 w-4/5 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-3 w-20 rounded bg-stone-200/80 dark:bg-stone-800/80" />
      </div>
    ))}
  </div>
);
