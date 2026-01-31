
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Removed unnecessary helper to ensure direct initialization as per guidelines
export const analyzeEyewearImage = async (images: { data: string; label: string }[]) => {
  // Fix: Always use process.env.API_KEY directly when initializing the client
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const model = "gemini-3-flash-preview";

  const prompt = `Analyze these images of eyewear (spectacles or sunglasses) taken from different angles (${images.map(img => img.label).join(', ')}). 
  Use all provided perspectives to evaluate frame integrity, lens condition, and hinges.
  Return a JSON object with:
  1. brand (string, estimate if unknown)
  2. model (string, estimate if unknown)
  3. type (one of: "Spectacles", "Sunglasses", "Goggles")
  4. estimatedCondition (one of: "New", "Excellent", "Good", "Fair", "Poor")
  5. recommendedRefurbishment (array of strings like "Ultrasonic cleaning", "Hinge tightening", "Lens replacement")
  6. suggestedSellerPrice (number, in Indian Rupees - INR)
  7. suggestionResalePrice (number, in Indian Rupees - INR)
  8. confidence (number 0-1)`;

  const imageParts = images.map(img => ({
    inlineData: { data: img.data, mimeType: "image/jpeg" }
  }));

  // Fix: Ensure generateContent is used with both model and prompt in one call
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        ...imageParts,
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          brand: { type: Type.STRING },
          model: { type: Type.STRING },
          type: { type: Type.STRING },
          estimatedCondition: { type: Type.STRING },
          recommendedRefurbishment: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedSellerPrice: { type: Type.NUMBER },
          suggestionResalePrice: { type: Type.NUMBER },
          confidence: { type: Type.NUMBER }
        },
        required: ["brand", "model", "type", "estimatedCondition", "suggestedSellerPrice"]
      }
    }
  });

  // Fix: Access the text property directly (not a method) from the response
  const text = response.text;
  if (!text) {
    throw new Error("No response text received from the model.");
  }
  return JSON.parse(text.trim());
};
