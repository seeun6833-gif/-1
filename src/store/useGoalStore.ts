import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GoalPeriod, UserGoal } from '../types/goal';

export const GOAL_LIMITS = { weekly: 5, monthly: 7 } as const;

interface GoalState {
  weeklyGoals: UserGoal[];
  monthlyGoals: UserGoal[];
  _hasHydrated: boolean;
}

interface GoalActions {
  addGoal: (period: GoalPeriod) => void;
  updateGoal: (period: GoalPeriod, id: string, text: string) => void;
  removeGoal: (period: GoalPeriod, id: string) => void;
  replaceGoals: (weeklyGoals: UserGoal[], monthlyGoals: UserGoal[]) => void;
  setWeeklyGoals: (weeklyGoals: UserGoal[]) => void;
  setMonthlyGoals: (monthlyGoals: UserGoal[]) => void;
  setHasHydrated: (v: boolean) => void;
}

type PersistedGoalSlice = Partial<GoalState> & { goals?: UserGoal[] };

function normalizePersisted(payload: PersistedGoalSlice | undefined): Pick<GoalState, 'weeklyGoals' | 'monthlyGoals'> {
  if (!payload) {
    return { weeklyGoals: [], monthlyGoals: [] };
  }
  if (Array.isArray(payload.weeklyGoals) && Array.isArray(payload.monthlyGoals)) {
    return { weeklyGoals: payload.weeklyGoals, monthlyGoals: payload.monthlyGoals };
  }
  const legacyGoals = payload.goals;
  return {
    weeklyGoals: [],
    monthlyGoals: Array.isArray(legacyGoals) ? legacyGoals : [],
  };
}

export const useGoalStore = create<GoalState & GoalActions>()(
  persist(
    (set, get) => ({
      weeklyGoals: [],
      monthlyGoals: [],
      _hasHydrated: false,

      addGoal: (period) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const item: UserGoal = { id, text: '' };
        if (period === 'weekly') {
          if (get().weeklyGoals.length >= GOAL_LIMITS.weekly) return;
          set((s) => ({ weeklyGoals: [...s.weeklyGoals, item] }));
        } else {
          if (get().monthlyGoals.length >= GOAL_LIMITS.monthly) return;
          set((s) => ({ monthlyGoals: [...s.monthlyGoals, item] }));
        }
      },

      updateGoal: (period, id, text) => {
        if (period === 'weekly') {
          set((s) => ({
            weeklyGoals: s.weeklyGoals.map((g) => (g.id === id ? { ...g, text } : g)),
          }));
        } else {
          set((s) => ({
            monthlyGoals: s.monthlyGoals.map((g) => (g.id === id ? { ...g, text } : g)),
          }));
        }
      },

      removeGoal: (period, id) => {
        if (period === 'weekly') {
          set((s) => ({ weeklyGoals: s.weeklyGoals.filter((g) => g.id !== id) }));
        } else {
          set((s) => ({ monthlyGoals: s.monthlyGoals.filter((g) => g.id !== id) }));
        }
      },

      replaceGoals: (weeklyGoals, monthlyGoals) => {
        set({
          weeklyGoals: weeklyGoals.map((g) => ({ ...g })),
          monthlyGoals: monthlyGoals.map((g) => ({ ...g })),
        });
      },

      setWeeklyGoals: (weeklyGoals) => {
        set({ weeklyGoals: weeklyGoals.map((g) => ({ ...g })) });
      },

      setMonthlyGoals: (monthlyGoals) => {
        set({ monthlyGoals: monthlyGoals.map((g) => ({ ...g })) });
      },

      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'goal-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        weeklyGoals: s.weeklyGoals,
        monthlyGoals: s.monthlyGoals,
      }),
      merge: (persisted, currentState) => {
        const normalized = normalizePersisted(persisted as PersistedGoalSlice | undefined);
        return {
          ...currentState,
          weeklyGoals: normalized.weeklyGoals,
          monthlyGoals: normalized.monthlyGoals,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) state.setHasHydrated(true);
      },
    }
  )
);
