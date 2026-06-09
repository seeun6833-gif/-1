import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { TAB_GRID_GAP } from './shopStyles';

export type ShopCategory = '꾸미기' | '아이템' | '충전소';

const CATEGORIES: ShopCategory[] = ['꾸미기', '아이템', '충전소'];

export interface ShopCategoryTabsProps {
  selected: ShopCategory;
  onSelect: (c: ShopCategory) => void;
}

const ShopCategoryTabs: React.FC<ShopCategoryTabsProps> = ({
  selected,
  onSelect,
}) => {
  return (
    <View style={styles.container}>
      {CATEGORIES.map((cat) => {
        const isSelected = cat === selected;
        return (
          <Pressable
            key={cat}
            onPress={() => onSelect(cat)}
            style={[styles.tab, isSelected && styles.tabSelected]}
          >
            <Text
              style={[
                styles.label,
                isSelected && styles.labelSelected,
              ]}
            >
              {cat}
            </Text>
            {isSelected && <View style={styles.underline} />}
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: TAB_GRID_GAP,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginRight: 2,
    position: 'relative',
  },
  tabSelected: {},
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#999',
  },
  labelSelected: {
    fontWeight: '600',
    color: '#2D2D2D',
  },
  underline: {
    position: 'absolute',
    left: 6,
    right: 6,
    bottom: 0,
    height: 2.5,
    borderRadius: 1.5,
    backgroundColor: '#A89BFF',
  },
});

export default ShopCategoryTabs;
