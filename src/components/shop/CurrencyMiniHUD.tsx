import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatCurrency } from '../../utils/formatCurrency';
import { COIN_COLOR, GEM_COLOR } from './shopStyles';

const ICON_SIZE = 18;
const GAP = 14;

export interface CurrencyMiniHUDProps {
  coin: number;
  gem: number;
}

/** 상점 등 라이트 배경용 미니 재화 표시. 아이콘+숫자만, 배경/테두리 없음. (Finch 톤) */
const CurrencyMiniHUD: React.FC<CurrencyMiniHUDProps> = ({ coin, gem }) => {
  return (
    <View style={styles.container}>
      <View style={styles.item}>
        <MaterialCommunityIcons
          name="cash"
          size={ICON_SIZE}
          color={COIN_COLOR}
          style={styles.icon}
        />
        <Text style={styles.amount}>{formatCurrency(coin)}</Text>
      </View>
      <View style={styles.spacer} />
      <View style={styles.item}>
        <MaterialCommunityIcons
          name="diamond"
          size={ICON_SIZE}
          color={GEM_COLOR}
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
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  spacer: {
    width: GAP,
  },
});

export default CurrencyMiniHUD;
