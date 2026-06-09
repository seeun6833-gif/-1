import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type AchievementCategory =
  | 'growth'
  | 'study'
  | 'record'
  | 'goal'
  | 'connect';

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  growth: '성장',
  study: '공부',
  record: '기록',
  goal: '목표',
  connect: '소통',
};

export interface AchievementStats {
  level: number;
  diaryCount: number;
  memoCount: number;
  chatSessionCount: number;
  studySessionCount: number;
  studyTotalMinutes: number;
  longestStudySessionMin: number;
  committedGoalCount: number;
  goalsCompletedCount: number;
  todosCompletedCount: number;
  characterNameSet: boolean;
  starredChatDays: number;
}

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  accent: string;
  target: number;
  getValue: (stats: AchievementStats) => number;
}

export interface AchievementViewModel extends AchievementDef {
  current: number;
  progress: number;
  unlocked: boolean;
}
