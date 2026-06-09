export type ChatMessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAtISO: string;
}

export interface ChatSession {
  id: string;
  dateISO: string; // 세션 기준 날짜 (첫 메시지 시간)
  messages: ChatMessage[];
}

