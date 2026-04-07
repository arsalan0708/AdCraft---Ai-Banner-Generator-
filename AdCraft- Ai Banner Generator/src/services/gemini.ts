import { GoogleGenAI, Type } from "@google/genai";
import { AdCopy } from "./types";

export const generateAdCopy = async (description: string, url: string): Promise<AdCopy> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate ad copy for a product with this description: "${description}". The product URL is ${url}. 
    Provide a catchy headline (max 40 chars), a subheadline (max 60 chars), and a short call to action (max 15 chars).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          subheadline: { type: Type.STRING },
          cta: { type: Type.STRING },
        },
        required: ["headline", "subheadline", "cta"],
      },
    },
  });

  return JSON.parse(response.text);
};

export const generateAdImage = async (
  description: string,
  aspectRatio: string,
  mode: 'ai' | 'stock' = 'ai',
  customSearchTerm?: string
): Promise<string> => {
  if (mode === 'stock') {
    let keyword = customSearchTerm;

    if (!keyword) {
      // Use Gemini to extract a single high-quality keyword for stock photo search
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const keywordResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Extract one or two highly descriptive keywords for a professional stock photo representing: "${description}". Output only the keywords.`,
      });
      keyword = keywordResponse.text.trim().replace(/['"]/g, '');
    }
    
    const encodedKeyword = encodeURIComponent(keyword);
    // Using a more reliable dynamic image source for keywords
    return `https://loremflickr.com/1200/800/${encodedKeyword}?sig=${Math.floor(Math.random() * 1000)}`;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `A hyper-realistic, professional commercial stock photograph for: ${description}. 8k resolution, studio lighting, sharp focus, advertising photography style, high-end commercial look.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
};
