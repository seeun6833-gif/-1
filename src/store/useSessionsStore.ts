import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StudySession } from '../types/timer';

interface SessionsState {
  sessions: StudySession[];
  _hasHydrated: boolean; // hydration 완료 플래그
}

interface SessionsActions {
  addSession: (session: StudySession) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  cleanupOldSessions: () => void; // 30일 이전 세션 정리
}

// 30일 이전 세션 필터링
const filterSessionsWithin30Days = (sessions: StudySession[]): StudySession[] => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  return sessions.filter((session) => {
    const sessionDate = new Date(session.startAtISO);
    return sessionDate >= thirtyDaysAgo;
  });
};

// Selector: 오늘 누적 공부시간 계산
export const getTodayTotalSec = (sessions: StudySession[]): number => {
  const today = new Date().toDateString();
  return sessions
    .filter((session) => {
      const sessionDate = new Date(session.startAtISO).toDateString();
      return sessionDate === today;
    })
    .reduce((total, session) => total + session.durationSec, 0);
};

export const useSessionsStore = create<SessionsState & SessionsActions>()(
  persist(
    (set, get) => ({
      sessions: [],
      _hasHydrated: false,

      addSession: (session: StudySession) => {
        set((state) => {
          const newSessions = [session, ...state.sessions];
          // 30일 이전 세션 자동 정리
          const cleanedSessions = filterSessionsWithin30Days(newSessions);
          return {
            sessions: cleanedSessions,
          };
        });
      },

      setHasHydrated: (hasHydrated: boolean) => {
        set({ _hasHydrated: hasHydrated });
      },

      cleanupOldSessions: () => {
        set((state) => ({
          sessions: filterSessionsWithin30Days(state.sessions),
        }));
      },
    }),
    {
      name: 'sessions-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        sessions: state.sessions,
      }),
      onRehydrateStorage: () => (state) => {
        // 재hydration 시 30일 이전 세션 정리
        if (state) {
          state.cleanupOldSessions();
          state.setHasHydrated(true);
        }
      },
    }
  )
);
