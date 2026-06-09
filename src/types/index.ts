// 사용자 및 캐릭터 상태 타입 정의
export interface CharacterState {
  level: number;
  xp: number;
  xpToNextLevel: number;
}

export interface UserData {
  character: CharacterState;
}

export type { RootTabParamList } from './RootTabParamList';
