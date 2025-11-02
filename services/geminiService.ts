
import { GoogleGenAI, Modality } from "@google/genai";
import { GroundingSource } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const identifyLandmark = async (imageFile: File): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                imagePart,
                { text: "Identify the landmark, its city, and country in this image. Respond with only the name of the landmark, city, and country. Example: Eiffel Tower, Paris, France" }
            ]
        },
    });
    return response.text.trim();
};

export const fetchLandmarkHistory = async (landmarkName: string): Promise<{ text: string; sources: GroundingSource[] }> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Tell me a concise and engaging history of the ${landmarkName}. Focus on interesting facts and its significance.`,
        config: {
          tools: [{googleSearch: {}}],
        },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
      .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
      .map(chunk => ({
        uri: chunk.web.uri!,
        title: chunk.web.title!,
      }));

    return { text: response.text, sources };
};

export const generateNarration = async (text: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Read this text in a clear, engaging, and slightly dramatic documentary style: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
          },
        },
      });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("Failed to generate audio from the API.");
    }
    return base64Audio;
};
   