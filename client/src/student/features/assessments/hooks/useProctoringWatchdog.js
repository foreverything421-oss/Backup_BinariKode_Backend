import { useState, useEffect, useRef, useCallback } from 'react';
import { setExamNotificationSuppression } from '@/shared/utils/browserNotifications';

/**
 * useProctoringWatchdog
 *
 * Manages exam fullscreen state, prevents idle screen blanking via Screen Wake Lock API,
 * suppresses in-app browser notifications during the assessment, and handles
 * focus/visibility/blur interruptions (e.g., OS charging alerts, external notifications,
 * screen wake) gracefully without auto-submitting or throwing blocking errors.
 */
export function useProctoringWatchdog({
  enabled = true,
  initialWarnings = 0,
}) {
  const [warnings] = useState(initialWarnings);
  const [isFullscreen, setIsFullscreen] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : true
  );
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const wakeLockRef = useRef(null);

  const requestFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        // Browser may disallow fullscreen outside a user gesture; handled gracefully
      }
    } else {
      setIsFullscreen(true);
    }
  }, []);

  // Acquire Screen Wake Lock to reduce idle screen-off interruptions while exam is active
  const acquireWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    try {
      if (wakeLockRef.current) return;
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener('release', () => {
        wakeLockRef.current = null;
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setExamNotificationSuppression(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      return;
    }

    // Suppress app-originated native browser notifications during the active exam
    setExamNotificationSuppression(true);
    acquireWakeLock();

    // Handle visibility/blur gracefully without strikes, error modals, or auto-submit;
    // simply re-acquire Wake Lock if the screen wakes or window regains visibility.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        acquireWakeLock();
      }
    };

    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        acquireWakeLock();
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'An exam is currently in progress. Are you sure you want to leave?';
      return e.returnValue;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      setExamNotificationSuppression(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled, acquireWakeLock]);

  return {
    warnings,
    isFullscreen,
    activeViolation: null,
    dismissViolation: () => {},
    isTerminated: false,
    awayCountdown: null,
    wakeLockActive,
    requestFullscreen,
  };
}

export default useProctoringWatchdog;
