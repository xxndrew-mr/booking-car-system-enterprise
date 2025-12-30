import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not set. Gemini features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateBookingPurpose = async (destination: string, roughNotes: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return roughNotes; // Fallback

  try {
    const prompt = `
      You are a corporate assistant for PT Onda Mega Integra.
      Refine the following rough notes into a professional, concise "Purpose of Trip" string for a car booking form.
      
      Destination: ${destination}
      Rough Notes: ${roughNotes}
      
      Output only the refined text, no quotes. Keep it under 20 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || roughNotes;
  } catch (error) {
    console.error("Gemini Error:", error);
    return roughNotes;
  }
};