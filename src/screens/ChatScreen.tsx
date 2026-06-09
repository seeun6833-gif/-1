import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useChatHistoryStore } from '../store/useChatHistoryStore';
import type { ChatSession } from '../types/chat';

const ChatScreen: React.FC = () => {
  const navigation = useNavigation();
  const addSession = useChatHistoryStore((s) => s.addSession);

  const handleMockSaveSession = () => {
    const now = new Date();
    const session: ChatSession = {
      id: now.getTime().toString(),
      dateISO: now.toISOString(),
      messages: [
        {
          id: `${now.getTime()}-u`,
          role: 'user',
          content: '요즘 너무 바빠서 조금 지치는 것 같아요.',
          createdAtISO: now.toISOString(),
        },
        {
          id: `${now.getTime()}-a`,
          role: 'assistant',
          content: '많이 바쁘셨겠어요. 어떤 점이 가장 힘들게 느껴지나요?',
          createdAtISO: now.toISOString(),
        },
      ],
    };

    addSession(session);
    Alert.alert('저장 완료', '예시 대화가 월간 기록에 저장되었어요.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI 상담</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.content}>
        <Text style={styles.placeholderText}>
          AI 채팅 화면{'\n'}
          (추후 구현 예정)
        </Text>
        <TouchableOpacity
          style={styles.mockButton}
          onPress={handleMockSaveSession}
        >
          <Text style={styles.mockButtonText}>예시 대화 저장하기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    fontSize: 16,
    color: '#6C63FF',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  mockButton: {
    marginTop: 24,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#A89BFF',
  },
  mockButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ChatScreen;
