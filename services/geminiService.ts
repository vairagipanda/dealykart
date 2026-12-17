import { GoogleGenAI, Type } from "@google/genai";
import { Product } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getShoppingAssistance = async (
  query: string, 
  history: string[],
  availableProducts: Product[]
): Promise<{ text: string; recommendedProductIds: string[] }> => {
  try {
    const productsContext = availableProducts.map(p => `${p.id}: ${p.title} (${p.category}) - ₹${p.price}`).join('\n');
    
    const prompt = `
      You are "DealyBot", a helpful shopping assistant for Dealykart.
      User Query: "${query}"
      
      Here is our product catalog:
      ${productsContext}
      
      Chat History:
      ${history.join('\n')}

      Tasks:
      1. Answer the user's query enthusiastically.
      2. Recommend 1-3 specific product IDs from the catalog if relevant.
    `;

    // Using JSON schema to ensure we get structured data back for the UI to parse easily
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            responseText: { type: Type.STRING },
            recommendedIds: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['responseText', 'recommendedIds']
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      text: result.responseText || "I couldn't quite catch that, but look at these deals!",
      recommendedProductIds: result.recommendedIds || []
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      text: "I'm having a little trouble connecting to the brain mainframe right now. Please try browsing our categories!",
      recommendedProductIds: []
    };
  }
};