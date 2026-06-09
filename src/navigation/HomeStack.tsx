import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import TodoScreen from '../screens/TodoScreen';
import WardrobeScreen from '../screens/WardrobeScreen';

export type HomeStackParamList = {
  HomeMain: undefined;
  Todo: undefined;
  Wardrobe: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackScreen() {
  return (
    <Stack.Navigator
      initialRouteName="HomeMain"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="Todo" component={TodoScreen} />
      <Stack.Screen name="Wardrobe" component={WardrobeScreen} />
    </Stack.Navigator>
  );
}
