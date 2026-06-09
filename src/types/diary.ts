// 기분 타입 정의
export type Mood =
  | 'happy'     // 기쁨
  | 'sad'       // 슬픔
  | 'angry'     // 화남
  | 'tired'     // 피곤
  | 'normal'    // 보통
  | 'excited'   // 신남
  | 'peaceful'  // 평온
  | 'anxious'   // 불안
  | 'grateful'; // 감사

// 기분 정보
export interface MoodInfo {
  type: Mood;
  label: string;
  emoji: string;
  color: string;
}

// 일기 항목
export interface DiaryEntry {
  id: string;
  dateISO: string; // YYYY-MM-DD 형식 (ISO 8601 date only)
  mood: Mood;
  content: string;
  createdAtISO: string; // ISO 8601 형식
  updatedAtISO?: string; // ISO 8601 형식
}

// 기분 정보 맵
export const MOOD_INFO: Record<Mood, MoodInfo> = {
  happy: { type: 'happy', label: '기쁨', emoji: '😊', color: '#FFD93D' },
  sad: { type: 'sad', label: '슬픔', emoji: '😢', color: '#6BC5E8' },
  angry: { type: 'angry', label: '화남', emoji: '😠', color: '#FF6B6B' },
  tired: { type: 'tired', label: '피곤', emoji: '😴', color: '#95A5A6' },
  normal: { type: 'normal', label: '보통', emoji: '😐', color: '#BDC3C7' },
  excited: { type: 'excited', label: '신남', emoji: '🤩', color: '#FF9FF3' },
  peaceful: { type: 'peaceful', label: '평온', emoji: '😌', color: '#A8E6CF' },
  anxious: { type: 'anxious', label: '불안', emoji: '😰', color: '#F39C12' },
  grateful: { type: 'grateful', label: '감사', emoji: '🙏', color: '#FFD700' },
};
