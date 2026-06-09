import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useMemoStore } from '../store/useMemoStore';
import { MemoEntry, getMemoTag } from '../types/memo';
import type { MyPageStackParamList } from '../types/MyPageNavigation';
import {
  MEMO_BG,
  MEMO_CARD_RADIUS,
  MEMO_CARD_BG,
  MEMO_SCREEN_PADDING,
  MEMO_DATE_COLOR,
  MEMO_PREVIEW_COLOR,
  MEMO_PURPLE,
} from '../components/memo/memoStyles';

type Nav = NativeStackNavigationProp<MyPageStackParamList, 'MemoList'>;

const MemoListScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const list = useMemoStore((s) => s.list);
  const _hasHydrated = useMemoStore((s) => s._hasHydrated);

  const sortedList = useMemo(
    () => [...list].sort((a, b) => new Date(b.createdAtISO).getTime() - new Date(a.createdAtISO).getTime()),
    [list]
  );

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    return `${y}.${m < 10 ? '0' : ''}${m}.${day < 10 ? '0' : ''}${day}`;
  };

  const preview = (entry: MemoEntry) => {
    const raw = (entry.title ? entry.title + '\n' : '') + entry.content;
    const one = raw.replace(/\n/g, ' ').trim();
    return one.length > 60 ? one.slice(0, 60) + '…' : one;
  };

  if (!_hasHydrated) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>로딩 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={styles.title}>메모</Text>
      </View>

      <FlatList
        data={sortedList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 88 + insets.bottom },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>메모를 추가해보세요</Text>
          </View>
        }
        renderItem={({ item }) => {
          const tagInfo = getMemoTag(item.tag);
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => navigation.navigate('MemoWrite', { memoId: item.id })}
            >
              <View style={styles.cardTop}>
                <View style={[styles.tagDot, { backgroundColor: tagInfo.color }]} />
                <Text style={styles.cardDate}>{formatDate(item.updatedAtISO ?? item.createdAtISO)}</Text>
              </View>
              <Text style={styles.cardPreview} numberOfLines={2}>
                {preview(item) || '내용 없음'}
              </Text>
            </Pressable>
          );
        }}
      />

      <Pressable
        style={({ pressed }) => [
          styles.fab,
          { right: MEMO_SCREEN_PADDING + 4, bottom: 24 + insets.bottom },
          pressed && styles.fabPressed,
        ]}
        onPress={() => navigation.navigate('MemoWrite', {})}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: MEMO_BG,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 15,
    color: MEMO_DATE_COLOR,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: MEMO_SCREEN_PADDING,
    paddingVertical: 14,
  },
  backBtn: {
    padding: 4,
    marginRight: 10,
  },
  backBtnPressed: {
    opacity: 0.7,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  listContent: {
    paddingHorizontal: MEMO_SCREEN_PADDING,
    paddingTop: 8,
  },
  card: {
    backgroundColor: MEMO_CARD_BG,
    borderRadius: MEMO_CARD_RADIUS,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  cardPressed: {
    opacity: 0.92,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  cardDate: {
    fontSize: 12,
    color: MEMO_DATE_COLOR,
  },
  cardPreview: {
    fontSize: 15,
    color: MEMO_PREVIEW_COLOR,
    lineHeight: 22,
  },
  empty: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: MEMO_DATE_COLOR,
  },
  fab: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: MEMO_PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: {
    opacity: 0.9,
  },
});

export default MemoListScreen;
