import { useState, useEffect, useRef, useCallback } from 'react';
import { setExamNotificationSuppression } from '@/shared/utils/browserNotifications';

/**
 * useProctoringWatchdog
 *
 * Industry-standard exam proctoring & Screen Wake Lock hook:
 * - Acquires Screen Wake Lock (`navigator.wakeLock`) to reduce idle monitor sleep
 * - Suppresses app-originated native browser notifications during active exams
 * - Detects tab switching (`document.hidden === true`) IMMEDIATELY (0ms)
 * - Detects exiting fullscreen (`fullscreenchange`) with a 5s return countdown when `forceFullscreen` is enabled (no strike if returned within 5s; strike on timeout)
 * - Detects switching to side-by-side windows, DevTools, or other apps (`window.blur`)
 *   when focus remains lost past a 1.5s grace check (so transient focus blips don't false-strike)
 * - Awaits backend violation logging before triggering auto-submit on strike > maxWarnings
 */
export function useProctoringWatchdog({
  enabled = true,
  maxWarnings = 2,
  initialWarnings = 0,
  forceFullscreen = true,
  autoSubmitOnViolations = true,
  onViolation,
  onAutoSubmit,
}) {
  const [warnings, setWarnings] = useState(initialWarnings);
  const [isFullscreen, setIsFullscreen] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : true
  );
  const [activeViolation, setActiveViolation] = useState(null);
  const [isTerminated, setIsTerminated] = useState(() => initialWarnings > maxWarnings && autoSubmitOnViolations);
  const [fullscreenCountdown, setFullscreenCountdown] = useState(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const warningsRef = useRef(initialWarnings);
  const isTerminatedRef = useRef(initialWarnings > maxWarnings && autoSubmitOnViolations);
  const onViolationRef = useRef(onViolation);
  const onAutoSubmitRef = useRef(onAutoSubmit);
  const violationLockRef = useRef(false);
  const blurGraceTimerRef = useRef(null);
  const fullscreenTimerRef = useRef(null);
  const fullscreenIntervalRef = useRef(null);
  const wakeLockRef = useRef(null);

  const [prevInitialWarnings, setPrevInitialWarnings] = useState(initialWarnings);
  if (initialWarnings !== prevInitialWarnings) {
    setPrevInitialWarnings(initialWarnings);
    if (initialWarnings > warnings) {
      setWarnings(initialWarnings);
      if (initialWarnings > maxWarnings && autoSubmitOnViolations) {
        setIsTerminated(true);
      }
    }
  }

  useEffect(() => {
    warningsRef.current = warnings;
    isTerminatedRef.current = isTerminated;
  }, [warnings, isTerminated]);

  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  useEffect(() => {
    onAutoSubmitRef.current = onAutoSubmit;
  }, [onAutoSubmit]);

  const clearFullscreenGrace = useCallback(() => {
    if (fullscreenTimerRef.current) {
      clearTimeout(fullscreenTimerRef.current);
      fullscreenTimerRef.current = null;
    }
    if (fullscreenIntervalRef.current) {
      clearInterval(fullscreenIntervalRef.current);
      fullscreenIntervalRef.current = null;
    }
    setFullscreenCountdown(null);
  }, []);

  const requestFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
        clearFullscreenGrace();
      } catch {
        // Browser may require a direct user gesture
      }
    } else {
      setIsFullscreen(true);
      clearFullscreenGrace();
    }
  }, [clearFullscreenGrace]);

  const triggerViolation = useCallback(
    async (violationType, message) => {
      if (!enabled || isTerminatedRef.current) return;

      // 1.5s debounce prevents simultaneous tab_switch + window_blur + fullscreenchange from double-striking
      if (violationLockRef.current) return;
      violationLockRef.current = true;
      setTimeout(() => {
        violationLockRef.current = false;
      }, 1500);

      const nextStrike = warningsRef.current + 1;
      warningsRef.current = nextStrike;
      setWarnings(nextStrike);

      const shouldTerminate = nextStrike > maxWarnings && autoSubmitOnViolations;

      if (shouldTerminate) {
        isTerminatedRef.current = true;
        setIsTerminated(true);
        setActiveViolation({
          type: violationType,
          strike: nextStrike,
          message:
            message ||
            `Maximum allowed warnings exceeded (${nextStrike}/${maxWarnings}). Your assessment has been locked and auto-submitted.`,
          isTerminated: true,
        });
      } else {
        setActiveViolation({
          type: violationType,
          strike: nextStrike,
          message:
            message ||
            (nextStrike === maxWarnings && autoSubmitOnViolations
              ? `FINAL WARNING (${nextStrike}/${maxWarnings}): Tab switching, opening other windows, or leaving fullscreen is prohibited. One more violation will auto-submit your test!`
              : `PROCTORING WARNING (${nextStrike}/${maxWarnings}): Leaving the exam tab, switching windows, or exiting fullscreen is not allowed.`),
          isTerminated: false,
        });
      }

      // Sync violation to backend BEFORE triggering auto-submit so status & violations never race
      if (onViolationRef.current) {
        try {
          await onViolationRef.current({
            type: violationType,
            strike: nextStrike,
            timestamp: new Date(),
          });
        } catch {
          // Proceed even if violation log request failed
        }
      }

      if (shouldTerminate && onAutoSubmitRef.current) {
        onAutoSubmitRef.current({
          reason: 'proctoring_limit_reached',
          lastViolation: violationType,
          strike: nextStrike,
        });
      }
    },
    [enabled, maxWarnings, autoSubmitOnViolations]
  );

  const dismissViolation = useCallback(async () => {
    setActiveViolation(null);
    if (forceFullscreen) {
      await requestFullscreen();
    }
  }, [forceFullscreen, requestFullscreen]);

  useEffect(() => {
    if (!enabled || isTerminated) {
      setExamNotificationSuppression(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      return;
    }

    const acquireWakeLock = async () => {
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
    };

    setExamNotificationSuppression(true);
    acquireWakeLock();

    // 1. Tab switch / browser minimized -> immediate strike
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (blurGraceTimerRef.current) {
          clearTimeout(blurGraceTimerRef.current);
          blurGraceTimerRef.current = null;
        }
        triggerViolation(
          'tab_switch',
          'Tab switch or minimized window detected during the assessment.'
        );
      } else {
        acquireWakeLock();
      }
    };

    // 2. Switching to another app/window, side-by-side browser, or DevTools -> strike if focus stays lost > 1.5s
    const handleBlur = () => {
      if (document.hidden || isTerminatedRef.current || blurGraceTimerRef.current) return;
      blurGraceTimerRef.current = setTimeout(() => {
        blurGraceTimerRef.current = null;
        if (!document.hasFocus() && !isTerminatedRef.current) {
          triggerViolation(
            document.hidden ? 'tab_switch' : 'window_blur',
            'Window focus lost (switched to another application, window, or DevTools).'
          );
        }
      }, 1500);
    };

    const handleFocus = () => {
      if (blurGraceTimerRef.current) {
        clearTimeout(blurGraceTimerRef.current);
        blurGraceTimerRef.current = null;
      }
      if (document.visibilityState === 'visible') {
        acquireWakeLock();
      }
    };

    // 3. Exiting fullscreen -> immediate blocker with 5s grace countdown (strike only if not returned within 5s)
    const handleFullscreenChange = () => {
      const inFull = Boolean(document.fullscreenElement);
      setIsFullscreen(inFull);

      if (inFull) {
        clearFullscreenGrace();
        return;
      }

      if (forceFullscreen && !isTerminatedRef.current && !fullscreenTimerRef.current) {
        let secs = 5;
        setFullscreenCountdown(secs);

        fullscreenIntervalRef.current = setInterval(() => {
          secs -= 1;
          setFullscreenCountdown(Math.max(0, secs));
          if (secs <= 0 && fullscreenIntervalRef.current) {
            clearInterval(fullscreenIntervalRef.current);
            fullscreenIntervalRef.current = null;
          }
        }, 1000);

        fullscreenTimerRef.current = setTimeout(() => {
          clearFullscreenGrace();
          if (!document.fullscreenElement && !isTerminatedRef.current) {
            triggerViolation(
              'left_fullscreen',
              'Fullscreen mode was exited for more than 5 seconds. Fullscreen is required during this assessment.'
            );
          }
        }, 5000);
      }
    };

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'An exam is currently in progress. Leaving may lose unsaved progress.';
      return e.returnValue;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      setExamNotificationSuppression(false);
      if (blurGraceTimerRef.current) clearTimeout(blurGraceTimerRef.current);
      clearFullscreenGrace();
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled, isTerminated, forceFullscreen, triggerViolation, clearFullscreenGrace]);

  return {
    warnings,
    isFullscreen,
    activeViolation,
    dismissViolation,
    isTerminated,
    fullscreenCountdown,
    awayCountdown: null,
    wakeLockActive,
    requestFullscreen,
  };
}

export default useProctoringWatchdog;
