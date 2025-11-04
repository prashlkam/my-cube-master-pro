
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const solveCubeWithAI = async (serializedState: string): Promise<string> => {
  if (!API_KEY) {
    return Promise.reject(new Error("API key is not configured."));
  }

  const prompt = `You are an expert Rubik's Cube solver. Your task is to provide an efficient solution to solve the given cube state. The solution must be in standard Western notation (WCA), using moves like F, F', F2, U, U', U2, etc.

Here is the state of a 3x3x3 Rubik's Cube. The faces are given in the order of Up, Left, Front, Right, Back, Down. Each face is a 3x3 grid of colors, read from top-left to bottom-right. The colors are represented by single letters: W (White), Y (Yellow), B (Blue), G (Green), R (Red), O (Orange).

Cube State: ${serializedState}

Provide only the solution string and nothing else. For example: F U R' U' L2`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get solution from AI.");
  }
};
