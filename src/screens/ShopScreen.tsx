import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCurrencyStore } from '../store/useCurrencyStore';
import CurrencyMiniHUD from '../components/shop/CurrencyMiniHUD';
import ShopCategoryTabs, { type ShopCategory } from '../components/shop/ShopCategoryTabs';
import ShopItemGrid from '../components/shop/ShopItemGrid';
import type { ShopItemModel } from '../components/shop/ShopItemCard';
import { SCREEN_PADDING } from '../components/shop/shopStyles';
import { SHOP_CATALOG } from '../data/shopCatalog';
import { purchaseShopItem } from '../services/shopPurchase';

const ShopScreen: React.FC = () => {
  const coin = useCurrencyStore((s) => s.coin);
  const gem = useCurrencyStore((s) => s.gem);

  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>('꾸미기');

  const filteredItems = useMemo(
    () => SHOP_CATALOG.filter((i) => i.category === selectedCategory),
    [selectedCategory]
  );

  const handleItemPress = (item: ShopItemModel) => {
    purchaseShopItem(item);
  };

  const listHeader = (
    <View style={[styles.header, { paddingHorizontal: SCREEN_PADDING }]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>상점</Text>
        <CurrencyMiniHUD coin={coin} gem={gem} />
      </View>
      <Text style={styles.subtitle}>
        꾸미기 아이템은 구매 후 옷장에 보관돼요
      </Text>
      <ShopCategoryTabs
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ShopItemGrid
        items={filteredItems}
        category={selectedCategory}
        onItemPress={handleItemPress}
        listHeaderComponent={listHeader}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  header: {
    paddingTop: 12,
    paddingBottom: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  subtitle: {
    fontSize: 12,
    color: '#999',
    marginBottom: 14,
    letterSpacing: -0.1,
  },
});

export default ShopScreen;
