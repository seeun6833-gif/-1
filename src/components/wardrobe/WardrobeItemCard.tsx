import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { DecorationCatalogItem } from '../../data/shopCatalog';
import { WARDROBE_SLOT_LABELS } from '../../types/wardrobe';
import { CARD_RADIUS, CARD_SHADOW } from '../shop/shopStyles';

export interface WardrobeItemCardProps {
  item: DecorationCatalogItem;
  equipped: boolean;
  onPress: () => void;
}

const WardrobeItemCard: React.FC<WardrobeItemCardProps> = ({
  item,
  equipped,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        equipped && styles.cardEquipped,
        pressed && styles.cardPressed,
      ]}
    >
      {equipped ? (
        <View style={styles.equippedBadge}>
          <MaterialCommunityIcons name="check" size={12} color="#FFF" />
        </View>
      ) : null}
      <View style={[styles.iconWrap, equipped && styles.iconWrapEquipped]}>
        <MaterialCommunityIcons
          name={item.icon}
          size={28}
          color={equipped ? '#A89BFF' : '#8A8A8A'}
        />
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.slot}>{WARDROBE_SLOT_LABELS[item.slot]}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: CARD_RADIUS,
    padding: 12,
    minHeight: 140,
    borderWidth: 1,
    borderColor: 'transparent',
    ...CARD_SHADOW,
  },
  cardEquipped: {
    borderColor: 'rgba(168, 155, 255, 0.55)',
    backgroundColor: 'rgba(168, 155, 255, 0.08)',
  },
  cardPressed: {
    opacity: 0.9,
  },
  equippedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#A89BFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  iconWrap: {
    width: '100%',
    aspectRatio: 1.15,
    borderRadius: 12,
    backgroundColor: '#F4F2EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconWrapEquipped: {
    backgroundColor: 'rgba(168, 155, 255, 0.15)',
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D2D2D',
    letterSpacing: -0.2,
  },
  slot: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '600',
    color: '#AAA',
  },
});

export default WardrobeItemCard;
