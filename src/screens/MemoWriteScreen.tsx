import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useMemoStore } from '../store/useMemoStore';
import { MemoTagId, MEMO_TAG_OPTIONS } from '../types/memo';
import type { MyPageStackParamList } from '../types/MyPageNavigation';
import {
  MEMO_BG,
  MEMO_SCREEN_PADDING,
  MEMO_DATE_COLOR,
  MEMO_PREVIEW_COLOR,
  MEMO_PURPLE,
  MEMO_PURPLE_TINT,
} from '../components/memo/memoStyles';

type Nav = NativeStackNavigationProp<MyPageStackParamList, 'MemoWrite'>;
type Route = RouteProp<MyPageStackParamList, 'MemoWrite'>;

const MemoWriteScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const memoId = route.params?.memoId;

  const add = useMemoStore((s) => s.add);
  const update = useMemoStore((s) => s.update);
  const remove = useMemoStore((s) => s.remove);
  const getById = useMemoStore((s) => s.getById);

  const entry = memoId ? getById(memoId) : undefined;

  const [title, setTitle] = useState(entry?.title ?? '');
  const [content, setContent] = useState(entry?.content ?? '');
  const [tag, setTag] = useState<MemoTagId>(entry?.tag ?? 'thought');

  useEffect(() => {
    if (entry) {
      setTitle(entry.title ?? '');
      setContent(entry.content ?? '');
      setTag(entry.tag);
    }
  }, [memoId, entry?.id]);

  const hasChange =
    (entry?.title ?? '') !== title ||
    (entry?.content ?? '') !== content ||
    (entry?.tag ?? 'thought') !== tag;
  const canSave = content.trim().length > 0 && (hasChange || !entry);

  const handleSave = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    if (entry) {
      update(entry.id, { title: title.trim() || undefined, content: trimmed, tag });
    } else {
      add({ title: title.trim() || undefined, content: trimmed, tag });
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!entry) return;
    Alert.alert(
      '메모 삭제',
      '이 메모를 삭제할까요?',
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: () => {
          remove(entry.id);
          navigation.goBack();
        }},
      ]
    );
  };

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
            style={({ pressed }) => [styles.headerBtn, pressed && styles.headerBtnPressed]}
            hitSlop={12}
          >
            <Feather name="x" size={24} color={MEMO_PREVIEW_COLOR} />
          </Pressable>
          <Text style={styles.headerTitle}>메모</Text>
          <View style={styles.headerRight}>
            {entry && (
              <Pressable
                onPress={handleDelete}
                style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
                hitSlop={12}
              >
                <Feather name="trash-2" size={20} color={MEMO_PREVIEW_COLOR} />
              </Pressable>
            )}
            <Pressable
              onPress={handleSave}
              disabled={!canSave}
              style={({ pressed }) => [
                styles.saveBtn,
                !canSave && styles.saveBtnDisabled,
                pressed && canSave && styles.saveBtnPressed,
              ]}
            >
              <Text style={[styles.saveBtnText, !canSave && styles.saveBtnTextDisabled]}>
                저장
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TextInput
            style={styles.titleInput}
            placeholder="제목 (선택)"
            placeholderTextColor={MEMO_DATE_COLOR}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />

          <View style={styles.tagSection}>
            {MEMO_TAG_OPTIONS.map((opt) => (
              <TagChip
                key={opt.id}
                label={opt.label}
                icon={opt.icon}
                color={opt.color}
                selected={tag === opt.id}
                onPress={() => setTag(opt.id)}
              />
            ))}
          </View>

          <TextInput
            style={styles.bodyInput}
            placeholder="메모를 입력하세요…"
            placeholderTextColor={MEMO_DATE_COLOR}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface TagChipProps {
  label: string;
  icon: string;
  color: string;
  selected: boolean;
  onPress: () => void;
}

const TagChip: React.FC<TagChipProps> = ({ label, icon, color, selected, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(scaleAnim, {
      toValue: selected ? 1.05 : 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  }, [selected, scaleAnim]);
  return (
    <Pressable onPress={onPress}>
      <Animated.View
        style={[
          styles.tagChip,
          selected && { backgroundColor: MEMO_PURPLE_TINT },
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.tagIcon}>{icon}</Text>
        <Text style={[styles.tagLabel, selected && styles.tagLabelSelected]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: MEMO_BG,
  },
  keyboard: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: MEMO_SCREEN_PADDING,
    paddingVertical: 14,
  },
  headerBtn: {
    padding: 4,
    minWidth: 36,
  },
  headerBtnPressed: {
    opacity: 0.7,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnPressed: {
    opacity: 0.85,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: MEMO_PURPLE,
  },
  saveBtnTextDisabled: {
    color: MEMO_DATE_COLOR,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: MEMO_SCREEN_PADDING,
    paddingBottom: 40,
  },
  titleInput: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
  },
  tagSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  tagIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  tagLabel: {
    fontSize: 14,
    color: MEMO_PREVIEW_COLOR,
  },
  tagLabelSelected: {
    color: MEMO_PURPLE,
    fontWeight: '500',
  },
  bodyInput: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#333',
    minHeight: 200,
    textAlignVertical: 'top',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteBtn: {
    padding: 6,
  },
  deleteBtnPressed: {
    opacity: 0.7,
  },
});

export default MemoWriteScreen;
