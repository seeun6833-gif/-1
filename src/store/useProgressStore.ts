import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ProgressState {
  level: number;
  xp: number; // 0~99 범위
  lastXpGainAt: number | null; // XP 획득 시각 (timestamp)
  lastXpAmount: number; // 마지막으로 획득한 XP 양
  lastLevelUpAt: number | null; // 레벨업 시각 (timestamp)
  _hasHydrated: boolean; // hydration 완료 플래그
}

interface ProgressActions {
  addXP: (xpDelta: number) => void;
  resetProgress: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

const INITIAL_STATE: Omit<ProgressState, '_hasHydrated'> = {
  level: 1,
  xp: 0,
  lastXpGainAt: null,
  lastXpAmount: 0,
  lastLevelUpAt: null,
};

export const useProgressStore = create<ProgressState & ProgressActions>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      _hasHydrated: false,

      addXP: (xpDelta: number) => {
        set((state) => {
          let newXP = state.xp + xpDelta;
          let newLevel = state.level;
          let levelUpOccurred = false;

          // 레벨업 처리: 100xp당 level +1, xp는 0~99로 유지
          while (newXP >= 100) {
            newXP -= 100;
            newLevel += 1;
            levelUpOccurred = true;
          }

          const now = Date.now();

          return {
            level: newLevel,
            xp: newXP,
            lastXpGainAt: now,
            lastXpAmount: xpDelta,
            lastLevelUpAt: levelUpOccurred ? now : state.lastLevelUpAt,
          };
        });
      },

      resetProgress: () => {
        set({
          ...INITIAL_STATE,
          _hasHydrated: true,
        });
      },

      setHasHydrated: (hasHydrated: boolean) => {
        set({ _hasHydrated: hasHydrated });
      },
    }),
    {
      name: 'progress-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        level: state.level,
        xp: state.xp,
        lastLevelUpAt: state.lastLevelUpAt,
        // lastXpGainAt과 lastXpAmount는 애니메이션 트리거용이므로 저장하지 않음
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
