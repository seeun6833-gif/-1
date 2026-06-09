import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import DiaryCard from '../../components/diary/DiaryCard';
import { DiaryEntry } from '../../types/diary';
import { DiaryStackParamList } from '../DiaryScreen';
import { DIARY_BG, DIARY_PURPLE, DIARY_DATE_COLOR } from '../../components/diary/diaryStyles';

type DiaryListScreenNavigationProp = NativeStackNavigationProp<
  DiaryStackParamList,
  'DiaryList'
>;

interface DiaryListScreenProps {
  entries: DiaryEntry[];
  navigation: DiaryListScreenNavigationProp;
}

const DiaryListScreen: React.FC<DiaryListScreenProps> = ({
  entries,
  navigation,
}) => {
  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>일기목록</Text>
        <View style={styles.headerButtons}>
          <Pressable
            style={({ pressed }) => [styles.headerButton, pressed && styles.headerButtonPressed]}
            onPress={() => navigation.navigate('DiaryCalendar')}
          >
            <Feather name="calendar" size={20} color={DIARY_PURPLE} />
            <Text style={styles.headerButtonText}>달력</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.writeButton, pressed && styles.writeButtonPressed]}
            onPress={() =>
              navigation.navigate('DiaryWrite', {
                date: new Date().toISOString().split('T')[0],
              })
            }
          >
            <Feather name="plus" size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={sortedEntries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DiaryCard
            entry={item}
            onPress={() =>
              navigation.navigate('DiaryWrite', {
                date: item.dateISO,
                entryId: item.id,
                mode: 'view',
              })
            }
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>작성된 일기가 없습니다</Text>
            <Text style={styles.emptySubtext}>새로운 일기를 작성해보세요</Text>
          </View>
        }
      />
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
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#44403C',
    letterSpacing: -0.5,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'transparent',
  },
  headerButtonPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  headerButtonText: {
    fontSize: 14,
    color: DIARY_PURPLE,
    fontWeight: '600',
    marginLeft: 6,
    letterSpacing: -0.2,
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
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 120,
  },
  emptyText: {
    fontSize: 16,
    color: DIARY_DATE_COLOR,
    marginBottom: 8,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#C7C2BC',
    fontWeight: '400',
  },
});

export default DiaryListScreen;
