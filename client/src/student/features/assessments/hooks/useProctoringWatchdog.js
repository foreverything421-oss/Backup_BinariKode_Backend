import { useState, useEffect, useRef, useCallback } from 'react';
import { setExamNotificationSuppression } from '@/shared/utils/browserNotifications';

/**
 * useProctoringWatchdog
 *
 * Smart exam proctoring & Screen Wake Lock hook:
 * - Acquires Screen Wake Lock (`navigator.wakeLock`) to prevent idle monitor sleep
 * - Suppresses app-originated native browser notifications during active exams
 * - Ignores `window.blur` when `document.hidden === false` so OS/charging notifications
 *   and UI interactions cause ZERO false strikes or auto-submits
 * - Detects genuine tab switches (`document.hidden === true` past 1.2s grace) and
 *   exiting fullscreen (`fullscreenchange` -> not fullscreen past 2s grace when `forceFullscreen` is true)
 * - Logs strikes to backend and triggers auto-submit only when `strike > maxWarnings`
 *   and `autoSubmitOnViolations` is enabled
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
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const warningsRef = useRef(initialWarnings);
  const isTerminatedRef = useRef(initialWarnings > maxWarnings && autoSubmitOnViolations);
  const onViolationRef = useRef(onViolation);
  const onAutoSubmitRef = useRef(onAutoSubmit);
  const violationLockRef = useRef(false);
  const tabGraceTimerRef = useRef(null);
  const fullscreenGraceTimerRef = useRef(null);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    if (initialWarnings > 0 && initialWarnings !== warningsRef.current) {
      warningsRef.current = initialWarnings;
      setWarnings(initialWarnings);
      if (initialWarnings > maxWarnings && autoSubmitOnViolations) {
        isTerminatedRef.current = true;
        setIsTerminated(true);
      }
    }
  }, [initialWarnings, maxWarnings, autoSubmitOnViolations]);

  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  useEffect(() => {
    onAutoSubmitRef.current = onAutoSubmit;
  }, [onAutoSubmit]);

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

  const requestFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
        if (fullscreenGraceTimerRef.current) {
          clearTimeout(fullscreenGraceTimerRef.current);
          fullscreenGraceTimerRef.current = null;
        }
      } catch {
        // Browser may require a direct user gesture
      }
    } else {
      setIsFullscreen(true);
    }
  }, []);

  const triggerViolation = useCallback(
    (violationType, message) => {
      if (!enabled || isTerminatedRef.current) return;

      // 1.5s lock prevents double strikes when tab switch + fullscreen exit occur together
      if (violationLockRef.current) return;
      violationLockRef.current = true;
      setTimeout(() => {
        violationLockRef.current = false;
      }, 1500);

      const nextStrike = warningsRef.current + 1;
      warningsRef.current = nextStrike;
      setWarnings(nextStrike);

      if (onViolationRef.current) {
        onViolationRef.current({
          type: violationType,
          strike: nextStrike,
          timestamp: new Date(),
        });
      }

      if (nextStrike > maxWarnings && autoSubmitOnViolations) {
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

        if (onAutoSubmitRef.current) {
          onAutoSubmitRef.current({
            reason: 'proctoring_limit_reached',
            lastViolation: violationType,
            strike: nextStrike,
          });
        }
      } else {
        setActiveViolation({
          type: violationType,
          strike: nextStrike,
          message:
            message ||
            (nextStrike === maxWarnings && autoSubmitOnViolations
              ? `FINAL WARNING (${nextStrike}/${maxWarnings}): Tab switching or leaving fullscreen is prohibited. One more violation will auto-submit your test!`
              : `PROCTORING WARNING (${nextStrike}/${maxWarnings}): Leaving the exam tab or fullscreen is not allowed. Please return immediately.`),
          isTerminated: false,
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

    setExamNotificationSuppression(true);
    acquireWakeLock();

    // Detect genuine tab/app switches (only when document.hidden stays true past 1.2s grace).
    // Note: window.blur is intentionally NOT listened to so charging popups, OS toasts,
    // and native controls never trigger false strikes.
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (tabGraceTimerRef.current || isTerminatedRef.current) return;
        tabGraceTimerRef.current = setTimeout(() => {
          tabGraceTimerRef.current = null;
          if (document.hidden && !isTerminatedRef.current) {
            triggerViolation(
              'tab_switch',
              'Tab switch or minimized window detected during the assessment.'
            );
          }
        }, 1200);
      } else {
        if (tabGraceTimerRef.current) {
          clearTimeout(tabGraceTimerRef.current);
          tabGraceTimerRef.current = null;
        }
        acquireWakeLock();
      }
    };

    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        acquireWakeLock();
      }
    };

    const handleFullscreenChange = () => {
      const inFull = Boolean(document.fullscreenElement);
      setIsFullscreen(inFull);

      if (!inFull && forceFullscreen && !isTerminatedRef.current) {
        if (fullscreenGraceTimerRef.current) return;
        fullscreenGraceTimerRef.current = setTimeout(() => {
          fullscreenGraceTimerRef.current = null;
          if (!document.fullscreenElement && !isTerminatedRef.current) {
            triggerViolation(
              'left_fullscreen',
              'Fullscreen mode was exited. Fullscreen is required during this assessment.'
            );
          }
        }, 2000);
      } else if (inFull && fullscreenGraceTimerRef.current) {
        clearTimeout(fullscreenGraceTimerRef.current);
        fullscreenGraceTimerRef.current = null;
      }
    };

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'An exam is currently in progress. Leaving may lose unsaved progress.';
      return e.returnValue;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      setExamNotificationSuppression(false);
      if (tabGraceTimerRef.current) clearTimeout(tabGraceTimerRef.current);
      if (fullscreenGraceTimerRef.current) clearTimeout(fullscreenGraceTimerRef.current);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled, isTerminated, forceFullscreen, acquireWakeLock, triggerViolation]);

  return {
    warnings,
    isFullscreen,
    activeViolation,
    dismissViolation,
    isTerminated,
    awayCountdown: null,
    wakeLockActive,
    requestFullscreen,
  };
}

export default useProctoringWatchdog;
