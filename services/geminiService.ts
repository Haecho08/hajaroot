
import { Language } from "../translations";

/**
 * 서버리스 API(/api/chat)를 통해 안전하게 Gemini 기능을 호출합니다.
 */
const callAiApi = async (data: any) => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'AI API 요청 실패');
  }
  
  return response.json();
};

export const generateManualDraft = async (topic: string, lang: Language) => {
  return await callAiApi({ type: 'manual', topic, lang });
};

export const analyzeRetro = async (keep: string, problem: string, tryNext: string, lang: Language) => {
  const result = await callAiApi({ type: 'retro_analyze', keep, problem, tryNext, lang });
  return result.text;
};

export const summarizeRetrospectives = async (content: string, catName: string, lang: Language) => {
  const result = await callAiApi({ type: 'summary', content, catName, lang });
  return result.text;
};
