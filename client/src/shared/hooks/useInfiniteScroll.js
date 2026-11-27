import { useEffect, useRef } from 'react';

/**
 * Triggers `onLoadMore` when the returned `sentinelRef` enters the viewport.
 */
export const useInfiniteScroll = ({ hasMore, loading, loadingMore, onLoadMore, rootMargin = '300px' }) => {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading || loadingMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, onLoadMore, rootMargin]);

  return sentinelRef;
};
