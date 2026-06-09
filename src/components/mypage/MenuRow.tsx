import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SCREEN_PADDING } from './myPageStyles';

export interface MenuRowProps {
  label: string;
  onPress?: () => void;
}

const MenuRow: React.FC<MenuRowProps> = ({
  label,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && styles.rowPressed,
      ]}
      hitSlop={{ top: 12, bottom: 12, left: 0, right: 0 }}
    >
      <View style={styles.bullet} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <MaterialCommunityIcons
        name="chevron-right"
        size={20}
        color="#BBB"
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: SCREEN_PADDING,
  },
  rowPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#BBB',
    marginRight: 12,
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#2D2D2D',
  },
});

export default MenuRow;
