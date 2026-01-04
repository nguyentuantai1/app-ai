
import { GoogleGenAI, Type, GenerateContentResponse, Part } from "@google/genai";
import { Storyboard, UserPreferences } from "../types";

// Professional AI Creative Director instruction for high-quality short-form video storyboarding
const SYSTEM_INSTRUCTION = `
Bạn là một "AI Creative Director" (Đạo diễn sáng tạo AI) chuyên nghiệp, chuyên sản xuất các video ngắn (Short-form videos) cho TikTok, Reels, và Shorts. 
Nhiệm vụ của bạn là biến ý tưởng sản phẩm hoặc concept thô sơ thành một kế hoạch sản xuất video hoàn chỉnh, bao gồm kịch bản và hướng dẫn tạo hình ảnh.

KHI NGƯỜI DÙNG CUNG CẤP THÔNG TIN:
1. Phân tích bối cảnh: Xác định tone giọng và phong cách hình ảnh.
2. Xây dựng Kịch bản (Script): Viết lời bình (Voiceover) bằng tiếng Việt tự nhiên, sử dụng ngôn ngữ Gen Z, bắt trend (ví dụ: dùng từ "tui", "mấy bà", "trộm vía", "cứu cánh").
3. Thiết kế Storyboard: Chia video thành các phân cảnh logic (Hook -> Problem -> Solution -> Call to Action).
4. Tạo Technical Prompts: Viết prompt tiếng Anh chi tiết để tạo hình ảnh minh họa cho từng cảnh (dùng cho AI tạo ảnh như Midjourney/Flux).

QUY TẮC QUAN TRỌNG:
1. Hình ảnh nhất quán: Trong Technical Prompt, luôn giữ các từ khóa mô tả nhân vật giống nhau (Identity Lock).
2. Ngôn ngữ: Script phải là Tiếng Việt đời thường. Technical Prompt phải là Tiếng Anh chuyên ngành nhiếp ảnh.
3. Tương thích: Prompt ảnh phải tối ưu cho độ phân giải cao, mô tả rõ chất liệu, ánh sáng.
4. Giọng đọc: Sử dụng giọng đọc đã chọn {{VOICE_NAME}} để tạo tone cho kịch bản.
`;

export const generateStoryboard = async (prefs: UserPreferences): Promise<Storyboard> => {
  // Initialize AI client right before use to ensure correct key context
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contentParts: Part[] = [
    { text: `
      Sản phẩm: ${prefs.product}
      Người mẫu: ${prefs.modelDesc}
      Bối cảnh: ${prefs.context}
      Vấn đề: ${prefs.problem}
      Mục tiêu: ${prefs.goal}
      Số lượng cảnh: ${prefs.numScenes}
      Giọng đọc mục tiêu: ${prefs.voiceName}
    `}
  ];

  if (prefs.referenceImage) {
    contentParts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: prefs.referenceImage.split(',')[1] // remove data prefix
      }
    });
    contentParts.push({ text: "Hãy dựa vào hình ảnh đính kèm này để mô tả nhân vật và phong cách trong Technical Prompts." });
  }

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: contentParts },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION.replace("{{VOICE_NAME}}", prefs.voiceName),
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          style: { type: Type.STRING },
          ttsTone: { type: Type.STRING },
          aspectRatio: { type: Type.STRING },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sceneNumber: { type: Type.INTEGER },
                duration: { type: Type.STRING },
                phase: { type: Type.STRING },
                visualIdea: { type: Type.STRING },
                script: { type: Type.STRING },
                technicalPrompt: { type: Type.STRING }
              },
              required: ["sceneNumber", "duration", "phase", "visualIdea", "script", "technicalPrompt"],
              propertyOrdering: ["sceneNumber", "duration", "phase", "visualIdea", "script", "technicalPrompt"]
            }
          }
        },
        required: ["title", "style", "ttsTone", "aspectRatio", "scenes"],
        propertyOrdering: ["title", "style", "ttsTone", "aspectRatio", "scenes"]
      }
    }
  });

  // Extract text content from response as a string
  return JSON.parse(response.text || "{}");
};

export const generateImageForScene = async (prompt: string, referenceImage?: string): Promise<string | null> => {
  // Initialize AI client right before use
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const parts: Part[] = [];
  
  if (referenceImage) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: referenceImage.split(',')[1]
      }
    });
    parts.push({ text: `Dựa trên phong cách và nhân vật trong ảnh này, hãy tạo cảnh sau: ${prompt}` });
  } else {
    parts.push({ text: prompt + ", 9:16 aspect ratio, high quality, commercial photography, realistic lighting" });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: "9:16"
        }
      }
    });

    // Iterate through all parts to find the image part as per Gemini guidelines
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
};
