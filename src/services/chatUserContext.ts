import type { DiaryEntry } from '../types/diary';
import { MOOD_INFO } from '../types/diary';
import type { UserGoal } from '../types/goal';
import { normalizeGoal } from '../types/goal';
import type { TodoItem } from '../types/todo';

export interface ChatUserContextInput {
  level?: number;
  weeklyGoals: UserGoal[];
  monthlyGoals: UserGoal[];
  diaryEntries: DiaryEntry[];
  todayTodos: TodoItem[];
}

function todayDateISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function committedGoals(goals: UserGoal[]): UserGoal[] {
  return goals.filter((g) => {
    const n = normalizeGoal(g);
    return n.isDraft !== true && n.text.trim().length > 0;
  });
}

function formatGoalLine(g: UserGoal): string {
  const n = normalizeGoal(g);
  const mark = n.completed ? '[완료]' : '[진행중]';
  return `${mark} ${g.text.trim()}`;
}

function truncate(text: string, max: number): string {
  const t = text.trim().replace(/\s+/g, ' ');
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

/** Groq system prompt에 넣을 사용자 앱 데이터 요약 */
export function buildChatUserContext(input: ChatUserContextInput): string {
  const lines: string[] = [];
  const today = todayDateISO();

  if (typeof input.level === 'number') {
    lines.push(`- 캐릭터 레벨: ${input.level}`);
  }

  const weekly = committedGoals(input.weeklyGoals);
  const monthly = committedGoals(input.monthlyGoals);

  if (weekly.length > 0) {
    lines.push('- 주간 목표:');
    weekly.forEach((g) => lines.push(`  · ${formatGoalLine(g)}`));
  } else {
    lines.push('- 주간 목표: (설정 없음)');
  }

  if (monthly.length > 0) {
    lines.push('- 월간 목표:');
    monthly.forEach((g) => lines.push(`  · ${formatGoalLine(g)}`));
  } else {
    lines.push('- 월간 목표: (설정 없음)');
  }

  const recentDiaries = [...input.diaryEntries]
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
    .slice(0, 3);

  if (recentDiaries.length > 0) {
    lines.push('- 최근 다이어리:');
    recentDiaries.forEach((entry) => {
      const mood = MOOD_INFO[entry.mood]?.label ?? entry.mood;
      lines.push(
        `  · ${entry.dateISO} / 기분 ${mood}: ${truncate(entry.content, 100)}`
      );
    });
  } else {
    lines.push('- 최근 다이어리: (기록 없음)');
  }

  const todos = input.todayTodos;
  if (todos.length > 0) {
    const done = todos.filter((t) => t.done).length;
    lines.push(`- 오늘(${today}) 할 일 ${done}/${todos.length}개 완료:`);
    todos.slice(0, 5).forEach((t) => {
      const mark = t.done ? '✓' : '○';
      const tag = t.tag ? `[${t.tag}] ` : '';
      lines.push(`  · ${mark} ${tag}${t.text.trim()}`);
    });
    if (todos.length > 5) {
      lines.push(`  · 외 ${todos.length - 5}개`);
    }
  } else {
    lines.push(`- 오늘(${today}) 할 일: (없음)`);
  }

  return lines.join('\n');
}

/** HomeScreen 등에서 store 값을 모아 context 생성 */
export function buildChatUserContextFromStores(deps: {
  level?: number;
  weeklyGoals: UserGoal[];
  monthlyGoals: UserGoal[];
  diaryEntries: DiaryEntry[];
  getTasksForDate: (dateISO: string) => TodoItem[];
}): string {
  return buildChatUserContext({
    level: deps.level,
    weeklyGoals: deps.weeklyGoals,
    monthlyGoals: deps.monthlyGoals,
    diaryEntries: deps.diaryEntries,
    todayTodos: deps.getTasksForDate(todayDateISO()),
  });
}
