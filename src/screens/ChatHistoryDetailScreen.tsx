import React, { useMemo } from 'react';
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
import { useRoute, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MyPageStackParamList } from '../types/MyPageNavigation';
import { SCREEN_PADDING, CARD_BG } from '../components/mypage/myPageStyles';
import { useChatHistoryStore } from '../store/useChatHistoryStore';

type Nav = NativeStackNavigationProp<MyPageStackParamList, 'ChatHistoryDetail'>;

type Route = {
  key: string;
  name: 'ChatHistoryDetail';
  params: { dateKey: string };
};

interface MessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timeLabel: string;
}

const ChatHistoryDetailScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { dateKey } = route.params;
  const { sessions, toggleStarredDate, isStarredDate } = useChatHistoryStore();
  const starred = isStarredDate(dateKey);

  const baseDate = useMemo(() => new Date(dateKey), [dateKey]);

  const headerDateLabel = useMemo(() => {
    const formatter = new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
    return formatter.format(baseDate);
  }, [baseDate]);

  const messages: MessageItem[] = useMemo(() => {
    const sameDaySessions = sessions.filter((s) => {
      const d = new Date(s.dateISO);
      return d.toDateString() === dateKey;
    });

    const all = sameDaySessions.flatMap((s) => s.messages);

    const timeFormatter = new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    return all
      .slice()
      .sort(
        (a, b) =>
          new Date(a.createdAtISO).getTime() -
          new Date(b.createdAtISO).getTime()
      )
      .map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        timeLabel: timeFormatter.format(new Date(m.createdAtISO)),
      }));
  }, [sessions, dateKey]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.backButton}>{'←'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>대화 상세</Text>
        <Pressable
          style={({ pressed }) => [styles.starButton, pressed && styles.starButtonPressed]}
          onPress={() => toggleStarredDate(dateKey)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons
            name={starred ? 'star' : 'star-outline'}
            size={24}
            color={starred ? '#F5B041' : '#999'}
          />
        </Pressable>
      </View>

      <View style={styles.headerDateWrapper}>
        <Text style={styles.headerDate}>{headerDateLabel}</Text>
        <Text style={styles.headerSub}>
          이 날 AI 캐릭터와 나눈 모든 대화예요.
        </Text>
      </View>

      {messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>이 날 저장된 대화가 없어요.</Text>
        </View>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isUser = item.role === 'user';
            return (
              <View
                style={[
                  styles.messageRow,
                  isUser ? styles.messageRowUser : styles.messageRowAssistant,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    isUser ? styles.bubbleUser : styles.bubbleAssistant,
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleText,
                      isUser
                        ? styles.bubbleTextUser
                        : styles.bubbleTextAssistant,
                    ]}
                  >
                    {item.content}
                  </Text>
                  <Text
                    style={[
                      styles.timeLabel,
                      isUser ? styles.timeLabelUser : styles.timeLabelAssistant,
                    ]}
                  >
                    {item.timeLabel}
                  </Text>
                </View>
              </View>
            );
          }}
        />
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
  starButton: {
    padding: 4,
  },
  starButtonPressed: {
    opacity: 0.7,
  },
  headerDateWrapper: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 8,
  },
  headerDate: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  headerSub: {
    marginTop: 4,
    fontSize: 13,
    color: '#999',
  },
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 24,
  },
  messageRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: CARD_BG,
  },
  bubbleUser: {
    backgroundColor: '#A89BFF',
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: CARD_BG,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTextUser: {
    color: '#FFFFFF',
  },
  bubbleTextAssistant: {
    color: '#333333',
  },
  timeLabel: {
    marginTop: 4,
    fontSize: 11,
  },
  timeLabelUser: {
    color: 'rgba(255,255,255,0.8)',
  },
  timeLabelAssistant: {
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});

export default ChatHistoryDetailScreen;

