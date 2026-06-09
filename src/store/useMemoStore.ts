import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MemoEntry } from '../types/memo';

interface MemoState {
  list: MemoEntry[];
  _hasHydrated: boolean;
}

interface MemoActions {
  add: (entry: Omit<MemoEntry, 'id' | 'createdAtISO'>) => void;
  update: (id: string, patch: Partial<Pick<MemoEntry, 'title' | 'content' | 'tag'>>) => void;
  remove: (id: string) => void;
  getById: (id: string) => MemoEntry | undefined;
  setHasHydrated: (v: boolean) => void;
}

export const useMemoStore = create<MemoState & MemoActions>()(
  persist(
    (set, get) => ({
      list: [],
      _hasHydrated: false,

      add: (entry) => {
        const now = new Date().toISOString();
        const newEntry: MemoEntry = {
          ...entry,
          id: Date.now().toString(),
          createdAtISO: now,
          updatedAtISO: now,
        };
        set((s) => ({ list: [newEntry, ...s.list] }));
      },

      update: (id, patch) => {
        const now = new Date().toISOString();
        set((s) => ({
          list: s.list.map((m) =>
            m.id === id ? { ...m, ...patch, updatedAtISO: now } : m
          ),
        }));
      },

      remove: (id) => {
        set((s) => ({ list: s.list.filter((m) => m.id !== id) }));
      },

      getById: (id) => get().list.find((m) => m.id === id),

      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'memo-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ list: s.list }),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHasHydrated(true);
      },
    }
  )
);
