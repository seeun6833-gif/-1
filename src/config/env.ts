/** Expo .env — EXPO_PUBLIC_* (앱 재시작 필요) */
export function getGroqApiKey(): string | undefined {
  const key = process.env.EXPO_PUBLIC_GROQ_API_KEY?.trim();
  return key || undefined;
}

export function getGroqModel(): string {
  return process.env.EXPO_PUBLIC_GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
}

export function isGroqConfigured(): boolean {
  return Boolean(getGroqApiKey());
}
