import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  SCREEN_PADDING,
  CARD_RADIUS,
  CARD_BG,
  DIVIDER_OPACITY,
  QUICK_MENU_ICON_SIZE,
  QUICK_MENU_LABEL_SIZE,
} from './myPageStyles';

export interface QuickMenuItem {
  id: string;
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  onPress?: () => void;
}

export interface QuickMenuRowProps {
  items: QuickMenuItem[];
}

const QuickMenuRow: React.FC<QuickMenuRowProps> = ({ items }) => {
  return (
    <View style={styles.box}>
      {items.map((item, idx) => (
        <React.Fragment key={item.id}>
          {idx > 0 && <View style={styles.divider} />}
          <Pressable
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.cell,
              pressed && styles.cellPressed,
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialCommunityIcons
              name={item.icon}
              size={QUICK_MENU_ICON_SIZE}
              color="#555"
              style={styles.icon}
            />
            <Text style={styles.label} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        </React.Fragment>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: CARD_BG,
    borderRadius: CARD_RADIUS,
    marginHorizontal: SCREEN_PADDING,
    paddingVertical: 22,
    marginBottom: 24,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellPressed: {
    opacity: 0.7,
  },
  divider: {
    width: 1,
    flexShrink: 0,
    backgroundColor: `rgba(0,0,0,${DIVIDER_OPACITY})`,
  },
  icon: {
    marginBottom: 8,
  },
  label: {
    fontSize: QUICK_MENU_LABEL_SIZE,
    fontWeight: '500',
    color: '#444',
  },
});

export default QuickMenuRow;
