import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import type { MyPageStackParamList } from '../types/MyPageNavigation';
import {
  SCREEN_PADDING,
  CARD_RADIUS,
  CARD_BG,
} from '../components/mypage/myPageStyles';
import AchievementCard from '../components/mypage/AchievementCard';
import { useProgressStore } from '../store/useProgressStore';
import { useDiaryStore } from '../store/useDiaryStore';
import { useMemoStore } from '../store/useMemoStore';
import { useChatHistoryStore } from '../store/useChatHistoryStore';
import { useSessionsStore } from '../store/useSessionsStore';
import { useGoalStore } from '../store/useGoalStore';
import { useTodoStore } from '../store/useTodoStore';
import { useCharacterProfileStore } from '../store/useCharacterProfileStore';
import {
  gatherAchievementStats,
  buildAchievementViewModels,
} from '../services/achievementProgress';
import {
  ACHIEVEMENT_CATEGORY_LABELS,
  type AchievementCategory,
} from '../types/achievement';

type Nav = NativeStackNavigationProp<MyPageStackParamList, 'Achievement'>;

const CATEGORY_ORDER: AchievementCategory[] = [
  'growth',
  'study',
  'record',
  'goal',
  'connect',
];

const CATEGORY_HINTS: Record<AchievementCategory, string> = {
  growth: '레벨업하며 함께 성장해요',
  study: '타이머로 쌓은 공부 기록',
  record: '다이어리와 메모로 남긴 마음',
  goal: '세운 목표를 하나씩 이뤄요',
  connect: 'AI 친구와의 대화와 추억',
};

const AchievementScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();

  const level = useProgressStore((s) => s.level);
  const diaryEntries = useDiaryStore((s) => s.entries);
  const memos = useMemoStore((s) => s.list);
  const chatSessions = useChatHistoryStore((s) => s.sessions);
  const starredDateKeys = useChatHistoryStore((s) => s.starredDateKeys);
  const studySessions = useSessionsStore((s) => s.sessions);
  const weeklyGoals = useGoalStore((s) => s.weeklyGoals);
  const monthlyGoals = useGoalStore((s) => s.monthlyGoals);
  const todoByDate = useTodoStore((s) => s.byDate);
  const characterName = useCharacterProfileStore((s) => s.characterName);

  const hydrated =
    useProgressStore((s) => s._hasHydrated) &&
    useDiaryStore((s) => s._hasHydrated) &&
    useMemoStore((s) => s._hasHydrated) &&
    useChatHistoryStore((s) => s._hasHydrated) &&
    useSessionsStore((s) => s._hasHydrated) &&
    useGoalStore((s) => s._hasHydrated) &&
    useTodoStore((s) => s._hasHydrated) &&
    useCharacterProfileStore((s) => s._hasHydrated);

  const { achievements, unlockedCount, totalCount, overallProgress } = useMemo(() => {
    const stats = gatherAchievementStats({
      level,
      diaryEntries,
      memos,
      chatSessions,
      studySessions,
      weeklyGoals,
      monthlyGoals,
      todoByDate,
      characterName,
      starredDateKeys,
    });
    const list = buildAchievementViewModels(stats);
    const unlocked = list.filter((a) => a.unlocked).length;
    return {
      achievements: list,
      unlockedCount: unlocked,
      totalCount: list.length,
      overallProgress: list.length > 0 ? unlocked / list.length : 0,
    };
  }, [
    level,
    diaryEntries,
    memos,
    chatSessions,
    studySessions,
    weeklyGoals,
    monthlyGoals,
    todoByDate,
    characterName,
    starredDateKeys,
  ]);

  const byCategory = useMemo(() => {
    const map = new Map<AchievementCategory, typeof achievements>();
    CATEGORY_ORDER.forEach((cat) => map.set(cat, []));
    achievements.forEach((a) => {
      map.get(a.category)?.push(a);
    });
    return map;
  }, [achievements]);

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>업적 불러오는 중...</Text>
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
        <Text style={styles.headerTitle}>업적</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 28 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={styles.trophyWrap}>
              <MaterialCommunityIcons name="trophy" size={28} color="#FFD93D" />
            </View>
            <View style={styles.summaryTextBlock}>
              <Text style={styles.summaryTitle}>나의 업적</Text>
              <Text style={styles.summaryCount}>
                {unlockedCount}
                <Text style={styles.summaryCountMuted}> / {totalCount} 달성</Text>
              </Text>
            </View>
          </View>
          <View style={styles.summaryTrack}>
            <View
              style={[
                styles.summaryFill,
                { width: `${Math.round(overallProgress * 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.summaryHint}>
            공부·기록·목표·대화를 하면 하나씩 열려요
          </Text>
        </View>

        {CATEGORY_ORDER.map((category) => {
          const items = byCategory.get(category) ?? [];
          const catUnlocked = items.filter((i) => i.unlocked).length;
          return (
            <View key={category} style={styles.section}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionTitle}>
                    {ACHIEVEMENT_CATEGORY_LABELS[category]}
                  </Text>
                  <Text style={styles.sectionHint}>{CATEGORY_HINTS[category]}</Text>
                </View>
                <Text style={styles.sectionCount}>
                  {catUnlocked}/{items.length}
                </Text>
              </View>
              <View style={styles.cardList}>
                {items.map((item) => (
                  <AchievementCard key={item.id} item={item} />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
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
  headerTitle: {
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 4,
    gap: 22,
  },
  summaryCard: {
    backgroundColor: CARD_BG,
    borderRadius: CARD_RADIUS,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(168, 155, 255, 0.25)',
    shadowColor: '#A89BFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  trophyWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 217, 61, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTextBlock: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    marginBottom: 2,
  },
  summaryCount: {
    fontSize: 26,
    fontWeight: '800',
    color: '#222',
    letterSpacing: -0.5,
  },
  summaryCountMuted: {
    fontSize: 16,
    fontWeight: '600',
    color: '#AAA',
  },
  summaryTrack: {
    marginTop: 14,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(168, 155, 255, 0.15)',
    overflow: 'hidden',
  },
  summaryFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#A89BFF',
  },
  summaryHint: {
    marginTop: 10,
    fontSize: 12,
    color: '#999',
    lineHeight: 17,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#333',
    letterSpacing: -0.3,
  },
  sectionHint: {
    marginTop: 2,
    fontSize: 11,
    color: '#AAA',
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A89BFF',
  },
  cardList: {
    gap: 10,
  },
});

export default AchievementScreen;
