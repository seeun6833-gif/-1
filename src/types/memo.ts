/** 메모 단일 항목 */
export interface MemoEntry {
  id: string;
  title?: string;
  content: string;
  tag: MemoTagId;
  createdAtISO: string;
  updatedAtISO?: string;
}

export type MemoTagId = 'idea' | 'todo' | 'thought' | 'study' | 'etc';

export interface MemoTagOption {
  id: MemoTagId;
  label: string;
  color: string;
  icon: string;
}

/** 파스텔 톤, 강한 채도 X */
export const MEMO_TAG_OPTIONS: MemoTagOption[] = [
  { id: 'idea', label: '아이디어', color: '#FFE5B4', icon: '💡' },
  { id: 'todo', label: '할 일', color: '#B8D4E3', icon: '📌' },
  { id: 'thought', label: '생각', color: '#E8D5E0', icon: '💭' },
  { id: 'study', label: '공부', color: '#D4E5D4', icon: '📚' },
  { id: 'etc', label: '기타', color: '#E5E0D5', icon: '💬' },
];

export const getMemoTag = (id: MemoTagId) =>
  MEMO_TAG_OPTIONS.find((t) => t.id === id) ?? MEMO_TAG_OPTIONS[MEMO_TAG_OPTIONS.length - 1];
