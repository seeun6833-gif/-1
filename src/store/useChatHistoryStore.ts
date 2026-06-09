import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ChatSession } from '../types/chat';

interface ChatHistoryState {
  sessions: ChatSession[];
  /** 기억하고 싶은 날짜 (toDateString() 값 목록) */
  starredDateKeys: string[];
  _hasHydrated: boolean;
}

interface ChatHistoryActions {
  addSession: (session: ChatSession) => void;
  clearAll: () => void;
  toggleStarredDate: (dateKey: string) => void;
  isStarredDate: (dateKey: string) => boolean;
  setHasHydrated: (v: boolean) => void;
}

export const useChatHistoryStore = create<ChatHistoryState & ChatHistoryActions>()(
  persist(
    (set, get) => ({
      sessions: [],
      starredDateKeys: [],
      _hasHydrated: false,

      addSession: (session) => {
        set((state) => ({
          sessions: [session, ...state.sessions],
        }));
      },

      clearAll: () => {
        set({ sessions: [] });
      },

      toggleStarredDate: (dateKey) => {
        set((state) => {
          const has = state.starredDateKeys.includes(dateKey);
          return {
            starredDateKeys: has
              ? state.starredDateKeys.filter((k) => k !== dateKey)
              : [...state.starredDateKeys, dateKey],
          };
        });
      },

      isStarredDate: (dateKey) => get().starredDateKeys.includes(dateKey),

      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'chat-history-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ sessions: s.sessions, starredDateKeys: s.starredDateKeys }),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHasHydrated(true);
      },
    }
  )
);

