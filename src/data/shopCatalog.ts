import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ShopItemModel } from '../components/shop/ShopItemCard';
import type { WardrobeSlot } from '../types/wardrobe';

export type DecorationIcon = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface DecorationCatalogItem extends ShopItemModel {
  category: '꾸미기';
  slot: WardrobeSlot;
  icon: DecorationIcon;
}

export const SHOP_CATALOG: ShopItemModel[] = [
  {
    id: 'd1',
    name: '겨울 모자',
    price: 50,
    currency: 'coin',
    category: '꾸미기',
    slot: 'hat',
    icon: 'hat-fedora',
  },
  {
    id: 'd2',
    name: '크리스마스 배경',
    price: 120,
    currency: 'coin',
    category: '꾸미기',
    slot: 'background',
    icon: 'pine-tree',
  },
  {
    id: 'd3',
    name: '파자마',
    price: 80,
    currency: 'gem',
    category: '꾸미기',
    slot: 'outfit',
    icon: 'tshirt-crew',
  },
  {
    id: 'd4',
    name: '눈사람 액세서리',
    price: 65,
    currency: 'coin',
    category: '꾸미기',
    slot: 'accessory',
    icon: 'snowman',
  },
  {
    id: 'd5',
    name: '겨울 스카프',
    price: 95,
    currency: 'coin',
    category: '꾸미기',
    slot: 'accessory',
    icon: 'ribbon',
  },
  {
    id: 'd6',
    name: '루돌프 모자',
    price: 150,
    currency: 'gem',
    category: '꾸미기',
    slot: 'hat',
    icon: 'bell-outline',
  },
  { id: 'i1', name: '경험치 부스터', price: 30, currency: 'coin', category: '아이템' },
  { id: 'i2', name: '포션', price: 45, currency: 'coin', category: '아이템' },
  { id: 'i3', name: '행운의 부적', price: 100, currency: 'gem', category: '아이템' },
  { id: 'i4', name: '빠른 완료 티켓', price: 60, currency: 'coin', category: '아이템' },
  { id: 'i5', name: '프리미엄 패스', price: 200, currency: 'gem', category: '아이템' },
  { id: 'i6', name: '재미 꾸러미', price: 75, currency: 'coin', category: '아이템' },
  {
    id: 'c1',
    name: '100 젬',
    price: 100,
    currency: 'gem',
    priceLabel: '₩1,100',
    category: '충전소',
  },
  {
    id: 'c2',
    name: '500 젬',
    price: 500,
    currency: 'gem',
    priceLabel: '₩5,500',
    category: '충전소',
  },
  {
    id: 'c3',
    name: '1000 젬',
    price: 1000,
    currency: 'gem',
    priceLabel: '₩11,000',
    category: '충전소',
  },
];

export function getShopItemById(id: string): ShopItemModel | undefined {
  return SHOP_CATALOG.find((item) => item.id === id);
}

export function isDecorationItem(
  item: ShopItemModel
): item is DecorationCatalogItem {
  return item.category === '꾸미기' && 'slot' in item && 'icon' in item;
}

export function getDecorationItems(): DecorationCatalogItem[] {
  return SHOP_CATALOG.filter(isDecorationItem);
}
