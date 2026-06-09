import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/** 1,000+ → 1.2K, 1,000,000+ → 1.2M */
function formatCurrency(value: number): string {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return m % 1 === 0 ? `${m}M` : `${m.toFixed(1)}M`;
  }
  if (value >= 1_000) {
    const k = value / 1_000;
    return k % 1 === 0 ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(value);
}

const ICON_SIZE = 19;
const GAP = 16; // 14~18px

export interface CurrencyInlineProps {
  coin: number;
  gem: number;
}

const CurrencyInline: React.FC<CurrencyInlineProps> = ({ coin, gem }) => {
  return (
    <View style={styles.container}>
      <View style={styles.item}>
        <MaterialCommunityIcons
          name="cash"
          size={ICON_SIZE}
          color="#E8C547"
          style={styles.icon}
        />
        <Text style={styles.amount}>{formatCurrency(coin)}</Text>
      </View>
      <View style={styles.spacer} />
      <View style={styles.item}>
        <MaterialCommunityIcons
          name="diamond"
          size={ICON_SIZE}
          color="#7DD3FC"
          style={styles.icon}
        />
        <Text style={styles.amount}>{formatCurrency(gem)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 4,
  },
  amount: {
    fontSize: 17,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.95)',
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  spacer: {
    width: GAP,
  },
});

export default CurrencyInline;
