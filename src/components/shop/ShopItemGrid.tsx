import React from 'react';
import { FlatList, StyleSheet, View, Alert } from 'react-native';
import ShopItemCard, { type ShopItemModel } from './ShopItemCard';
import type { ShopCategory } from './ShopCategoryTabs';
import {
  SCREEN_PADDING,
  CARD_GAP,
  LIST_BOTTOM_PADDING,
} from './shopStyles';

export interface ShopItemGridProps {
  items: ShopItemModel[];
  category: ShopCategory;
  onItemPress?: (item: ShopItemModel) => void;
  /** 상단 고정: 제목, 재화, 카테고리 탭 등 */
  listHeaderComponent?: React.ReactElement | null;
}

const ShopItemGrid: React.FC<ShopItemGridProps> = ({
  items,
  category,
  onItemPress,
  listHeaderComponent,
}) => {
  const handlePress = (item: ShopItemModel) => {
    if (onItemPress) {
      onItemPress(item);
      return;
    }
    if (category === '충전소') {
      Alert.alert('충전', `${item.name} 구매 (결제 연동 예정)`);
    } else {
      const priceStr = item.priceLabel ?? `${item.price} ${item.currency === 'coin' ? '코인' : '젬'}`;
      Alert.alert('구매 / 상세', `${item.name} — ${priceStr} (준비 중)`);
    }
  };

  const renderItem = ({ item }: { item: ShopItemModel }) => (
    <View style={styles.cell}>
      <ShopItemCard item={item} onPress={() => handlePress(item)} />
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(i) => i.id}
      renderItem={renderItem}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      ListHeaderComponent={listHeaderComponent}
      showsVerticalScrollIndicator={false}
      style={styles.flatList}
    />
  );
};

const styles = StyleSheet.create({
  flatList: {
    flex: 1,
  },
  list: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 0,
    paddingBottom: LIST_BOTTOM_PADDING,
  },
  row: {
    flexDirection: 'row',
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },
  cell: {
    flex: 1,
  },
});

export default ShopItemGrid;
