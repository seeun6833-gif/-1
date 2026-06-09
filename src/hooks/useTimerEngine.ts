import { useState, useEffect, useRef, useCallback } from 'react';
import { TimerMode, TimerStatus, TimerState, TimerActions, StudySession } from '../types/timer';

const INITIAL_COUNTDOWN_SEC = 25 * 60; // 기본 25분

export const useTimerEngine = (): TimerState & TimerActions => {
  // Countdown 모드 상태
  const [countdownState, setCountdownState] = useState({
    durationSec: INITIAL_COUNTDOWN_SEC,
    remainingSec: INITIAL_COUNTDOWN_SEC,
    startedAtMs: 0,
    pausedAtMs: 0,
    accumulatedMs: 0,
  });

  // Stopwatch 모드 상태
  const [stopwatchState, setStopwatchState] = useState({
    elapsedSec: 0,
    startedAtMs: 0,
    pausedAtMs: 0,
    accumulatedMs: 0,
  });

  const [mode, setMode] = useState<TimerMode>('countdown');
  const [status, setStatus] = useState<TimerStatus>('idle');

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentSessionRef = useRef<{ startAtISO: string; mode: TimerMode } | null>(null);

  // 시간 업데이트 함수
  const updateTime = useCallback(() => {
    const now = Date.now();

    if (mode === 'countdown' && status === 'running') {
      setCountdownState((prev) => {
        const elapsedMs = now - prev.startedAtMs;
        const totalElapsedMs = prev.accumulatedMs + elapsedMs;
        const remainingMs = prev.durationSec * 1000 - totalElapsedMs;
        const remainingSec = Math.max(0, Math.floor(remainingMs / 1000));

        // 시간이 종료되면 자동으로 정지
        if (remainingSec <= 0) {
          setStatus('idle');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }

        return {
          ...prev,
          remainingSec,
        };
      });
    } else if (mode === 'stopwatch' && status === 'running') {
      setStopwatchState((prev) => {
        const elapsedMs = now - prev.startedAtMs;
        const totalElapsedMs = prev.accumulatedMs + elapsedMs;
        const elapsedSec = Math.floor(totalElapsedMs / 1000);

        return {
          ...prev,
          elapsedSec,
        };
      });
    }
  }, [mode, status]);

  // Interval 관리
  useEffect(() => {
    if (status === 'running') {
      intervalRef.current = setInterval(() => {
        updateTime();
      }, 100); // 100ms마다 업데이트 (부드러운 표시)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [status, updateTime]);

  const setModeHandler = useCallback((newMode: TimerMode) => {
    // 현재 실행 중이면 먼저 정지
    if (status === 'running') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setStatus('idle');
    }
    setMode(newMode);
  }, [status]);

  const setCountdownDuration = useCallback((minutes: number) => {
    if (mode !== 'countdown' || status !== 'idle') return;
    
    const durationSec = minutes * 60;
    setCountdownState({
      durationSec,
      remainingSec: durationSec,
      startedAtMs: 0,
      pausedAtMs: 0,
      accumulatedMs: 0,
    });
  }, [mode, status]);

  const start = useCallback(() => {
    const now = Date.now();

    if (mode === 'countdown') {
      setCountdownState((prev) => ({
        ...prev,
        startedAtMs: now,
        remainingSec: prev.remainingSec || prev.durationSec,
      }));
      currentSessionRef.current = {
        startAtISO: new Date(now).toISOString(),
        mode: 'countdown',
      };
    } else {
      setStopwatchState((prev) => ({
        ...prev,
        startedAtMs: now,
        elapsedSec: prev.elapsedSec || 0,
      }));
      currentSessionRef.current = {
        startAtISO: new Date(now).toISOString(),
        mode: 'stopwatch',
      };
    }

    setStatus('running');
  }, [mode]);

  const pause = useCallback(() => {
    const now = Date.now();

    if (mode === 'countdown') {
      setCountdownState((prev) => {
        const elapsedMs = now - prev.startedAtMs;
        const newAccumulated = prev.accumulatedMs + elapsedMs;
        return {
          ...prev,
          pausedAtMs: now,
          accumulatedMs: newAccumulated,
        };
      });
    } else {
      setStopwatchState((prev) => {
        const elapsedMs = now - prev.startedAtMs;
        const newElapsedSec = Math.floor((prev.accumulatedMs + elapsedMs) / 1000);
        return {
          ...prev,
          pausedAtMs: now,
          accumulatedMs: prev.accumulatedMs + elapsedMs,
          elapsedSec: newElapsedSec,
        };
      });
    }

    setStatus('paused');
  }, [mode]);

  const resume = useCallback(() => {
    const now = Date.now();

    if (mode === 'countdown') {
      setCountdownState((prev) => ({
        ...prev,
        startedAtMs: now,
      }));
    } else {
      setStopwatchState((prev) => ({
        ...prev,
        startedAtMs: now,
      }));
    }

    setStatus('running');
  }, [mode]);

  const stop = useCallback((): StudySession | null => {
    const now = Date.now();
    let session: StudySession | null = null;

    if (currentSessionRef.current) {
      const startAtISO = currentSessionRef.current.startAtISO;
      const endAtISO = new Date(now).toISOString();

      if (mode === 'countdown') {
        const totalElapsedMs =
          countdownState.accumulatedMs +
          (status === 'running' ? now - countdownState.startedAtMs : 0);
        const durationSec = Math.floor(totalElapsedMs / 1000);
        if (durationSec > 0) {
          session = {
            id: Date.now().toString(),
            mode: 'countdown',
            startAtISO,
            endAtISO,
            durationSec: Math.max(0, durationSec),
          };
        }
      } else {
        const totalElapsedMs =
          stopwatchState.accumulatedMs +
          (status === 'running' ? now - stopwatchState.startedAtMs : 0);
        const durationSec = Math.floor(totalElapsedMs / 1000);
        if (durationSec > 0) {
          session = {
            id: Date.now().toString(),
            mode: 'stopwatch',
            startAtISO,
            endAtISO,
            durationSec,
          };
        }
      }
    }

    // 상태 초기화
    if (mode === 'countdown') {
      setCountdownState((prev) => ({
        ...prev,
        remainingSec: prev.durationSec,
        startedAtMs: 0,
        pausedAtMs: 0,
        accumulatedMs: 0,
      }));
    } else {
      setStopwatchState({
        elapsedSec: 0,
        startedAtMs: 0,
        pausedAtMs: 0,
        accumulatedMs: 0,
      });
    }

    setStatus('idle');
    currentSessionRef.current = null;

    return session;
  }, [mode, status, countdownState, stopwatchState]);

  const tick = useCallback(() => {
    updateTime();
  }, [updateTime]);

  return {
    mode,
    status,
    countdown: {
      durationSec: countdownState.durationSec,
      remainingSec: countdownState.remainingSec,
    },
    stopwatch: {
      elapsedSec: stopwatchState.elapsedSec,
    },
    setMode: setModeHandler,
    setCountdownDuration,
    start,
    pause,
    resume,
    stop,
    tick,
  };
};
