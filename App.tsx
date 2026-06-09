import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { CharacterProvider } from './src/context/CharacterContext';
import { HomeStackScreen } from './src/navigation/HomeStack';
import DiaryScreen from './src/screens/DiaryScreen';
import TimerScreen from './src/screens/TimerScreen';
import ShopScreen from './src/screens/ShopScreen';
import { MyPageStackScreen } from './src/navigation/MyPageStack';
import type { RootTabParamList } from './src/types/RootTabParamList';

export type { RootTabParamList } from './src/types/RootTabParamList';

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <CharacterProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Tab.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: '#A89BFF',
              tabBarInactiveTintColor: '#999',
              tabBarStyle: {
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: '#E5E5E5',
                height: 60,
                paddingBottom: 8,
                paddingTop: 8,
              },
              tabBarLabelStyle: {
                fontSize: 12,
                fontWeight: '500',
              },
            }}
          >
            <Tab.Screen
              name="Home"
              component={HomeStackScreen}
              options={{
                tabBarLabel: '홈',
                tabBarIcon: ({ color, size }) => (
                  <Feather name="home" size={size || 24} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Diary"
              component={DiaryScreen}
              options={{
                tabBarLabel: '다이어리',
                tabBarIcon: ({ color, size }) => (
                  <Feather name="book-open" size={size || 24} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Timer"
              component={TimerScreen}
              options={{
                tabBarLabel: '타이머',
                tabBarIcon: ({ color, size }) => (
                  <Feather name="clock" size={size || 24} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Shop"
              component={ShopScreen}
              options={{
                tabBarLabel: '상점',
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons
                    name="storefront-outline"
                    size={size || 24}
                    color={color}
                  />
                ),
              }}
            />
            <Tab.Screen
              name="MyPage"
              component={MyPageStackScreen}
              options={{
                tabBarLabel: '마이페이지',
                tabBarIcon: ({ color, size }) => (
                  <Feather name="user" size={size || 24} color={color} />
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </CharacterProvider>
    </SafeAreaProvider>
  );
}
