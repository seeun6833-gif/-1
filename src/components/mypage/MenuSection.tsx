import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MenuRow from './MenuRow';
import { SCREEN_PADDING } from './myPageStyles';

export interface MenuItem {
  id: string;
  label: string;
  onPress?: () => void;
}

export interface MenuSectionProps {
  title: string;
  items: MenuItem[];
}

const MenuSection: React.FC<MenuSectionProps> = ({ title, items }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.list}>
        {items.map((item) => (
          <MenuRow
            key={item.id}
            label={item.label}
            onPress={item.onPress}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 28,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#555',
    marginBottom: 10,
    paddingHorizontal: SCREEN_PADDING,
  },
  list: {
    // 플랫 리스트: 카드/테두리/배경 없음
  },
});

export default MenuSection;
