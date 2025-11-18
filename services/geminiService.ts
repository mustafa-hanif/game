import { GoogleGenAI, Type } from "@google/genai";
import { Crop } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

export const generateHybridCrop = async (parent1: Crop, parent2: Crop): Promise<Crop> => {
  const modelId = "gemini-2.5-flash";

  const prompt = `
    Create a unique hybrid fantasy crop by combining ${parent1.name} and ${parent2.name}.
    The new crop should have a creative name, a representative emoji (single char), a short fun description, 
    a calculated sell price (between ${Math.max(parent1.sellPrice, parent2.sellPrice)} and ${parent1.sellPrice + parent2.sellPrice + 50}),
    and a growth time in milliseconds (between 5000 and 30000).
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Creative name of the hybrid crop" },
            emoji: { type: Type.STRING, description: "A single emoji representing the crop" },
            description: { type: Type.STRING, description: "A short, fun description" },
            sellPrice: { type: Type.INTEGER, description: "Value in gold" },
            growthTimeMs: { type: Type.INTEGER, description: "Growth time in milliseconds" },
          },
          required: ["name", "emoji", "description", "sellPrice", "growthTimeMs"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("No text returned from AI");
    }

    const data = JSON.parse(jsonText);

    // Create a unique ID based on name and random string to avoid collisions
    const id = `hybrid-${data.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;

    return {
      id,
      name: data.name,
      emoji: data.emoji,
      description: data.description,
      growthTimeMs: data.growthTimeMs,
      sellPrice: data.sellPrice,
      buyPrice: Math.floor(data.sellPrice * 0.6), // Buy price is lower than sell
      isHybrid: true,
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback for demo purposes if API fails (e.g. no key)
    return {
      id: `fail-safe-${Date.now()}`,
      name: "Glitch-Root",
      emoji: "👾",
      description: "The AI couldn't splice the genes properly.",
      growthTimeMs: 5000,
      sellPrice: 10,
      buyPrice: 5,
      isHybrid: true
    };
  }
};