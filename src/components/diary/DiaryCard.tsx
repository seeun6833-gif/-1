import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { DiaryEntry } from '../../types/diary';
import MoodFace from './MoodFace';
import {
  DIARY_CARD_BG,
  DIARY_CARD_SHADOW,
  DIARY_DATE_COLOR,
  DIARY_PREVIEW_COLOR,
} from './diaryStyles';

interface DiaryCardProps {
  entry: DiaryEntry;
  onPress: () => void;
}

const DiaryCard: React.FC<DiaryCardProps> = ({ entry, onPress }) => {
  const date = new Date(entry.dateISO);
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][date.getDay()];
  const dateStr = `${date.getFullYear()}년 ${String(date.getMonth() + 1).padStart(2, '0')}월 ${String(date.getDate()).padStart(2, '0')}일 ${weekday}`;

  const preview = entry.content.split('\n')[0].trim();
  const displayPreview = preview.length > 40 ? preview.substring(0, 40) + '...' : preview;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <Text style={styles.date}>{dateStr}</Text>
      <View style={styles.contentRow}>
        <View style={styles.moodFaceWrap}>
          <MoodFace mood={entry.mood} size={28} />
        </View>
        <Text style={styles.preview} numberOfLines={1}>
          {displayPreview || '내용 없음'}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: DIARY_CARD_BG,
    borderRadius: 18,
    marginBottom: 24,
    paddingVertical: 18,
    paddingHorizontal: 20,
    ...DIARY_CARD_SHADOW,
  },
  cardPressed: {
    opacity: 0.92,
  },
  date: {
    fontSize: 13,
    fontWeight: '400',
    color: DIARY_DATE_COLOR,
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodFaceWrap: {
    marginRight: 14,
  },
  preview: {
    flex: 1,
    fontSize: 15,
    color: DIARY_PREVIEW_COLOR,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: -0.25,
  },
});

export default DiaryCard;
