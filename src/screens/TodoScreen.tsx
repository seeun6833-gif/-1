import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useTodoStore } from '../store/useTodoStore';
import { TodoItem, TODO_TAGS } from '../types/todo';

const SCREEN_PADDING = 24;

const getTodayISO = () => new Date().toISOString().split('T')[0];

const TodoScreen: React.FC = () => {
  const navigation = useNavigation();
  const byDate = useTodoStore((s) => s.byDate);
  const addTask = useTodoStore((s) => s.addTask);
  const toggleTask = useTodoStore((s) => s.toggleTask);
  const _hasHydrated = useTodoStore((s) => s._hasHydrated);

  const todayISO = getTodayISO();
  const tasks = useMemo(
    () => byDate[todayISO] ?? [],
    [byDate, todayISO]
  );

  const [inputText, setInputText] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | undefined>('개인');
  const [completedExpanded, setCompletedExpanded] = useState(false);

  const activeList = tasks.filter((t) => !t.done);
  const completedList = tasks.filter((t) => t.done);

  const handleAdd = () => {
    const text = inputText.trim();
    if (!text) return;
    addTask(todayISO, text, selectedTag);
    setInputText('');
    setSelectedTag('개인');
  };

  const dateLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, []);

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
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
            hitSlop={12}
          >
            <Feather name="chevron-left" size={24} color="#555" />
          </Pressable>
          <Text style={styles.title}>오늘 할 일</Text>
        </View>

        <View style={styles.meta}>
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.count}>
            {completedList.length} / {tasks.length}
          </Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.addSection}>
            <TextInput
              style={styles.input}
              placeholder="할 일 입력"
              placeholderTextColor="#AAA"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
            />
            <View style={styles.tagRow}>
              {TODO_TAGS.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => setSelectedTag(tag)}
                  style={[
                    styles.tagChip,
                    selectedTag === tag && styles.tagChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      selectedTag === tag && styles.tagChipTextSelected,
                    ]}
                  >
                    {tag}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [
                styles.addBtn,
                pressed && styles.addBtnPressed,
                !inputText.trim() && styles.addBtnDisabled,
              ]}
              disabled={!inputText.trim()}
            >
              <Text
                style={[
                  styles.addBtnText,
                  !inputText.trim() && styles.addBtnTextDisabled,
                ]}
              >
                추가
              </Text>
            </Pressable>
          </View>

          <View style={styles.listSection}>
            {activeList.map((item) => (
              <TodoRow
                key={item.id}
                item={item}
                onToggle={() => toggleTask(todayISO, item.id)}
              />
            ))}
          </View>

          {completedList.length > 0 && (
            <View style={styles.completedSection}>
              <Pressable
                onPress={() => setCompletedExpanded((e) => !e)}
                style={({ pressed }) => [
                  styles.completedHeader,
                  pressed && styles.completedHeaderPressed,
                ]}
              >
                <Text style={styles.completedHeaderText}>
                  완료한 할 일 ({completedList.length})
                </Text>
                <Feather
                  name={completedExpanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#888"
                />
              </Pressable>
              {completedExpanded &&
                completedList.map((item) => (
                  <TodoRow
                    key={item.id}
                    item={item}
                    onToggle={() => toggleTask(todayISO, item.id)}
                  />
                ))}
            </View>
          )}

          {tasks.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>오늘 할 일을 추가해보세요</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface TodoRowProps {
  item: TodoItem;
  onToggle: () => void;
}

const TodoRow: React.FC<TodoRowProps> = ({ item, onToggle }) => {
  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        item.done && styles.rowCompleted,
        pressed && !item.done && styles.rowPressed,
      ]}
    >
      <View style={styles.checkWrap}>
        {item.done ? (
          <Feather name="check-square" size={22} color="#999" />
        ) : (
          <Feather name="square" size={22} color="#BBB" />
        )}
      </View>
      <View style={styles.rowContent}>
        <View style={styles.rowTextWrap}>
          <Text
            style={[styles.rowText, item.done && styles.rowTextDone]}
            numberOfLines={2}
          >
            {item.text}
          </Text>
        </View>
        {item.tag && (
          <View style={styles.rowTagChip}>
            <Text style={styles.rowTagText}>{item.tag}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  keyboard: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 15,
    color: '#888',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  backBtnPressed: {
    opacity: 0.7,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    letterSpacing: -0.4,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 20,
  },
  date: {
    fontSize: 14,
    color: '#777',
    letterSpacing: -0.2,
  },
  count: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 40,
  },
  addSection: {
    marginBottom: 28,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  tagChipSelected: {
    backgroundColor: 'rgba(168, 155, 255, 0.15)',
  },
  tagChipText: {
    fontSize: 13,
    color: '#666',
  },
  tagChipTextSelected: {
    color: '#5a4d8c',
    fontWeight: '500',
  },
  addBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#E8E6F0',
  },
  addBtnPressed: {
    opacity: 0.85,
  },
  addBtnDisabled: {
    opacity: 0.5,
  },
  addBtnText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#555',
  },
  addBtnTextDisabled: {
    color: '#999',
  },
  listSection: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 0,
  },
  rowCompleted: {
    opacity: 0.85,
  },
  rowPressed: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    marginHorizontal: -4,
    paddingHorizontal: 4,
    borderRadius: 10,
  },
  checkWrap: {
    marginRight: 14,
  },
  rowContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  rowTextDone: {
    color: '#999',
  },
  rowTextWrap: {
    flex: 1,
    paddingRight: 8,
  },
  rowTagChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.04)',
    marginLeft: 4,
  },
  rowTagText: {
    fontSize: 12,
    color: '#666',
  },
  completedSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  completedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  completedHeaderPressed: {
    opacity: 0.8,
  },
  completedHeaderText: {
    fontSize: 14,
    color: '#888',
  },
  empty: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#AAA',
  },
});

export default TodoScreen;
