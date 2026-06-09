/** 할 일 단일 항목 */
export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  tag?: string;
  createdAtISO: string;
}

/** 선택 가능한 태그 (최소 입력용) */
export const TODO_TAGS = ['업무', '개인', '학습'] as const;
export type TodoTag = (typeof TODO_TAGS)[number];
