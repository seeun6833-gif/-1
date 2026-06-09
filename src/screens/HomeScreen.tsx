import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Pressable,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootTabParamList } from '../types/RootTabParamList';
import type { HomeStackParamList } from '../navigation/HomeStack';
import Character from '../components/Character';
import ChatBubble from '../components/ChatBubble';
import HomeBackground from '../components/home/HomeBackground';
import LevelHud from '../components/home/LevelHud';
import CurrencyInline from '../components/home/CurrencyInline';
import QuickActionMenu, { QuickActionId } from '../components/home/QuickActionMenu';
import HomeDrawerMenu, { type DrawerMenuItem } from '../components/home/HomeDrawerMenu';
import { useProgressStore } from '../store/useProgressStore';
import { useCurrencyStore } from '../store/useCurrencyStore';
import { useChatHistoryStore } from '../store/useChatHistoryStore';
import { useGoalStore } from '../store/useGoalStore';
import { useDiaryStore } from '../store/useDiaryStore';
import { useTodoStore } from '../store/useTodoStore';
import type { ChatSession } from '../types/chat';
import {
  HUD_HEIGHT,
  HUD_SURFACE_STYLE,
  HUD_BORDER_WIDTH,
  HUD_BORDER_COLOR,
  HUD_SIDE,
  HUD_OFFSET,
  BOTTOM_GAP,
  CURRENCY_GAP,
} from '../components/home/hudStyles';
import HomeGoalsSummary from '../components/home/HomeGoalsSummary';
import CharacterNameTag from '../components/home/CharacterNameTag';
import { useCharacterProfileStore } from '../store/useCharacterProfileStore';
import { sendGroqChat, GroqChatError } from '../services/groqChat';
import type { ChatConversationMessage } from '../services/groqChat';
import { buildChatUserContextFromStores } from '../services/chatUserContext';

