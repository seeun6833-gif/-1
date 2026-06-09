import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyPageScreen from '../screens/MyPageScreen';
import MemoListScreen from '../screens/MemoListScreen';
import MemoWriteScreen from '../screens/MemoWriteScreen';
import MonthlyChatHistoryScreen from '../screens/MonthlyChatHistoryScreen';
import ChatHistoryDetailScreen from '../screens/ChatHistoryDetailScreen';
import GoalScreen from '../screens/GoalScreen';
import AchievementScreen from '../screens/AchievementScreen';
import type { MyPageStackParamList } from '../types/MyPageNavigation';

export type { MyPageStackParamList } from '../types/MyPageNavigation';

const Stack = createNativeStackNavigator<MyPageStackParamList>();

export function MyPageStackScreen() {
  return (
    <Stack.Navigator
      initialRouteName="MyPageMain"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="MyPageMain" component={MyPageScreen} />
      <Stack.Screen name="MemoList" component={MemoListScreen} />
      <Stack.Screen name="MemoWrite" component={MemoWriteScreen} />
      <Stack.Screen name="MonthlyChatHistory" component={MonthlyChatHistoryScreen} />
      <Stack.Screen name="ChatHistoryDetail" component={ChatHistoryDetailScreen} />
      <Stack.Screen name="Goal" component={GoalScreen} />
      <Stack.Screen name="Achievement" component={AchievementScreen} />
    </Stack.Navigator>
  );
}
