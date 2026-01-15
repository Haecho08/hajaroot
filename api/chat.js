
import { GoogleGenAI, Type } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { type, topic, lang, keep, problem, tryNext, content, catName } = req.body;
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langText = lang === 'ko' ? "Korean" : "English";

  try {
    // 1. 매뉴얼 초안 생성
    if (type === 'manual') {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create a professional PM business manual for the topic: "${topic}". 
        The output MUST be in ${langText}.
        Format as JSON with keys: "name", "description", "roadmap" (array of steps), "collaborators" (array of roles), and "tags".`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              roadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
              collaborators: { type: Type.ARRAY, items: { type: Type.STRING } },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });
      return res.status(200).json(JSON.parse(response.text));
    } 
    
    // 2. 개별 회고 분석
    if (type === 'retro_analyze') {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze this PM retrospective and respond in ${langText}: 
        Keep: ${keep}
        Problem: ${problem}
        Try: ${tryNext}
        Provide actionable feedback and 3 concrete advice items in a friendly tone.`,
      });
      return res.status(200).json({ text: response.text });
    }

    // 3. 전체 회고 요약 (대시보드/카테고리용)
    if (type === 'summary') {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze these retrospectives for "${catName}" in ${langText}. 
        Apply the "Root" (√) philosophy: simplify complexity and find the core essence of the work. 
        Provide a concise summary and 3 growth routes:\n${content}`,
      });
      return res.status(200).json({ text: response.text });
    }

    return res.status(400).json({ error: 'Invalid request type' });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ error: error.message });
  }
}
