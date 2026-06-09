import type { ViewStyle } from 'react-native';

// 상단 HUD 라인(레벨 HUD, 햄버거 버튼, 재화) 공통 토큰
export const HUD_HEIGHT = 56; // 레벨 HUD / 버튼 높이 (52 + 4)
/** 좌우 공통 여백. 레벨바 left / 재화 left / 햄버거 right 기준선으로 통일 */
export const HUD_SIDE = 14;

/** 채팅 입력창(테두리) 하단 ~ 탭바 상단 간격. inputCard marginBottom 등에 사용 */
export const BOTTOM_GAP = 20;
/** 상단 HUD의 SafeArea 하단 여백. 하단과 시각적으로 동일하게 TOP_GAP = BOTTOM_GAP */
export const TOP_GAP = BOTTOM_GAP;
/** SafeArea 내부 기준 상단 오프셋. TopHudRow의 top에 사용 (HUD_TOP = insets.top + TOP_GAP 시 상단과 동일한 느낌) */
export const HUD_OFFSET = TOP_GAP;
/** @deprecated HUD_OFFSET 사용 */
export const HUD_TOP = HUD_OFFSET;

// 상단 HUD용 공통 표면 스타일 (배경색 + 그림자)
export const HUD_SURFACE_STYLE: ViewStyle = {
  backgroundColor: 'rgba(0, 0, 0, 0.35)', // 두 요소 공통 반투명 톤
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 8,
  elevation: 4,
};

// HUD 계열 테두리 공통 값
export const HUD_BORDER_WIDTH = 1;
export const HUD_BORDER_COLOR = 'rgba(255, 255, 255, 0.45)';

// 재화 패널 (레벨 HUD 아래, 가로 한 줄)
export const CURRENCY_GAP = 4; // 레벨 HUD와 재화 패널 사이 간격 (8 → 4)
export const CURRENCY_PANEL_HEIGHT = 40; // 패널 높이 36~44 (한 줄)
export const CURRENCY_PANEL_RADIUS = 18; // pill 형태

