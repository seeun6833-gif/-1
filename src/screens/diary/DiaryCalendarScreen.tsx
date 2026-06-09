import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { DiaryEntry, MOOD_INFO } from '../../types/diary';
import MoodFace from '../../components/diary/MoodFace';
import { DiaryStackParamList } from '../DiaryScreen';
import {
  DIARY_BG,
  DIARY_PURPLE,
  DIARY_PURPLE_TINT,
  DIARY_DATE_COLOR,
  DIARY_PREVIEW_COLOR,
} from '../../components/diary/diaryStyles';

type DiaryCalendarScreenNavigationProp = NativeStackNavigationProp<
  DiaryStackParamList,
  'DiaryCalendar'
>;

interface DiaryCalendarScreenProps {
  entries: DiaryEntry[];
  navigation: DiaryCalendarScreenNavigationProp;
}

const DiaryCalendarScreen: React.FC<DiaryCalendarScreenProps> = ({
  entries,
  navigation,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const entriesByDate = useMemo(() => {
    const map = new Map<string, DiaryEntry>();
    entries.forEach((entry) => map.set(entry.dateISO, entry));
    return map;
  }, [entries]);

  const selectedEntry = entriesByDate.get(selectedDate);
  const todayStr = new Date().toISOString().split('T')[0];

  const goToPreviousMonth = () =>
    setCurrentDate(new Date(year, month - 1, 1));
  const goToNextMonth = () =>
    setCurrentDate(new Date(year, month + 1, 1));

  const handleDateSelect = (day: number) => {
    const date = new Date(year, month, day);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const renderCalendar = () => {
    const calendarDays = [];

    for (let i = 0; i < startingDayOfWeek; i++) {
      calendarDays.push(<View key={`empty-${i}`} style={styles.calendarDay} />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      const entry = entriesByDate.get(dateStr);
      const isSelected = selectedDate === dateStr;
      const isToday = dateStr === todayStr;

      calendarDays.push(
        <Pressable
          key={day}
          style={styles.calendarDay}
          onPress={() => handleDateSelect(day)}
        >
          {isSelected && <View style={styles.selectedCircle} />}
          <Text
            style={[
              styles.dayText,
              isSelected && styles.selectedDayText,
              isToday && !isSelected && styles.todayText,
            ]}
          >
            {day}
          </Text>
          <View style={styles.dotsRow}>
            {isToday && !isSelected && <View style={styles.todayDot} />}
            {entry && (
              <View
                style={[
                  styles.entryDotInner,
                  { backgroundColor: MOOD_INFO[entry.mood].color },
                ]}
              />
            )}
          </View>
        </Pressable>
      );
    }

    return calendarDays;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]}
        >
          <Feather name="chevron-left" size={24} color="#78716C" />
        </Pressable>
        <View style={styles.monthNavigation}>
          <Pressable
            onPress={goToPreviousMonth}
            style={({ pressed }) => [styles.monthButton, pressed && styles.buttonPressed]}
          >
            <Feather name="chevron-left" size={20} color="#A8A29E" />
          </Pressable>
          <Text style={styles.monthText}>
            {year}년 {month + 1}월
          </Text>
          <Pressable
            onPress={goToNextMonth}
            style={({ pressed }) => [styles.monthButton, pressed && styles.buttonPressed]}
          >
            <Feather name="chevron-right" size={20} color="#A8A29E" />
          </Pressable>
        </View>
        <Pressable
          style={({ pressed }) => [styles.writeButton, pressed && styles.writeButtonPressed]}
          onPress={() =>
            navigation.navigate('DiaryWrite', { date: selectedDate })
          }
        >
          <Feather name="plus" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.weekDays}>
        {['일', '월', '화', '수', '목', '금', '토'].map((day, index) => (
          <View key={day} style={styles.weekDay}>
            <Text
              style={[
                styles.weekDayText,
                index === 0 && styles.sundayText,
                index === 6 && styles.saturdayText,
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.calendarContainer}>
        <View style={styles.calendarGrid}>{renderCalendar()}</View>
      </ScrollView>

      {selectedEntry && (
        <Pressable
          style={({ pressed }) => [
            styles.summarySection,
            pressed && styles.summarySectionPressed,
          ]}
          onPress={() =>
            navigation.navigate('DiaryWrite', {
              date: selectedEntry.dateISO,
              entryId: selectedEntry.id,
              mode: 'view',
            })
          }
        >
          <View style={styles.summaryRow}>
            <View style={styles.summaryMoodFaceWrap}>
              <MoodFace mood={selectedEntry.mood} size={32} />
            </View>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryDate}>
                {new Date(selectedEntry.dateISO).toLocaleDateString('ko-KR', {
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
              <Text style={styles.summaryPreview} numberOfLines={1}>
                {selectedEntry.content.split('\n')[0].trim() || '내용 없음'}
              </Text>
            </View>
          </View>
        </Pressable>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DIARY_BG,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    backgroundColor: DIARY_BG,
  },
  backButton: {
    padding: 8,
    borderRadius: 14,
    backgroundColor: 'transparent',
  },
  monthButton: {
    padding: 6,
    borderRadius: 10,
  },
  buttonPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  monthNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '600',
    color: DIARY_PREVIEW_COLOR,
    marginHorizontal: 16,
    minWidth: 100,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  writeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: DIARY_PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  writeButtonPressed: {
    opacity: 0.88,
  },
  weekDays: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: DIARY_BG,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '500',
    color: DIARY_DATE_COLOR,
    letterSpacing: -0.2,
  },
  sundayText: {
    color: '#F4A6A6',
  },
  saturdayText: {
    color: '#A6C8F4',
  },
  calendarContainer: {
    flex: 1,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 24,
    paddingTop: 16,
  },
  calendarDay: {
    width: '14.28%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  selectedCircle: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: DIARY_PURPLE_TINT,
    zIndex: 0,
  },
  dayText: {
    fontSize: 14,
    color: DIARY_DATE_COLOR,
    fontWeight: '400',
    letterSpacing: -0.2,
    zIndex: 1,
    textAlign: 'center',
  },
  selectedDayText: {
    color: DIARY_PURPLE,
    fontWeight: '600',
  },
  todayText: {
    color: DIARY_PREVIEW_COLOR,
    fontWeight: '500',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    zIndex: 1,
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: DIARY_PURPLE,
  },
  entryDotInner: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  summarySection: {
    marginHorizontal: 24,
    marginTop: 20,
    marginBottom: 32,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  summarySectionPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryMoodFaceWrap: {
    marginRight: 14,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryDate: {
    fontSize: 13,
    fontWeight: '500',
    color: DIARY_DATE_COLOR,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  summaryPreview: {
    fontSize: 15,
    color: DIARY_PREVIEW_COLOR,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: -0.25,
  },
});

export default DiaryCalendarScreen;
