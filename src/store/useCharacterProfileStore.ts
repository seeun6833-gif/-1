import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CHARACTER_NAME_MAX = 12;

interface CharacterProfileState {
  characterName: string;
  _hasHydrated: boolean;
}

interface CharacterProfileActions {
  setCharacterName: (name: string) => void;
  setHasHydrated: (v: boolean) => void;
}

export const useCharacterProfileStore = create<
  CharacterProfileState & CharacterProfileActions
>()(
  persist(
    (set) => ({
      characterName: '',
      _hasHydrated: false,

      setCharacterName: (name) => {
        set({ characterName: name.trim().slice(0, CHARACTER_NAME_MAX) });
      },

      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'character-profile-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ characterName: state.characterName }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function getCharacterDisplayName(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : '이름 짓기';
}
