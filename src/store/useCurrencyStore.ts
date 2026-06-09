import { create } from 'zustand';

interface CurrencyState {
  coin: number;
  gem: number;
}

interface CurrencyActions {
  addCoin: (amount: number) => void;
  addGem: (amount: number) => void;
  spendCoin: (amount: number) => boolean;
  spendGem: (amount: number) => boolean;
  setCoin: (value: number) => void;
  setGem: (value: number) => void;
}

const initialState: CurrencyState = {
  coin: 0,
  gem: 0,
};

export const useCurrencyStore = create<CurrencyState & CurrencyActions>()((set) => ({
  ...initialState,
  addCoin: (amount) => set((s) => ({ coin: Math.max(0, s.coin + amount) })),
  addGem: (amount) => set((s) => ({ gem: Math.max(0, s.gem + amount) })),
  spendCoin: (amount) => {
    const { coin } = useCurrencyStore.getState();
    if (coin < amount) return false;
    set({ coin: coin - amount });
    return true;
  },
  spendGem: (amount) => {
    const { gem } = useCurrencyStore.getState();
    if (gem < amount) return false;
    set({ gem: gem - amount });
    return true;
  },
  setCoin: (value) => set({ coin: Math.max(0, value) }),
  setGem: (value) => set({ gem: Math.max(0, value) }),
}));
