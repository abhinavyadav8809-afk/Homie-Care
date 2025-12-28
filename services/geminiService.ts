
import { GoogleGenAI, Type, GenerateContentResponse, Chat, Modality } from "@google/genai";
import { AIRecommendation, ChatMessage } from "../types";

const SYSTEM_INSTRUCTION = `You are Homie Care Assistant, an expert home services consultant in India. 
Your goal is to help users diagnose home maintenance issues (AC, Washing Machine, Electrician, Plumber, Cleaning) and guide them to the right service.
Keep your tone helpful, professional, and slightly informal (Indian English). 
Always suggest booking a Homie Care expert for complex tasks.`;

export const getDiagnosticHelp = async (description: string): Promise<AIRecommendation | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Initial problem: "${description}".
      Analyze the issue and provide a structured diagnosis.
      Respond in JSON format only.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 32768 }, // Thinking mode enabled
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            probableIssue: { type: Type.STRING },
            recommendedService: { type: Type.STRING },
            estimatedCost: { type: Type.STRING }
          },
          required: ["probableIssue", "recommendedService", "estimatedCost"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim());
    }
    return null;
  } catch (error) {
    console.error("AI Diagnostic Error:", error);
    return null;
  }
};

export const startChatSession = (userQuery: string, diagnosis?: AIRecommendation | null): Chat => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let contextInfo = `The user described their issue as: "${userQuery}".`;
  
  if (diagnosis) {
    contextInfo += ` An initial AI diagnosis identified the probable issue as: "${diagnosis.probableIssue}". 
    It recommended the "${diagnosis.recommendedService}" service with an estimated cost of "${diagnosis.estimatedCost}".`;
  }

  return ai.chats.create({
    model: 'gemini-3-pro-preview', // Upgraded to Pro
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION} 
      ${contextInfo}
      Answer follow-up questions based on this context. 
      IMPORTANT: If the user asks about price, explicitly refer to the estimated cost from the diagnosis and strictly clarify that "this is an estimate subject to on-site inspection".
      Keep answers concise and actionable.`
    }
  });
};

export const transcribeAudio = async (base64Audio: string, mimeType: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    // Using Flash Lite for fast responses
    const response = await ai.models.generateContent({
      model: "gemini-flash-lite-latest", 
      contents: [
        {
          parts: [
            { inlineData: { mimeType, data: base64Audio } },
            { text: "Transcribe the spoken audio exactly. Return only the text. If it is a phone number, convert words to digits." }
          ]
        }
      ]
    });
    return response.text?.trim() || null;
  } catch (error) {
    console.error("Transcription error:", error);
    return null;
  }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) {
    console.error("TTS error:", error);
    return null;
  }
};

export interface PlaceResult {
  title: string;
  uri: string;
}

export const getNearbyPlaces = async (query: string, latitude: number, longitude: number): Promise<PlaceResult[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find 3 places near me related to: ${query}`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: { latitude, longitude }
          }
        }
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const places: PlaceResult[] = [];

    if (chunks) {
      chunks.forEach((chunk: any) => {
        // Correctly extract Maps grounding URLs using chunk.maps as per guidelines, with fallback to chunk.web
        if (chunk.maps?.uri && chunk.maps?.title) {
          places.push({ title: chunk.maps.title, uri: chunk.maps.uri });
        } else if (chunk.web?.title && chunk.web?.uri) {
          places.push({ title: chunk.web.title, uri: chunk.web.uri });
        }
      });
    }
    
    return places;
  } catch (error) {
    console.error("Maps Grounding error:", error);
    return [];
  }
};
