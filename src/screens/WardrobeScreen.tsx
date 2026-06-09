import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import type { HomeStackParamList } from '../navigation/HomeStack';
import type { RootTabParamList } from '../types/RootTabParamList';
import { SCREEN_PADDING, CARD_RADIUS } from '../components/mypage/myPageStyles';
import { CARD_GAP } from '../components/shop/shopStyles';
import WardrobeItemCard from '../components/wardrobe/WardrobeItemCard';
import { useWardrobeStore } from '../store/useWardrobeStore';
import { getCharacterDisplayName, useCharacterProfileStore } from '../store/useCharacterProfileStore';
import {
  getDecorationItems,
  getShopItemById,
  isDecorationItem,
  type DecorationCatalogItem,
} from '../data/shopCatalog';
import {
  WARDROBE_FILTER_ALL,
  WARDROBE_SLOT_LABELS,
  type WardrobeFilter,
  type WardrobeSlot,
} from '../types/wardrobe';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Wardrobe'>;

const FILTERS: { id: WardrobeFilter; label: string }[] = [
  { id: WARDROBE_FILTER_ALL, label: '전체' },
  { id: 'hat', label: WARDROBE_SLOT_LABELS.hat },
  { id: 'outfit', label: WARDROBE_SLOT_LABELS.outfit },
  { id: 'accessory', label: WARDROBE_SLOT_LABELS.accessory },
  { id: 'background', label: WARDROBE_SLOT_LABELS.background },
];

const WardrobeScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const tabNavigation = navigation.getParent<BottomTabNavigationProp<RootTabParamList>>();
  const insets = useSafeAreaInsets();
  const characterImage = require('../../assets/images/character.png');

  const ownedItemIds = useWardrobeStore((s) => s.ownedItemIds);
  const equippedBySlot = useWardrobeStore((s) => s.equippedBySlot);
  const toggleEquip = useWardrobeStore((s) => s.toggleEquip);
  const hasHydrated = useWardrobeStore((s) => s._hasHydrated);
  const characterName = useCharacterProfileStore((s) => s.characterName);

  const [filter, setFilter] = useState<WardrobeFilter>(WARDROBE_FILTER_ALL);

  const ownedItems = useMemo(() => {
    return ownedItemIds
      .map((id) => getShopItemById(id))
      .filter((item): item is DecorationCatalogItem => !!item && isDecorationItem(item));
  }, [ownedItemIds]);

  const filteredItems = useMemo(() => {
    if (filter === WARDROBE_FILTER_ALL) return ownedItems;
    return ownedItems.filter((item) => item.slot === filter);
  }, [ownedItems, filter]);

  const equippedItems = useMemo(() => {
    return (Object.entries(equippedBySlot) as [WardrobeSlot, string][])
      .map(([, id]) => getShopItemById(id))
      .filter((item): item is DecorationCatalogItem => !!item && isDecorationItem(item));
  }, [equippedBySlot]);

  const displayName = getCharacterDisplayName(characterName);

  if (!hasHydrated) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>옷장 불러오는 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const listHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.previewCard}>
        <View style={styles.previewTop}>
          <View style={styles.previewAvatarWrap}>
            <Image source={characterImage} style={styles.previewAvatar} resizeMode="contain" />
          </View>
          <View style={styles.previewInfo}>
            <Text style={styles.previewLabel}>착용 미리보기</Text>
            <Text style={styles.previewName}>{displayName}</Text>
            {equippedItems.length > 0 ? (
              <View style={styles.equippedChips}>
                {equippedItems.map((item) => (
                  <View key={item.id} style={styles.chip}>
                    <MaterialCommunityIcons
                      name={item.icon}
                      size={14}
                      color="#A89BFF"
                    />
                    <Text style={styles.chipText} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.previewEmpty}>아직 착용한 아이템이 없어요</Text>
            )}
          </View>
        </View>
        <Text style={styles.previewHint}>
          아이템을 탭하면 착용·해제할 수 있어요. 같은 종류는 하나만 착용돼요.
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((f) => {
          const selected = filter === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[styles.filterChip, selected && styles.filterChipSelected]}
            >
              <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.sectionTitle}>
        보관함 {filteredItems.length > 0 ? `· ${filteredItems.length}개` : ''}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
          hitSlop={12}
        >
          <Feather name="chevron-left" size={24} color="#555" />
        </Pressable>
        <Text style={styles.title}>옷장</Text>
        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 24 + insets.bottom },
          filteredItems.length === 0 && styles.listContentEmpty,
        ]}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          ownedItems.length === 0 ? (
            <View style={styles.empty}>
              <MaterialCommunityIcons
                name="hanger"
                size={40}
                color="#D0CCE8"
                style={styles.emptyIcon}
              />
              <Text style={styles.emptyTitle}>보관된 꾸미기 아이템이 없어요</Text>
              <Text style={styles.emptyText}>
                상점에서 산 모자·의상·액세서리·배경이{'\n'}여기에 자동으로 보관돼요.
              </Text>
              <Pressable
                style={({ pressed }) => [styles.shopButton, pressed && styles.shopButtonPressed]}
                onPress={() => tabNavigation?.navigate('Shop')}
              >
                <MaterialCommunityIcons name="storefront-outline" size={18} color="#FFF" />
                <Text style={styles.shopButtonText}>상점에서 구매하기</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>이 카테고리에 아이템이 없어요</Text>
              <Text style={styles.emptyText}>다른 필터를 선택해 보세요.</Text>
            </View>
          )
        }
        renderItem={({ item }) => {
          const equipped = equippedBySlot[item.slot] === item.id;
          return (
            <View style={styles.cell}>
              <WardrobeItemCard
                item={item}
                equipped={equipped}
                onPress={() => toggleEquip(item.id)}
              />
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#999',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  backBtnPressed: {
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.3,
  },
  headerSpacer: {
    width: 40,
  },
  headerBlock: {
    paddingBottom: 8,
  },
  previewCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: CARD_RADIUS,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(168, 155, 255, 0.2)',
    shadowColor: '#A89BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  previewTop: {
    flexDirection: 'row',
    gap: 14,
  },
  previewAvatarWrap: {
    width: 88,
    height: 88,
    borderRadius: 16,
    backgroundColor: '#F4F2EF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewAvatar: {
    width: 76,
    height: 76,
  },
  previewInfo: {
    flex: 1,
    minWidth: 0,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A89BFF',
    marginBottom: 2,
  },
  previewName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#222',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  equippedChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(168, 155, 255, 0.12)',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    flexShrink: 1,
  },
  previewEmpty: {
    fontSize: 13,
    color: '#AAA',
    lineHeight: 18,
  },
  previewHint: {
    marginTop: 12,
    fontSize: 11,
    color: '#BBB',
    lineHeight: 16,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  filterChipSelected: {
    backgroundColor: 'rgba(168, 155, 255, 0.18)',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
  },
  filterTextSelected: {
    color: '#6C63FF',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#333',
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  row: {
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },
  cell: {
    flex: 1,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#444',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  shopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#A89BFF',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
  shopButtonPressed: {
    opacity: 0.9,
  },
  shopButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },
});

export default WardrobeScreen;
