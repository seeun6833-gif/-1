import type { NavigatorScreenParams } from '@react-navigation/native';
import type { MyPageStackParamList } from './MyPageNavigation';

export type RootTabParamList = {
  Home: undefined;
  Diary: undefined;
  Timer: undefined;
  Shop: undefined;
  MyPage: NavigatorScreenParams<MyPageStackParamList>;
};
