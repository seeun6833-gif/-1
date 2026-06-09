export type GoalPeriod = 'weekly' | 'monthly';

export interface UserGoal {
  id: string;
  text: string;
  /** 새로 추가한 뒤 카드 안 저장 전까지 true → 입력란·카드 저장 버튼 */
  isDraft?: boolean;
  /** 저장 후 목표 완료 체크 */
  completed?: boolean;
}

/** 저장소/레거시 항목을 화면용으로 통일 */
export function normalizeGoal(g: UserGoal): UserGoal {
  const isDraft =
    typeof g.isDraft === 'boolean' ? g.isDraft : false;
  return {
    ...g,
    isDraft,
    completed: !!g.completed,
  };
}
