import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import type { WardrobeSlot } from '../../types/wardrobe';
import {
  CARD_RADIUS,
  CARD_SHADOW,
  IMAGE_ASPECT_RATIO,
  COIN_COLOR,
  GEM_COLOR,
} from './shopStyles';

export interface ShopItemModel {
  id: string;
  name: string;
  price: number;
  currency: 'coin' | 'gem';
  priceLabel?: string;
  category?: '꾸미기' | '아이템' | '충전소';
  /** 꾸미기 아이템 전용 */
  slot?: WardrobeSlot;
  icon?: ComponentProps<typeof MaterialCommunityIcons>['name'];
}

export interface ShopItemCardProps {
  item: ShopItemModel;
  onPress: () => void;
}

const ShopItemCard: React.FC<ShopItemCardProps> = ({ item, onPress }) => {
  const icon = item.currency === 'coin' ? 'cash' : 'diamond';
  const iconColor = item.currency === 'coin' ? COIN_COLOR : GEM_COLOR;
  const priceText = item.priceLabel ?? formatCurrency(item.price);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.imagePlaceholder}>
        <MaterialCommunityIcons
          name="image-outline"
          size={28}
          color="#C8C8C8"
        />
      </View>
      <Text style={styles.name} numberOfLines={2} ellipsizeMode="tail">
        {item.name}
      </Text>
      <View style={styles.priceRow}>
        {!item.priceLabel && (
          <MaterialCommunityIcons
            name={icon}
            size={14}
            color={iconColor}
            style={styles.priceIcon}
          />
        )}
        <Text style={styles.price} numberOfLines={1}>
          {priceText}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: CARD_RADIUS,
    padding: 12,
    minHeight: 160,
    ...CARD_SHADOW,
  },
  cardPressed: {
    opacity: 0.88,
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: IMAGE_ASPECT_RATIO,
    borderRadius: 10,
    backgroundColor: '#F2F2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceIcon: {
    marginRight: 4,
  },
  price: {
    fontSize: 12,
    fontWeight: '600',
    color: '#777',
  },
});

export default ShopItemCard;
