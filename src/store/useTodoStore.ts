import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TodoItem } from '../types/todo';

/** 날짜(YYYY-MM-DD)별 할 일 목록 */
interface TodoState {
  byDate: Record<string, TodoItem[]>;
  _hasHydrated: boolean;
}

interface TodoActions {
  addTask: (dateISO: string, text: string, tag?: string) => void;
  toggleTask: (dateISO: string, id: string) => void;
  updateTask: (dateISO: string, id: string, patch: Partial<Pick<TodoItem, 'text' | 'tag'>>) => void;
  deleteTask: (dateISO: string, id: string) => void;
  getTasksForDate: (dateISO: string) => TodoItem[];
  setHasHydrated: (v: boolean) => void;
}

export const useTodoStore = create<TodoState & TodoActions>()(
  persist(
    (set, get) => ({
      byDate: {},
      _hasHydrated: false,

      addTask: (dateISO, text, tag) => {
        const list = get().byDate[dateISO] ?? [];
        const newItem: TodoItem = {
          id: Date.now().toString(),
          text: text.trim(),
          done: false,
          tag,
          createdAtISO: new Date().toISOString(),
        };
        set((state) => ({
          byDate: {
            ...state.byDate,
            [dateISO]: [newItem, ...list],
          },
        }));
      },

      toggleTask: (dateISO, id) => {
        set((state) => {
          const list = state.byDate[dateISO] ?? [];
          const next = list.map((t) =>
            t.id === id ? { ...t, done: !t.done } : t
          );
          return {
            byDate: { ...state.byDate, [dateISO]: next },
          };
        });
      },

      updateTask: (dateISO, id, patch) => {
        set((state) => {
          const list = state.byDate[dateISO] ?? [];
          const next = list.map((t) =>
            t.id === id ? { ...t, ...patch } : t
          );
          return {
            byDate: { ...state.byDate, [dateISO]: next },
          };
        });
      },

      deleteTask: (dateISO, id) => {
        set((state) => {
          const list = (state.byDate[dateISO] ?? []).filter((t) => t.id !== id);
          return {
            byDate: {
              ...state.byDate,
              [dateISO]: list,
            },
          };
        });
      },

      getTasksForDate: (dateISO) => {
        return get().byDate[dateISO] ?? [];
      },

      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'todo-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ byDate: s.byDate }),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHasHydrated(true);
      },
    }
  )
);
