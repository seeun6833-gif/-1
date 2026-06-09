import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DiaryEntry } from '../types/diary';

interface DiaryState {
  entries: DiaryEntry[];
  _hasHydrated: boolean; // hydration 완료 플래그
}

interface DiaryActions {
  addEntry: (entry: DiaryEntry) => void;
  updateEntry: (id: string, patch: Partial<DiaryEntry>) => void;
  deleteEntry: (id: string) => void;
  getEntryById: (id: string) => DiaryEntry | undefined;
  getEntriesByDate: (dateISO: string) => DiaryEntry[];
  setHasHydrated: (hasHydrated: boolean) => void;
  cleanupOldEntries: () => void; // 오래된 엔트리 정리 (최대 500개)
}

// 최대 500개만 유지하는 정리 함수
const cleanupEntries = (entries: DiaryEntry[]): DiaryEntry[] => {
  // 최신순으로 정렬 (최신이 앞)
  const sorted = [...entries].sort((a, b) => {
    const dateA = new Date(a.createdAtISO).getTime();
    const dateB = new Date(b.createdAtISO).getTime();
    return dateB - dateA;
  });

  // 최대 500개만 유지
  return sorted.slice(0, 500);
};

export const useDiaryStore = create<DiaryState & DiaryActions>()(
  persist(
    (set, get) => ({
      entries: [],
      _hasHydrated: false,

      addEntry: (entry: DiaryEntry) => {
        set((state) => {
          // 같은 날짜에 이미 일기가 있는지 확인
          const existingIndex = state.entries.findIndex(
            (e) => e.id === entry.id
          );

          let newEntries: DiaryEntry[];
          if (existingIndex >= 0) {
            // 업데이트
            newEntries = [...state.entries];
            newEntries[existingIndex] = {
              ...entry,
              updatedAtISO: new Date().toISOString(),
            };
          } else {
            // 추가
            newEntries = [entry, ...state.entries];
          }

          // 최대 500개 제한 적용
          const cleanedEntries = cleanupEntries(newEntries);
          return {
            entries: cleanedEntries,
          };
        });
      },

      updateEntry: (id: string, patch: Partial<DiaryEntry>) => {
        set((state) => {
          const newEntries = state.entries.map((entry) => {
            if (entry.id === id) {
              return {
                ...entry,
                ...patch,
                updatedAtISO: new Date().toISOString(),
              };
            }
            return entry;
          });

          // 최대 500개 제한 적용
          const cleanedEntries = cleanupEntries(newEntries);
          return {
            entries: cleanedEntries,
          };
        });
      },

      deleteEntry: (id: string) => {
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        }));
      },

      getEntryById: (id: string) => {
        return get().entries.find((e) => e.id === id);
      },

      getEntriesByDate: (dateISO: string) => {
        return get().entries.filter((e) => e.dateISO === dateISO);
      },

      setHasHydrated: (hasHydrated: boolean) => {
        set({ _hasHydrated: hasHydrated });
      },

      cleanupOldEntries: () => {
        set((state) => ({
          entries: cleanupEntries(state.entries),
        }));
      },
    }),
    {
      name: 'diary-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        entries: state.entries,
      }),
      onRehydrateStorage: () => (state) => {
        // 재hydration 시 오래된 엔트리 정리
        if (state) {
          state.cleanupOldEntries();
          state.setHasHydrated(true);
        }
      },
    }
  )
);
