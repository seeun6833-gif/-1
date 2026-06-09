import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCurrencyStore } from '../../store/useCurrencyStore';
import {
  SCREEN_PADDING,
  HUD_ICON_SIZE,
  HUD_TEXT_SIZE,
} from './myPageStyles';

const COIN_COLOR = '#B39B4D';
const GEM_COLOR = '#6BA3C4';
const GAP = 14;

export interface MyPageTopHUDProps {
  onSettingsPress?: () => void;
}

const MyPageTopHUD: React.FC<MyPageTopHUDProps> = ({
  onSettingsPress,
}) => {
  const coin = useCurrencyStore((s) => s.coin);
  const gem = useCurrencyStore((s) => s.gem);

  return (
    <View style={styles.container}>
      <View style={styles.currency}>
        <View style={styles.item}>
          <MaterialCommunityIcons
            name="cash"
            size={HUD_ICON_SIZE}
            color={COIN_COLOR}
            style={styles.icon}
          />
          <Text style={styles.amount}>{formatCurrency(coin)}</Text>
        </View>
        <View style={styles.spacer} />
        <View style={styles.item}>
          <MaterialCommunityIcons
            name="diamond"
            size={HUD_ICON_SIZE}
            color={GEM_COLOR}
            style={styles.icon}
          />
          <Text style={styles.amount}>{formatCurrency(gem)}</Text>
        </View>
      </View>
      <Pressable
        onPress={onSettingsPress}
        style={({ pressed }) => [styles.settingsBtn, pressed && styles.settingsBtnPressed]}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialCommunityIcons
          name="cog-outline"
          size={HUD_ICON_SIZE}
          color="#555"
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: 12,
  },
  currency: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 4,
  },
  amount: {
    fontSize: HUD_TEXT_SIZE,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  spacer: {
    width: GAP,
  },
  settingsBtn: {
    padding: 4,
  },
  settingsBtnPressed: {
    opacity: 0.6,
  },
});

export default MyPageTopHUD;
