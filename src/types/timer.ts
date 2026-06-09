// 타이머 모드
export type TimerMode = 'countdown' | 'stopwatch';

// 타이머 상태
export type TimerStatus = 'idle' | 'running' | 'paused';

// 카운트다운 프리셋 (분 단위) - 열품타 스타일
export const COUNTDOWN_PRESETS = [25, 50, 90, 120] as const;

// 학습 세션 기록
export interface StudySession {
  id: string;
  mode: TimerMode;
  startAtISO: string; // ISO 8601 형식
  endAtISO: string;
  durationSec: number; // 총 경과 시간 (초)
}

// 타이머 엔진 상태
export interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  // Countdown 모드
  countdown: {
    durationSec: number; // 설정된 총 시간
    remainingSec: number; // 남은 시간
  };
  // Stopwatch 모드
  stopwatch: {
    elapsedSec: number; // 경과 시간
  };
}

// 타이머 엔진 액션
export interface TimerActions {
  setMode: (mode: TimerMode) => void;
  setCountdownDuration: (minutes: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => StudySession | null; // 완료된 세션 반환 (없으면 null)
  tick: () => void; // 시간 업데이트 (내부에서 호출)
}
