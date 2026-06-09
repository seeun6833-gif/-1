import React from 'react';
import { StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import MyPageTopHUD from '../components/mypage/MyPageTopHUD';
import ProfileRow from '../components/mypage/ProfileRow';
import QuickMenuRow, { type QuickMenuItem } from '../components/mypage/QuickMenuRow';
import MenuSection, { type MenuItem } from '../components/mypage/MenuSection';
import type { MyPageStackParamList } from '../types/MyPageNavigation';

const MyPageScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MyPageStackParamList, 'MyPageMain'>>();

  const quickMenus: QuickMenuItem[] = [
    {
      id: 'memo',
      label: '메모',
      icon: 'note-text-outline',
      onPress: () => navigation.navigate('MemoList'),
    },
    {
      id: 'goal',
      label: '목표',
      icon: 'target',
      onPress: () => navigation.navigate('Goal'),
    },
    {
      id: 'item',
      label: '아이템 보관함',
      icon: 'archive-outline',
      onPress: () => Alert.alert('아이템 보관함', '아이템 보관함 (준비 중)'),
    },
    {
      id: 'achievement',
      label: '업적',
      icon: 'trophy-outline',
      onPress: () => navigation.navigate('Achievement'),
    },
  ];

  const eventMenus: MenuItem[] = [
    { id: 'e1', label: '이벤트 1', onPress: () => Alert.alert('이벤트 1', '준비 중') },
    { id: 'e2', label: '이벤트 2', onPress: () => Alert.alert('이벤트 2', '준비 중') },
    { id: 'e3', label: '이벤트 3', onPress: () => Alert.alert('이벤트 3', '준비 중') },
    { id: 'e4', label: '이벤트 4', onPress: () => Alert.alert('이벤트 4', '준비 중') },
  ];

  const etcMenus: MenuItem[] = [
    {
      id: 'monthly',
      label: '월간 기록',
      onPress: () => navigation.navigate('MonthlyChatHistory'),
    },
    { id: 'etc2', label: '기타2', onPress: () => Alert.alert('기타2', '준비 중') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 24 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <MyPageTopHUD onSettingsPress={() => Alert.alert('설정', '설정 화면 (준비 중)')} />
        <ProfileRow
          nickname="닉네임."
          onPress={() => Alert.alert('프로필', '프로필 편집/상세 (준비 중)')}
        />
        <QuickMenuRow items={quickMenus} />
        <MenuSection title="이벤트" items={eventMenus} />
        <MenuSection title="기타" items={etcMenus} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
  },
});

export default MyPageScreen;
