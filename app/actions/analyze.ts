"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

export async function analyzeDiary(content: string) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  
  if (!apiKey) {
    console.error("GOOGLE_GENERATIVE_AI_API_KEY is not defined in environment variables");
    throw new Error("API Key가 설정되지 않았습니다. .env.local 파일을 확인해주세요.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  try {
    // 사용자가 요청한 모델명이 특수할 수 있으므로, 우선 1.5-flash를 기본으로 사용하되
    // 에러 발생 시 상세 내용을 확인할 수 있도록 합니다.
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.1-flash-lite-preview",
    });

    const prompt = `
      입력된 일기 내용을 보고 사용자의 감정 상태를 분석해줘.
      그리고 일기 내용에 어울리는 짧은 제목을 하나 지어줘.
      일기 내용: "${content}"

      반드시 아래의 JSON 형식으로만 응답해야 해. 다른 부연 설명이나 마크다운 태그는 생략해.
      {
        "title": "일기의 내용을 요약하거나 어울리는 짧은 제목 (15자 이내)",
        "emojiIndex": 0에서 4 사이의 숫자 (0:행복, 1:걱정, 2:분노, 3:놀람, 4:평온),
        "analysisText": "추천 분석 텍스트 (다정하고 공감적인 말투로 150자 이내)"
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    
    // JSON 파싱 시도
    try {
      // 마크다운 코드 블록 제거
      const cleanedText = text.replace(/```json|```/g, "").trim();
      const jsonData = JSON.parse(cleanedText);
      
      if (typeof jsonData.emojiIndex === 'number' && jsonData.analysisText && jsonData.title) {
        return jsonData;
      }
      throw new Error("Invalid JSON structure");
    } catch (parseError) {
      console.error("JSON Parse Error. Raw Text:", text);
      // 폴백: 정규표현식으로 시도
      const titleMatch = text.match(/"title":\s*"(.*?)"/);
      const emojiMatch = text.match(/"emojiIndex":\s*(\d)/);
      const textMatch = text.match(/"analysisText":\s*"(.*?)"/);
      
      if (emojiMatch && textMatch && titleMatch) {
        return {
          title: titleMatch[1],
          emojiIndex: parseInt(emojiMatch[1]),
          analysisText: textMatch[1]
        };
      }
      throw parseError;
    }
  } catch (error: any) {
    console.error("AI Analysis Detailed Error:", error);
    // 개발자 도구 콘솔에서도 에러 원인을 파악할 수 있도록 메시지 구체화
    const errorMessage = error.message || "알 수 없는 오류";
    throw new Error(`감정 분석 중 오류가 발생했습니다: ${errorMessage}`);
  }
}
