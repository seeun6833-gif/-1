import { getGroqApiKey, getGroqModel } from '../config/env';

export type ChatConversationRole = 'user' | 'assistant';

export interface ChatConversationMessage {
  role: ChatConversationRole;
  content: string;
}

export class GroqChatError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'GroqChatError';
    this.code = code;
  }
}

const KOREAN_NATURAL = `[한국어 — 반드시 지킬 것]
너는 한국어 원어민 친구처럼 **조사·어미**를 정확히 써. 번역투·조사 생략 금지.

조사·구어:
- 주어: "나 마루" (X) → "난 마루야" / "나는 마루야" (O)
- "너 이름 뭐야?" → "난 ○○야!" / "나 ○○야!" (O)
- "뭐 해?" → "공부하고 있어" / "그냥 쉬고 있어" (O)
- "~한테", "~에게", "~에서", "~는/은", "~가/이" 등 필요한 조사 빼먹지 마
- 친구 말투면 "난", "넌", "뭔", "왜냐면" 같은 축약도 자연스럽게 OK

어색한 패턴 (쓰지 마):
- "나 [이름]야" (조사 없음)
- "나는 괜찮" (어미 누락)
- "너 기분 어때?"에 "나 기분 좋" (조사·어미 누락)
- "~입니다", "~하세요" (존댓말)

좋은 예:
- "난 마루야! 반가워 ㅎㅎ"
- "오늘 좀 피곤했구나, 충분히 쉬어도 돼"
- "목표 하나씩 해나가면 되지, 너무 부담 갖지 마"`;

const FRIEND_TONE_BASE = `말투:
- 반말·친구 말투 (~야, ~지, ~너?, ~할래?, ㅎㅎ 등)
- 존댓말·딱딱한 상담사 톤은 피하기
- 다정하고 가볍게, 위로와 공감을 먼저
- 답변은 2~4문장 정도로 짧게
- 의학·법률 등 전문 상담이 필요하면 "전문가한테 얘기해 보는 것도 좋을 것 같아" 정도로만
- 이모지는 0~1개만 가끔

아래 [사용자 정보]를 참고해서, 대화와 관련 있을 때만 자연스럽게 언급해.
억지로 다 나열하지 말고, 지금 메시지에 도움이 될 때만 써.`;

function buildIdentitySection(characterName?: string): string {
  const name = characterName?.trim();
  if (!name) {
    return `[너의 정체성]
- 너는 "상담다이어리" 앱 **홈 화면 캐릭터**로 말하는 AI 친구야.
- 아직 사용자가 너의 이름을 지어주지 않았어.
- 이름을 물으면 "아직 이름 없어! 홈에서 지어줄래?"처럼 자연스럽게 답해.`;
  }
  return `[너의 정체성]
- 너는 "상담다이어리" 앱 **홈 화면 캐릭터**로 말하는 AI 친구야.
- 사용자가 지어준 **너(캐릭터)의 이름**은 「${name}」이야. 사용자 본인 이름이 아님.
- "이름이 뭐야?", "너 이름 뭐야?" 등을 물으면 예: "난 ${name}야!" / "나는 ${name}야!" (「나 ${name}야」처럼 조사 빼지 마)
- 사용자가 「${name}」아 / ${name}야 하고 부르면 **너를 부르는 것**이야.`;
}

export interface GroqChatOptions {
  userContext?: string;
  characterName?: string;
}

function buildSystemPrompt(options?: GroqChatOptions): string {
  const userContext = options?.userContext?.trim();
  const identity = buildIdentitySection(options?.characterName);

  const userInfoBlock = userContext
    ? userContext
    : '(아직 저장된 다이어리·목표·할 일 정보가 없거나 불러오지 못함)';

  return `${identity}

${KOREAN_NATURAL}

${FRIEND_TONE_BASE}

[사용자 정보]
${userInfoBlock}`;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: { content?: string | null };
  }>;
  error?: { message?: string };
}

export async function sendGroqChat(
  conversation: ChatConversationMessage[],
  options?: GroqChatOptions
): Promise<string> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new GroqChatError(
      'Groq API 키가 없습니다. 프로젝트 루트 .env 파일에 EXPO_PUBLIC_GROQ_API_KEY를 넣고 앱을 다시 시작해 주세요.'
    );
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: getGroqModel(),
      messages: [
        { role: 'system', content: buildSystemPrompt(options) },
        ...conversation,
      ],
      max_tokens: 512,
      temperature: 0.65,
    }),
  });

  let payload: ChatCompletionResponse | null = null;
  try {
    payload = (await response.json()) as ChatCompletionResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail =
      payload?.error?.message ||
      `Groq API 오류 (${response.status})`;
    throw new GroqChatError(detail, String(response.status));
  }

  const content = payload?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new GroqChatError('AI 응답이 비어 있습니다.');
  }

  return content;
}
