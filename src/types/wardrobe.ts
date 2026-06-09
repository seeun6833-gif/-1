export type WardrobeSlot = 'hat' | 'outfit' | 'accessory' | 'background';

export const WARDROBE_SLOT_LABELS: Record<WardrobeSlot, string> = {
  hat: '모자',
  outfit: '의상',
  accessory: '액세서리',
  background: '배경',
};

export const WARDROBE_FILTER_ALL = 'all' as const;
export type WardrobeFilter = typeof WARDROBE_FILTER_ALL | WardrobeSlot;
