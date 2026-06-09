import type { DiaryEntry } from '../types/diary';
import type { UserGoal } from '../types/goal';
import { normalizeGoal } from '../types/goal';
import type { MemoEntry } from '../types/memo';
import type { TodoItem } from '../types/todo';
import type { ChatSession } from '../types/chat';
import type { StudySession } from '../types/timer';
import type { AchievementDef, AchievementStats, AchievementViewModel } from '../types/achievement';
import { ACHIEVEMENT_DEFINITIONS } from '../data/achievements';

function committedGoals(goals: UserGoal[]): UserGoal[] {
  return goals.filter((g) => {
    const n = normalizeGoal(g);
    return n.isDraft !== true && n.text.trim().length > 0;
  });
}

function countTodosCompleted(byDate: Record<string, TodoItem[]>): number {
  return Object.values(byDate).reduce(
    (sum, list) => sum + list.filter((t) => t.done).length,
    0
  );
}

export function gatherAchievementStats(deps: {
  level: number;
  diaryEntries: DiaryEntry[];
  memos: MemoEntry[];
  chatSessions: ChatSession[];
  studySessions: StudySession[];
  weeklyGoals: UserGoal[];
  monthlyGoals: UserGoal[];
  todoByDate: Record<string, TodoItem[]>;
  characterName: string;
  starredDateKeys: string[];
}): AchievementStats {
  const weekly = committedGoals(deps.weeklyGoals);
  const monthly = committedGoals(deps.monthlyGoals);
  const allGoals = [...weekly, ...monthly];
  const studyMinutes = deps.studySessions.map((s) =>
    Math.floor(s.durationSec / 60)
  );
  const longestStudySessionMin =
    studyMinutes.length > 0 ? Math.max(...studyMinutes) : 0;

  return {
    level: deps.level,
    diaryCount: deps.diaryEntries.length,
    memoCount: deps.memos.length,
    chatSessionCount: deps.chatSessions.length,
    studySessionCount: deps.studySessions.length,
    studyTotalMinutes: studyMinutes.reduce((a, b) => a + b, 0),
    longestStudySessionMin,
    committedGoalCount: allGoals.length,
    goalsCompletedCount: allGoals.filter((g) => normalizeGoal(g).completed).length,
    todosCompletedCount: countTodosCompleted(deps.todoByDate),
    characterNameSet: deps.characterName.trim().length > 0,
    starredChatDays: deps.starredDateKeys.length,
  };
}

export function buildAchievementViewModels(
  stats: AchievementStats,
  defs: AchievementDef[] = ACHIEVEMENT_DEFINITIONS
): AchievementViewModel[] {
  return defs.map((def) => {
    const current = Math.min(def.target, Math.max(0, def.getValue(stats)));
    const raw = def.target > 0 ? def.getValue(stats) / def.target : 0;
    const progress = Math.min(1, Math.max(0, raw));
    return {
      ...def,
      current,
      progress,
      unlocked: def.getValue(stats) >= def.target,
    };
  });
}
