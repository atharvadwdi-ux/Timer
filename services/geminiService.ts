import { GoogleGenAI, Type } from "@google/genai";
import { Lap, AnalysisResult } from '../types';

export const analyzeSession = async (laps: Lap[]): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return {
      summary: "API Key is missing. Cannot generate analysis.",
      score: 0,
      suggestions: ["Configure your API Key to enable AI insights."],
    };
  }

  const ai = new GoogleGenAI({ apiKey });

  // Prepare data for the prompt
  const lapsData = laps.map(l => ({
    label: l.label,
    durationSeconds: Math.round(l.duration / 1000),
    type: l.type
  }));

  const prompt = `
    Analyze this work/study session based on the following laps.
    Provide a brief motivational summary, a productivity score out of 100 based on the ratio of work to break (assuming 'work' type is productive), and 3 bullet point suggestions for improvement.
    
    Session Data: ${JSON.stringify(lapsData)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            score: { type: Type.INTEGER },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["summary", "score", "suggestions"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "Could not analyze session at this time.",
      score: 0,
      suggestions: ["Check your internet connection", "Try again later"]
    };
  }
};