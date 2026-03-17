import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "./use-auth";

const TIMEOUT_MS = 20 * 60 * 1000;
const WARNING_MS = 19 * 60 * 1000;
const EVENTS: (keyof DocumentEventMap)[] = ["mousemove", "mousedown", "keypress", "scroll", "touchstart"];

export function useInactivityLogout() {
  const { logout, isAuthenticated } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(60);
  const lastActivityRef = useRef(Date.now());
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    warningTimerRef.current = null;
    logoutTimerRef.current = null;
    countdownRef.current = null;
  }, []);

  const startTimers = useCallback(() => {
    clearAllTimers();
    setShowWarning(false);
    setRemainingSeconds(60);

    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setRemainingSeconds(60);
      countdownRef.current = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) return 0;
          return prev - 1;
        });
      }, 1000);
    }, WARNING_MS);

    logoutTimerRef.current = setTimeout(() => {
      clearAllTimers();
      logout();
    }, TIMEOUT_MS);
  }, [clearAllTimers, logout]);

  const handleActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (showWarning) {
      setShowWarning(false);
    }
    startTimers();
  }, [startTimers, showWarning]);

  useEffect(() => {
    if (!isAuthenticated) {
      clearAllTimers();
      return;
    }

    startTimers();

    const handlers = EVENTS.map((event) => {
      const handler = () => handleActivity();
      document.addEventListener(event, handler, { passive: true });
      return { event, handler };
    });

    return () => {
      clearAllTimers();
      handlers.forEach(({ event, handler }) => {
        document.removeEventListener(event, handler);
      });
    };
  }, [isAuthenticated, startTimers, handleActivity, clearAllTimers]);

  return { showWarning, remainingSeconds };
}