const HUD_ICON_SIZE = Math.floor(HUD_HEIGHT * 0.63); // 0.6~0.65

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList, 'HomeMain'>>();
  const tabNavigation = navigation.getParent<BottomTabNavigationProp<RootTabParamList>>();
  const characterImage = require('../../assets/images/character.png');
  const insets = useSafeAreaInsets();
  const TAB_BAR_HEIGHT = 72; // 하단 탭바 예상 높이 (디자인에 맞게 조정 가능)

  const hasHydrated = useProgressStore((state) => state._hasHydrated);
  const level = useProgressStore((state) => state.level);
  const coin = useCurrencyStore((s) => s.coin);
  const gem = useCurrencyStore((s) => s.gem);
   const addChatSession = useChatHistoryStore((s) => s.addSession);
  const weeklyGoals = useGoalStore((s) => s.weeklyGoals);
  const monthlyGoals = useGoalStore((s) => s.monthlyGoals);
  const diaryEntries = useDiaryStore((s) => s.entries);
  const getTasksForDate = useTodoStore((s) => s.getTasksForDate);
  const characterName = useCharacterProfileStore((s) => s.characterName);

  const [inputText, setInputText] = useState('');
  const [chatBubbleVisible, setChatBubbleVisible] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const navigateToGoalSettings = () => {
    tabNavigation?.navigate('MyPage', { screen: 'Goal' });
  };

  const drawerMenuItems: DrawerMenuItem[] = [
    { id: 'settings', label: '설정', icon: 'settings', onPress: () => Alert.alert('설정', '설정 화면 (준비 중)') },
    { id: 'help', label: '도움말', icon: 'help-circle', onPress: () => Alert.alert('도움말', '도움말 (준비 중)') },
  ];

  const handleSendMessage = async () => {
    const text = inputText.trim();
    if (text === '' || isSending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    };

    const priorConversation: ChatConversationMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.text,
    }));

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    Keyboard.dismiss();
    setIsSending(true);
    setChatMessage('');
    setChatBubbleVisible(true);

    const userContext = buildChatUserContextFromStores({
      level,
      weeklyGoals,
      monthlyGoals,
      diaryEntries,
      getTasksForDate,
    });

    try {
      const aiResponse = await sendGroqChat(
        [...priorConversation, { role: 'user', content: text }],
        {
          userContext,
          characterName: characterName.trim() || undefined,
        }
      );

      const assistantMessage: Message = {
        id: `${userMessage.id}-a`,
        role: 'assistant',
        text: aiResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setChatMessage(aiResponse);

      const startedAt = userMessage.timestamp;
      const sessionId = startedAt.getTime().toString();
      const session: ChatSession = {
        id: sessionId,
        dateISO: startedAt.toISOString(),
        messages: [
          {
            id: `${sessionId}-u`,
            role: 'user',
            content: userMessage.text,
            createdAtISO: startedAt.toISOString(),
          },
          {
            id: `${sessionId}-a`,
            role: 'assistant',
            content: aiResponse,
            createdAtISO: assistantMessage.timestamp.toISOString(),
          },
        ],
      };
      addChatSession(session);

      setTimeout(() => {
        setChatBubbleVisible(false);
      }, 8000);
    } catch (error) {
      setChatBubbleVisible(false);
      const message =
        error instanceof GroqChatError
          ? error.message
          : '네트워크 오류로 답변을 받지 못했어요. 잠시 후 다시 시도해 주세요.';
      Alert.alert('AI 연결 오류', message);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickAction = (id: QuickActionId) => {
    switch (id) {
      case 'todo':
        navigation.navigate('Todo');
        break;
      case 'wardrobe':
        navigation.navigate('Wardrobe');
        break;
      case 'friends':
        Alert.alert('친구', '친구 목록 화면은 준비 중입니다.');
        break;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <HomeBackground level={level}>
        {/* 상단 HUD: 레벨 left / 재화 left / 햄버거 right — 모두 HUD_SIDE 기준선 통일 */}
        <View
          style={[
            styles.topHudContainer,
            {
              top: HUD_OFFSET,
              left: HUD_SIDE,
              right: HUD_SIDE,
            },
          ]}
        >
          <View style={styles.topHudRow}>
            {hasHydrated ? (
              <LevelHud avatarSource={characterImage} />
            ) : (
              <View style={styles.topHudSpacer} />
            )}
            <Pressable
              onPress={() => setMenuOpen(true)}
              style={styles.hamburgerButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.topRightMenuIcon}>≡</Text>
            </Pressable>
          </View>
          <View style={styles.currencyInlineWrap}>
            <CurrencyInline coin={coin} gem={gem} />
          </View>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <View style={styles.content}>
            {/* 우측 세로 퀵 액션 메뉴 (친구 아래 작은 목표 버튼) */}
            <QuickActionMenu
              onActionPress={handleQuickAction}
              onGoalsPeekPress={() => setGoalsModalVisible(true)}
            />

            {/* 캐릭터 영역 (중앙) */}
            <View style={styles.characterSection}>
              <View
                style={[
                  styles.characterWrapper,
                  {
                    bottom: insets.bottom + TAB_BAR_HEIGHT + 24,
                  },
                ]}
              >
                {/* column-reverse: 아래→위 = 이름 → 캐릭터 → 말풍선 */}
                <CharacterNameTag />
                <Character
                  imageSource={characterImage}
                  onPress={() => {
                    // 캐릭터 터치 시 아무 동작 없음 (채팅은 입력창 사용)
                  }}
                />
                <ChatBubble
                  message={chatMessage}
                  isVisible={chatBubbleVisible}
                  isLoading={isSending && chatMessage === ''}
                />
              </View>
            </View>

            {/* 채팅 입력창 - 반투명 카드 */}
            <View style={styles.inputCard}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="메시지를 입력하세요..."
                  placeholderTextColor="#999"
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={handleSendMessage}
                  returnKeyType="send"
                  multiline={false}
                  editable={!isSending}
                />
                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    (inputText.trim() === '' || isSending) && styles.sendButtonDisabled,
                  ]}
                  onPress={handleSendMessage}
                  disabled={inputText.trim() === '' || isSending}
                >
                  <Text style={styles.sendButtonText}>{isSending ? '...' : '전송'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>

        <HomeDrawerMenu
          visible={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={drawerMenuItems}
        />

        <Modal
          visible={goalsModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setGoalsModalVisible(false)}
        >
          <View style={styles.goalsModalRoot}>
            <Pressable
              style={styles.goalsModalBackdrop}
              onPress={() => setGoalsModalVisible(false)}
              accessibilityLabel="닫기"
            />
            <View style={styles.goalsModalContent} pointerEvents="box-none">
              <View pointerEvents="auto" style={styles.goalsModalCardWrap}>
                <HomeGoalsSummary
                  onOpenSettings={() => {
                    setGoalsModalVisible(false);
                    navigateToGoalSettings();
                  }}
                />
              </View>
            </View>
          </View>
        </Modal>
      </HomeBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  headerCard: {
    backgroundColor: 'transparent', // 완전히 투명하게
    borderRadius: 20, // 레이아웃 유지용 (실제 테두리는 없음)
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 20,
    marginHorizontal: -4,
    // 그림자 및 blur 제거 – 배경 이미지 그대로 보이게
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  xpBarWrapper: {
    marginTop: 4,
  },
  topHudContainer: {
    position: 'absolute',
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingLeft: 0,
    paddingRight: 0,
    zIndex: 10,
  },
  topHudRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  currencyInlineWrap: {
    marginTop: CURRENCY_GAP,
    alignSelf: 'flex-start',
    marginLeft: 0,
  },
  topHudSpacer: {
    flex: 1,
    minWidth: 0,
  },
  hamburgerButton: {
    width: HUD_HEIGHT,
    height: HUD_HEIGHT,
    borderRadius: HUD_HEIGHT / 2,
    borderWidth: HUD_BORDER_WIDTH,
    borderColor: HUD_BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    ...HUD_SURFACE_STYLE,
  },
  topRightMenuIcon: {
    fontSize: HUD_ICON_SIZE,
    lineHeight: HUD_ICON_SIZE,
    color: '#FFFFFF',
  },
  characterSection: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    minHeight: 300,
    position: 'relative', // 캐릭터 absolute 포지셔닝 기준
  },
  characterWrapper: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'column-reverse',
    width: '100%',
    maxWidth: 320,
    zIndex: 5,
  },
  inputCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)', // 반투명 카드
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: BOTTOM_GAP,
    marginHorizontal: -4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    paddingVertical: 8,
    paddingHorizontal: 12,
    maxHeight: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 16,
  },
  sendButton: {
    backgroundColor: '#6C63FF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginLeft: 8,
    shadowColor: '#6C63FF',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  goalsModalRoot: {
    flex: 1,
  },
  goalsModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  goalsModalContent: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  goalsModalCardWrap: {
    alignSelf: 'stretch',
  },
});

export default HomeScreen;
