
import { GoogleGenAI, Type } from "@google/genai";
import { Priority } from "../types";

// Always initialize with apiKey from process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeUrbanProblem = async (imageB64: string, description: string) => {
  try {
    // Using gemini-3-pro-preview for complex reasoning and analysis tasks
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [
        {
          parts: [
            { text: `Analise esta ocorrência de zeladoria urbana. Descrição do usuário: "${description}". Sugira uma categoria (Buraco na Via, Iluminação Pública, Lixo/Entulho, Poda de Árvore, Esgoto/Drenagem, Outros) e uma prioridade (LOW, MEDIUM, HIGH, CRITICAL) baseada na gravidade e risco à população. Retorne em JSON.` },
            { inlineData: { mimeType: "image/jpeg", data: imageB64.split(',')[1] } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            priority: { type: Type.STRING },
            justification: { type: Type.STRING }
          },
          required: ["category", "priority"]
        }
      }
    });

    // Access the text property directly on the response object
    return response.text ? JSON.parse(response.text) : null;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};

export const editUrbanImage = async (imageB64: string, prompt: string) => {
  try {
    // Generate content using gemini-2.5-flash-image for editing tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: imageB64.split(',')[1], mimeType: 'image/png' } },
          { text: prompt },
        ],
      },
    });

    // Iterate through candidates and parts to find the image data as per guidelines
    for (const candidate of response.candidates || []) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Edit Error:", error);
    return null;
  }
};
