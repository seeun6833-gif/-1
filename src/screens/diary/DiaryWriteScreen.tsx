import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import MoodGrid from '../../components/diary/MoodGrid';
import MoodFace from '../../components/diary/MoodFace';
import { DiaryEntry, Mood, MOOD_INFO } from '../../types/diary';
import { DiaryStackParamList } from '../DiaryScreen';
import { useProgressStore } from '../../store/useProgressStore';
import { useDiaryStore } from '../../store/useDiaryStore';
import {
  DIARY_BG,
  DIARY_PURPLE,
  DIARY_DATE_COLOR,
  DIARY_PREVIEW_COLOR,
} from '../../components/diary/diaryStyles';

type DiaryWriteScreenRouteProp = RouteProp<DiaryStackParamList, 'DiaryWrite'>;
type DiaryWriteScreenNavigationProp = NativeStackNavigationProp<
  DiaryStackParamList,
  'DiaryWrite'
>;

interface DiaryWriteScreenProps {
  entry?: DiaryEntry;
  mode?: 'view' | 'edit';
  onSave: (entry: DiaryEntry) => void;
  navigation: DiaryWriteScreenNavigationProp;
}

const DiaryWriteScreen: React.FC<DiaryWriteScreenProps> = ({
  entry,
  mode = 'edit',
  onSave,
  navigation,
}) => {
  const route = useRoute<DiaryWriteScreenRouteProp>();
  const date = route.params?.date || entry?.dateISO || new Date().toISOString().split('T')[0];

  const [selectedMood, setSelectedMood] = useState<Mood>(
    entry?.mood || 'normal'
  );
  const [content, setContent] = useState(entry?.content || '');
  const [isSaving, setIsSaving] = useState(false);

  const { addXP } = useProgressStore();
  const { addEntry, updateEntry, deleteEntry, getEntryById } = useDiaryStore();
  const isViewMode = mode === 'view' && !!entry;
  const isEditing = !!entry && !isViewMode;

  const handleSave = async () => {
    if (!selectedMood) {
      alert('기분을 선택해주세요');
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const isNewEntry = !entry?.id || !getEntryById(entry.id);

      const diaryEntry: DiaryEntry = {
        id: entry?.id || Date.now().toString(),
        dateISO: date,
        mood: selectedMood,
        content: content.trim(),
        createdAtISO: entry?.createdAtISO || now,
        updatedAtISO: now,
      };

      if (isNewEntry) {
        addEntry(diaryEntry);
        addXP(8);
      } else {
        updateEntry(entry.id, diaryEntry);
        addXP(2);
      }

      onSave(diaryEntry);
      navigation.goBack();
    } catch (error) {
      console.error('일기 저장 중 오류:', error);
      alert('일기 저장에 실패했습니다.');
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!entry) return;
    Alert.alert(
      '일기 삭제',
      '이 일기를 삭제할까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            deleteEntry(entry.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleEditFromView = () => {
    if (!entry) return;
    navigation.replace('DiaryWrite', {
      date: entry.dateISO,
      entryId: entry.id,
      mode: 'edit',
    });
  };

  const dateObj = new Date(date);
  const dateStr = `${dateObj.getFullYear()}년 ${
    dateObj.getMonth() + 1
  }월 ${dateObj.getDate()}일`;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]}
          >
            <Feather name="x" size={24} color={DIARY_PREVIEW_COLOR} />
          </Pressable>
          <Text style={styles.headerDate}>{dateStr}</Text>
          <View style={styles.headerRight}>
            {(isViewMode || isEditing) && (
              <Pressable
                onPress={handleDelete}
                style={({ pressed }) => [styles.trashButton, pressed && styles.buttonPressed]}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <MaterialCommunityIcons
                  name="delete-outline"
                  size={22}
                  color={DIARY_PREVIEW_COLOR}
                />
              </Pressable>
            )}
            {isViewMode ? (
              <Pressable
                onPress={handleEditFromView}
                style={({ pressed }) => [styles.editButton, pressed && styles.buttonPressed]}
              >
                <Text style={styles.editButtonText}>수정</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={handleSave}
                disabled={!selectedMood || isSaving}
                style={({ pressed }) => [
                  styles.saveButton,
                  (!selectedMood || isSaving) && styles.saveButtonDisabled,
                  pressed && selectedMood && !isSaving && styles.saveButtonPressed,
                ]}
              >
                <Text
                  style={[
                    styles.saveButtonText,
                    (!selectedMood || isSaving) && styles.saveButtonTextDisabled,
                  ]}
                >
                  {isSaving ? '저장 중...' : '저장'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {isViewMode ? (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>기분</Text>
                <View style={styles.viewMoodRow}>
                  <MoodFace mood={entry!.mood} size={40} />
                  <Text style={styles.viewMoodLabel}>
                    {MOOD_INFO[entry!.mood].label}
                  </Text>
                </View>
              </View>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>일기</Text>
                <Text style={styles.viewContent}>
                  {entry!.content.trim() || '내용 없음'}
                </Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>기분 선택</Text>
                <Text style={styles.sectionSubtitle}>
                  오늘의 기분을 선택해주세요.
                </Text>
                <MoodGrid
                  selectedMood={selectedMood}
                  onSelectMood={setSelectedMood}
                />
              </View>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>일기 입력</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="이곳을 터치해주세요."
                  placeholderTextColor={DIARY_DATE_COLOR}
                  value={content}
                  onChangeText={setContent}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DIARY_BG,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: DIARY_BG,
  },
  backButton: {
    padding: 8,
    borderRadius: 14,
    backgroundColor: 'transparent',
  },
  buttonPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  headerDate: {
    fontSize: 16,
    fontWeight: '600',
    color: DIARY_PREVIEW_COLOR,
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  trashButton: {
    padding: 8,
    borderRadius: 14,
    backgroundColor: 'transparent',
  },
  editButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: DIARY_PURPLE,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  saveButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: DIARY_PURPLE,
  },
  saveButtonPressed: {
    opacity: 0.88,
  },
  saveButtonDisabled: {
    backgroundColor: 'rgba(168,155,255,0.25)',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  saveButtonTextDisabled: {
    color: 'rgba(255,255,255,0.7)',
  },
  scroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingTop: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: DIARY_PREVIEW_COLOR,
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: DIARY_DATE_COLOR,
    marginBottom: 18,
    letterSpacing: -0.2,
  },
  textInput: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 18,
    padding: 20,
    fontSize: 16,
    color: DIARY_PREVIEW_COLOR,
    minHeight: 220,
    textAlignVertical: 'top',
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: -0.25,
  },
  viewMoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  viewMoodLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: DIARY_PREVIEW_COLOR,
    letterSpacing: -0.2,
  },
  viewContent: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 18,
    padding: 20,
    fontSize: 16,
    color: DIARY_PREVIEW_COLOR,
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: -0.25,
  },
});

export default DiaryWriteScreen;
