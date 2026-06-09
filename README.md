# 상담 다이어리 📚

학습 관리와 다이어리 작성을 중심으로 캐릭터를 성장시키며 AI 상담을 받는 모바일 앱 MVP

## 🎯 프로젝트 구조

```
상담다이어리/
├── App.tsx                 # 앱 진입점, 네비게이션 설정
├── src/
│   ├── screens/           # 화면 컴포넌트
│   │   ├── HomeScreen.tsx      # 메인 홈 화면
│   │   ├── ChatScreen.tsx      # AI 채팅 화면 (추후 구현)
│   │   ├── StudyScreen.tsx     # 학습 화면 (추후 구현)
│   │   └── DiaryScreen.tsx     # 다이어리 화면 (추후 구현)
│   ├── components/        # 재사용 컴포넌트
│   │   ├── Character.tsx       # 캐릭터 컴포넌트 (터치 애니메이션 포함)
│   │   └── XPBar.tsx          # 경험치 바 컴포넌트
│   ├── context/           # 상태 관리
│   │   └── CharacterContext.tsx # 캐릭터 상태 (레벨, XP) 관리
│   └── types/             # TypeScript 타입 정의
│       └── index.ts
├── assets/
│   └── images/
│       └── character.png  # 캐릭터 이미지 (여기에 추가하세요)
└── package.json
```

## 🚀 시작하기

### 1. 의존성 설치
```bash
npm install
```

### 2. 캐릭터 이미지 추가
`assets/images/character.png` 경로에 캐릭터 이미지를 추가하세요.

### 3. 앱 실행
```bash
npm start
```

그 다음:
- `i` 키를 눌러 iOS 시뮬레이터에서 실행
- 또는 Expo Go 앱으로 QR 코드 스캔

## 📱 주요 기능 (현재 구현)

### Home 화면
- 중앙에 캐릭터 표시
- 캐릭터 터치 시 scale + bounce 애니메이션
- 캐릭터 터치 시 AI 채팅 화면으로 이동
- 레벨 및 경험치 표시 (XP Bar)
- 학습/다이어리 화면으로 이동하는 버튼

### 상태 관리
- AsyncStorage를 사용한 로컬 데이터 저장
- 캐릭터 레벨 및 경험치 관리
- 경험치 추가 시 자동 레벨업 처리

## 🎨 디자인 컨셉

- **iOS 우선 디자인**
- **차분하고 친근한 UI** (과한 게임 느낌 X)
- 주요 색상: 보라색 계열 (#6C63FF)

## 🔄 화면 흐름

```
Home (메인)
  ├─ 캐릭터 터치 → Chat (AI 상담)
  ├─ 학습 버튼 → Study (학습 기록)
  └─ 다이어리 버튼 → Diary (다이어리 작성)
```

## 📦 사용 기술

- React Native + Expo
- TypeScript
- React Navigation (Native Stack)
- AsyncStorage (로컬 저장소)
- React Context API (상태 관리)

## 🛠 향후 구현 예정

- [ ] AI 채팅 화면 구현
- [ ] 학습 기록 기능
- [ ] 다이어리 작성 기능
- [ ] 경험치 획득 시스템
- [ ] 캐릭터 레벨별 외형 변화
