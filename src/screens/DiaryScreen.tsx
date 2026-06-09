import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { useDiaryStore } from '../store/useDiaryStore';
import DiaryListScreen from './diary/DiaryListScreen';
import DiaryCalendarScreen from './diary/DiaryCalendarScreen';
import DiaryWriteScreen from './diary/DiaryWriteScreen';
import { DiaryEntry } from '../types/diary';
import { DIARY_BG, DIARY_PURPLE, DIARY_DATE_COLOR } from '../components/diary/diaryStyles';

export type DiaryStackParamList = {
  DiaryList: undefined;
  DiaryCalendar: undefined;
  DiaryWrite: { date?: string; entryId?: string; mode?: 'view' | 'edit' };
};

const Stack = createNativeStackNavigator<DiaryStackParamList>();

const DiaryScreen: React.FC = () => {
  const { entries, addEntry, updateEntry, getEntryById, getEntriesByDate, _hasHydrated } = useDiaryStore();

  // DiaryWriteScreen에서 이미 addEntry/updateEntry와 XP 지급을 처리하므로
  // onSave는 선택적으로 호출됩니다 (필요시 추가 처리를 위해 유지)
  const handleSaveEntry = (entry: DiaryEntry) => {
    // DiaryWriteScreen에서 이미 저장되었으므로 여기서는 추가 처리 없음
    // 필요시 추가 로직을 여기에 추가할 수 있습니다
  };

  // Hydration 체크
  if (!_hasHydrated) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={DIARY_PURPLE} />
        <Text style={styles.loadingText}>데이터 로딩 중...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName="DiaryList"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DiaryList">
        {(props) => (
          <DiaryListScreen
            {...props}
            entries={entries}
            navigation={props.navigation}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="DiaryCalendar">
        {(props) => (
          <DiaryCalendarScreen
            {...props}
            entries={entries}
            navigation={props.navigation}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="DiaryWrite">
        {(props) => {
          const date = props.route.params?.date;
          const entryId = props.route.params?.entryId;
          const mode = props.route.params?.mode ?? 'edit';
          const entry = entryId
            ? getEntryById(entryId)
            : date
            ? getEntriesByDate(date)[0]
            : undefined;

          return (
            <DiaryWriteScreen
              {...props}
              entry={entry}
              mode={mode}
              onSave={handleSaveEntry}
              navigation={props.navigation}
            />
          );
        }}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: DIARY_BG,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: DIARY_DATE_COLOR,
  },
});

export default DiaryScreen;
