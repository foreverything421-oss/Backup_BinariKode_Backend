import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useProctoringWatchdog
 *
 * Enforces fullscreen mode and detects tab switches / window blur.
 * Features:
 * - Real-time fullscreen tracking
 * - 2-warning policy: Strike 1 -> Warning, Strike 2 -> Final Warning, Strike 3 -> Immediate Hard Lock & Auto-Submit
 * - Ref-backed callback dispatch to completely avoid React stale closure drops
 */
export function useProctoringWatchdog({
  enabled = true,
  maxWarnings = 2,
  initialWarnings = 0,
  maxAwaySeconds = 8,
  onViolation,
  onAutoSubmit,
}) {
  const [warnings, setWarnings] = useState(initialWarnings);
  const [isFullscreen, setIsFullscreen] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : true
  );
  const [activeViolation, setActiveViolation] = useState(null); // { type, strike, message, isTerminated }
  const [isTerminated, setIsTerminated] = useState(() => initialWarnings > maxWarnings);
  const [awayCountdown, setAwayCountdown] = useState(null);

  // Refs for fresh state inside event listeners & avoid stale closures
  const warningsRef = useRef(initialWarnings);
  const isTerminatedRef = useRef(initialWarnings > maxWarnings);
  const onViolationRef = useRef(onViolation);
  const onAutoSubmitRef = useRef(onAutoSubmit);
  const violationLockRef = useRef(false);

  const awayTimerRef = useRef(null);
  const awayIntervalRef = useRef(null);
  const awayStartRef = useRef(null);

  // Keep initialWarnings synchronized when session data loads
  useEffect(() => {
    if (initialWarnings > 0 && initialWarnings !== warningsRef.current) {
      warningsRef.current = initialWarnings;
      setWarnings(initialWarnings);
      if (initialWarnings > maxWarnings) {
        isTerminatedRef.current = true;
        setIsTerminated(true);
      }
    }
  }, [initialWarnings, maxWarnings]);

  // Keep refs synchronized
  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  useEffect(() => {
    onAutoSubmitRef.current = onAutoSubmit;
  }, [onAutoSubmit]);

  const requestFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.warn('Fullscreen request blocked or dismissed:', err);
      }
    } else {
      setIsFullscreen(true);
    }
  }, []);

  const triggerViolation = useCallback(
    (violationType, message) => {
      if (!enabled || isTerminatedRef.current) return;

      // Debounce window to prevent double strikes from simultaneous blur + visibilitychange
      if (violationLockRef.current) return;
      violationLockRef.current = true;
      setTimeout(() => {
        violationLockRef.current = false;
      }, 1000);

      const nextStrike = warningsRef.current + 1;
      warningsRef.current = nextStrike;
      setWarnings(nextStrike);

      // 1. Notify parent / backend audit logger
      if (onViolationRef.current) {
        onViolationRef.current({
          type: violationType,
          strike: nextStrike,
          timestamp: new Date(),
        });
      }

      // 2. Check if strikes exceed maximum allowed warnings (e.g. 2 warnings -> strike 3 terminates)
      if (nextStrike > maxWarnings) {
        isTerminatedRef.current = true;
        setIsTerminated(true);

        setActiveViolation({
          type: violationType,
          strike: nextStrike,
          message:
            message ||
            `Maximum allowed warnings exceeded (${nextStrike}/${maxWarnings}). Your assessment has been permanently locked and auto-submitted.`,
          isTerminated: true,
        });

        // Fire auto submit immediately
        if (onAutoSubmitRef.current) {
          onAutoSubmitRef.current({
            reason: 'proctoring_limit_reached',
            lastViolation: violationType,
            strike: nextStrike,
          });
        }
      } else {
        // Strike 1 or 2 Warning
        setActiveViolation({
          type: violationType,
          strike: nextStrike,
          message:
            message ||
            (nextStrike === maxWarnings
              ? `FINAL WARNING (${nextStrike}/${maxWarnings}): You navigated away from the exam. One more violation will immediately auto-submit and lock your test!`
              : `SECURITY WARNING (${nextStrike}/${maxWarnings}): Tab switch or focus loss detected. Please stay inside the assessment window.`),
          isTerminated: false,
        });
      }
    },
    [enabled, maxWarnings]
  );

  const terminateExam = useCallback(
    (reason, message) => {
      if (isTerminatedRef.current) return;
      isTerminatedRef.current = true;
      setIsTerminated(true);
      setAwayCountdown(0);

      const nextStrike = Math.max(warningsRef.current, maxWarnings + 1);
      warningsRef.current = nextStrike;
      setWarnings(nextStrike);

      setActiveViolation({
        type: reason,
        strike: nextStrike,
        message:
          message ||
          `You were away from the examination window for more than ${maxAwaySeconds} seconds. Your assessment has been permanently locked and auto-submitted.`,
        isTerminated: true,
      });

      if (onViolationRef.current) {
        onViolationRef.current({
          type: reason,
          strike: nextStrike,
          timestamp: new Date(),
        });
      }

      if (onAutoSubmitRef.current) {
        onAutoSubmitRef.current({
          reason: 'away_timeout',
          lastViolation: reason,
          strike: nextStrike,
        });
      }
    },
    [maxAwaySeconds, maxWarnings]
  );

  const startAwayTimer = useCallback(
    (reason) => {
      if (awayTimerRef.current || isTerminatedRef.current || !enabled) return;
      awayStartRef.current = Date.now();
      setAwayCountdown(maxAwaySeconds);

      // 1-second countdown tick
      let remaining = maxAwaySeconds;
      if (awayIntervalRef.current) clearInterval(awayIntervalRef.current);
      awayIntervalRef.current = setInterval(() => {
        remaining -= 1;
        setAwayCountdown(Math.max(0, remaining));
        if (remaining <= 0) {
          clearInterval(awayIntervalRef.current);
          awayIntervalRef.current = null;
        }
      }, 1000);

      // Hard timeout after maxAwaySeconds (8s)
      awayTimerRef.current = setTimeout(() => {
        if (awayIntervalRef.current) clearInterval(awayIntervalRef.current);
        terminateExam(
          'away_timeout',
          `You were outside the active examination window for more than ${maxAwaySeconds} seconds. Your assessment was automatically submitted.`
        );
      }, maxAwaySeconds * 1000);
    },
    [enabled, maxAwaySeconds, terminateExam]
  );

  const clearAwayTimer = useCallback(() => {
    if (awayTimerRef.current) {
      clearTimeout(awayTimerRef.current);
      awayTimerRef.current = null;
    }
    if (awayIntervalRef.current) {
      clearInterval(awayIntervalRef.current);
      awayIntervalRef.current = null;
    }
    setAwayCountdown(null);

    // If elapsed time exceeded maxAwaySeconds, auto-submit immediately
    if (awayStartRef.current && !isTerminatedRef.current) {
      const elapsed = (Date.now() - awayStartRef.current) / 1000;
      awayStartRef.current = null;
      if (elapsed >= maxAwaySeconds) {
        terminateExam(
          'away_timeout',
          `You were outside the examination window for ${Math.round(elapsed)} seconds (exceeding the ${maxAwaySeconds}s limit). Your assessment was auto-submitted.`
        );
      }
    }
  }, [maxAwaySeconds, terminateExam]);

  useEffect(() => {
    if (!enabled || isTerminated) return;

    // A. Tab visibility change (switching tabs or minimizing browser)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation(
          'tab_switch',
          `Tab switch detected. You navigated away from the active exam tab. If you remain away for more than ${maxAwaySeconds} seconds, your exam will auto-submit.`
        );
        startAwayTimer('tab_switch');
      } else {
        clearAwayTimer();
      }
    };

    // B. Window blur (clicking outside browser into another app)
    const handleBlur = () => {
      if (!document.hidden) {
        triggerViolation(
          'window_blur',
          `Focus lost. You clicked outside the active exam window. If you do not return within ${maxAwaySeconds} seconds, your exam will auto-submit.`
        );
        startAwayTimer('window_blur');
      }
    };

    const handleFocus = () => {
      clearAwayTimer();
    };

    // C. Fullscreen change (pressing Esc or exiting fullscreen)
    const handleFullscreenChange = () => {
      const inFull = Boolean(document.fullscreenElement);
      setIsFullscreen(inFull);

      if (!inFull && !isTerminatedRef.current) {
        triggerViolation(
          'left_fullscreen',
          `Fullscreen mode was exited. Fullscreen is required. Re-enter fullscreen within ${maxAwaySeconds} seconds or your exam will auto-submit.`
        );
        startAwayTimer('left_fullscreen');
      } else if (inFull) {
        clearAwayTimer();
      }
    };

    // D. Prevent accidental page reload or closing
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'An exam is currently in progress. If you leave, your test will be submitted.';
      return e.returnValue;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      if (awayTimerRef.current) clearTimeout(awayTimerRef.current);
      if (awayIntervalRef.current) clearInterval(awayIntervalRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled, isTerminated, triggerViolation, startAwayTimer, clearAwayTimer, maxAwaySeconds]);

  // Acknowledge strike 1 or 2 warning and re-enter fullscreen
  const acknowledgeWarning = async () => {
    if (activeViolation?.isTerminated) return;
    setActiveViolation(null);
    clearAwayTimer();
    await requestFullscreen();
  };

  return {
    warnings,
    isFullscreen,
    activeViolation,
    isTerminated,
    awayCountdown,
    requestFullscreen,
    acknowledgeWarning,
    triggerViolation,
  };
}

export default useProctoringWatchdog;
