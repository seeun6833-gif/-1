import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WardrobeSlot } from '../types/wardrobe';
import { getShopItemById, isDecorationItem } from '../data/shopCatalog';

export type EquippedBySlot = Partial<Record<WardrobeSlot, string>>;

interface WardrobeState {
  ownedItemIds: string[];
  equippedBySlot: EquippedBySlot;
  _hasHydrated: boolean;
}

interface WardrobeActions {
  addOwnedItem: (itemId: string) => void;
  ownsItem: (itemId: string) => boolean;
  equipItem: (itemId: string) => void;
  unequipSlot: (slot: WardrobeSlot) => void;
  toggleEquip: (itemId: string) => void;
  setHasHydrated: (v: boolean) => void;
}

export const useWardrobeStore = create<WardrobeState & WardrobeActions>()(
  persist(
    (set, get) => ({
      ownedItemIds: [],
      equippedBySlot: {},
      _hasHydrated: false,

      addOwnedItem: (itemId) => {
        const item = getShopItemById(itemId);
        if (!item || !isDecorationItem(item)) return;
        set((state) => {
          if (state.ownedItemIds.includes(itemId)) return state;
          return { ownedItemIds: [...state.ownedItemIds, itemId] };
        });
      },

      ownsItem: (itemId) => get().ownedItemIds.includes(itemId),

      equipItem: (itemId) => {
        const item = getShopItemById(itemId);
        if (!item || !isDecorationItem(item)) return;
        if (!get().ownedItemIds.includes(itemId)) return;
        set((state) => ({
          equippedBySlot: {
            ...state.equippedBySlot,
            [item.slot]: itemId,
          },
        }));
      },

      unequipSlot: (slot) => {
        set((state) => {
          const next = { ...state.equippedBySlot };
          delete next[slot];
          return { equippedBySlot: next };
        });
      },

      toggleEquip: (itemId) => {
        const item = getShopItemById(itemId);
        if (!item || !isDecorationItem(item)) return;
        const equipped = get().equippedBySlot[item.slot];
        if (equipped === itemId) {
          get().unequipSlot(item.slot);
        } else {
          get().equipItem(itemId);
        }
      },

      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'wardrobe-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        ownedItemIds: state.ownedItemIds,
        equippedBySlot: state.equippedBySlot,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
