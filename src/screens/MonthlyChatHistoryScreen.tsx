import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MyPageStackParamList } from '../types/MyPageNavigation';
import { SCREEN_PADDING, CARD_RADIUS, CARD_BG } from '../components/mypage/myPageStyles';
import { useChatHistoryStore } from '../store/useChatHistoryStore';
import type { ChatSession } from '../types/chat';

type Nav = NativeStackNavigationProp<MyPageStackParamList, 'MonthlyChatHistory'>;

interface DailyChatSummary {
  id: string;
  dateLabel: string;
  weekdayLabel: string;
  lastTimeLabel: string;
  messagePreview: string;
  count: number;
}

const MonthlyChatHistoryScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();

  const today = useMemo(() => new Date(), []);
  const [displayedDate, setDisplayedDate] = useState(() => new Date());

  const { sessions, toggleStarredDate, isStarredDate } = useChatHistoryStore();

  const year = displayedDate.getFullYear();
  const month = displayedDate.getMonth() + 1;

  const isCurrentMonth =
    displayedDate.getFullYear() === today.getFullYear() &&
    displayedDate.getMonth() === today.getMonth();

  const goToPrevMonth = () => {
    setDisplayedDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setDisplayedDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const canGoNext = displayedDate.getFullYear() < today.getFullYear() ||
    (displayedDate.getFullYear() === today.getFullYear() && displayedDate.getMonth() < today.getMonth());

  const dailySummaries: DailyChatSummary[] = useMemo(() => {
    if (!sessions || sessions.length === 0) return [];

    const targetYear = year;
    const targetMonth = month - 1; // Date의 month는 0-based

    const byDate = new Map<string, { sessions: ChatSession[] }>();

    sessions.forEach((session) => {
      const d = new Date(session.dateISO);
      if (
        d.getFullYear() !== targetYear ||
        d.getMonth() !== targetMonth
      ) {
        return;
      }
      const key = d.toDateString();
      if (!byDate.has(key)) {
        byDate.set(key, { sessions: [] });
      }
      byDate.get(key)!.sessions.push(session);
    });

    const formatter = new Intl.DateTimeFormat('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
    });
    const timeFormatter = new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const items: DailyChatSummary[] = [];

    byDate.forEach((value, key) => {
      const baseDate = new Date(key);
      const allMessages = value.sessions.flatMap((s) => s.messages);
      if (allMessages.length === 0) return;

      const sortedMessages = [...allMessages].sort(
        (a, b) =>
          new Date(a.createdAtISO).getTime() -
          new Date(b.createdAtISO).getTime()
      );

      const lastMessage = sortedMessages[sortedMessages.length - 1];
      const firstMessage = sortedMessages[0];

      const dateParts = formatter.formatToParts(baseDate);
      const monthPart = dateParts.find((p) => p.type === 'month')?.value ?? '';
      const dayPart = dateParts.find((p) => p.type === 'day')?.value ?? '';
      const weekdayPart = dateParts.find((p) => p.type === 'weekday')?.value ?? '';

      const dateLabel = `${monthPart}월 ${dayPart}일`;
      const weekdayLabel = weekdayPart ? `(${weekdayPart})` : '';

      const lastTimeLabel = timeFormatter.format(
        new Date(lastMessage.createdAtISO)
      );

      items.push({
        id: key,
        dateLabel,
        weekdayLabel,
        lastTimeLabel,
        messagePreview: firstMessage.content,
        count: value.sessions.length,
      });
    });

    // 최신 날짜가 위로 오도록 정렬
    items.sort((a, b) => (a.id < b.id ? 1 : -1));

    return items;
  }, [sessions, year, month]);

  const hasData = dailySummaries.length > 0;

  const monthLabel = useMemo(
    () => `${year}년 ${month}월`,
    [year, month]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.backButton}>{'←'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI 월간 대화 기록</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.monthSelector}>
        <View style={styles.monthSelectorRow}>
          <Pressable
            style={({ pressed }) => [styles.monthArrow, pressed && styles.monthArrowPressed]}
            onPress={goToPrevMonth}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <MaterialCommunityIcons name="chevron-left" size={28} color="#555" />
          </Pressable>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <Pressable
            style={({ pressed }) => [
              styles.monthArrow,
              pressed && styles.monthArrowPressed,
              !canGoNext && styles.monthArrowDisabled,
            ]}
            onPress={goToNextMonth}
            disabled={!canGoNext}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <MaterialCommunityIcons
              name="chevron-right"
              size={28}
              color={canGoNext ? '#555' : '#CCC'}
            />
          </Pressable>
        </View>
        <Text style={styles.monthSubLabel}>
          {isCurrentMonth
            ? '이번 달 AI 캐릭터와의 대화 기록이에요'
            : `${year}년 ${month}월 대화 기록이에요`}
        </Text>
      </View>

      {hasData ? (
        <FlatList
          data={dailySummaries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const starred = isStarredDate(item.id);
            return (
              <View style={styles.card}>
                <TouchableOpacity
                  style={styles.cardContent}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('ChatHistoryDetail', { dateKey: item.id })
                  }
                >
                  <View style={styles.cardLeft}>
                    <Text style={styles.cardDate}>{item.dateLabel}</Text>
                    <Text style={styles.cardWeekday}>{item.weekdayLabel}</Text>
                  </View>
                  <View style={styles.cardRight}>
                    <Text style={styles.cardPreview} numberOfLines={1}>
                      {item.messagePreview}
                    </Text>
                    <Text style={styles.cardMeta}>
                      마지막 대화 {item.lastTimeLabel} · {item.count}회 대화
                    </Text>
                  </View>
                </TouchableOpacity>
                <Pressable
                  style={({ pressed }) => [styles.starButton, pressed && styles.starButtonPressed]}
                  onPress={() => toggleStarredDate(item.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialCommunityIcons
                    name={starred ? 'star' : 'star-outline'}
                    size={24}
                    color={starred ? '#F5B041' : '#CCC'}
                  />
                </Pressable>
              </View>
            );
          }}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>아직 이 달의 대화가 없어요</Text>
          <Text style={styles.emptyDesc}>
            타이머를 사용하거나 AI 상담 화면이 준비되면{'\n'}
            이곳에서 캐릭터와 나눈 대화를 모아서 볼 수 있어요.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 10,
    paddingBottom: 14,
  },
  backButton: {
    fontSize: 18,
    color: '#555',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D2D2D',
    letterSpacing: -0.3,
  },
  monthSelector: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 4,
  },
  monthSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthArrow: {
    padding: 4,
  },
  monthArrowPressed: {
    opacity: 0.6,
  },
  monthArrowDisabled: {
    opacity: 0.5,
  },
  monthLabel: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
    letterSpacing: -0.5,
  },
  monthSubLabel: {
    marginTop: 6,
    fontSize: 13,
    color: '#999',
    letterSpacing: -0.2,
  },
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 12,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: CARD_RADIUS,
    backgroundColor: CARD_BG,
    marginBottom: 10,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
  },
  starButton: {
    padding: 8,
    marginLeft: 4,
  },
  starButtonPressed: {
    opacity: 0.7,
  },
  cardLeft: {
    width: 72,
    marginRight: 12,
    justifyContent: 'center',
  },
  cardDate: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  cardWeekday: {
    marginTop: 2,
    fontSize: 12,
    color: '#AAA',
  },
  cardRight: {
    flex: 1,
    justifyContent: 'center',
  },
  cardPreview: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default MonthlyChatHistoryScreen;

