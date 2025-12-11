import { GoogleGenAI, Type } from "@google/genai";
import { MarketingData, MapLocation, SocialMetrics } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Generates a comprehensive marketing strategy based on product info and social links.
 * Uses gemini-3-pro-preview with Google Search grounding.
 */
export const generateCampaignStrategy = async (
  productName: string,
  campaignName: string,
  description: string,
  audience: string,
  links?: {
    website?: string;
    instagram?: string;
    facebook?: string;
    googleMaps?: string;
  },
  socialMetrics?: SocialMetrics[]
): Promise<MarketingData> => {
  if (!apiKey) throw new Error("API Key missing");

  // Construct real-time data context string
  let socialContext = "";
  if (socialMetrics && socialMetrics.length > 0) {
    const connected = socialMetrics.filter(m => m.connected);
    if (connected.length > 0) {
      socialContext = "REAL-TIME SOCIAL DATA (Use this to tailor the strategy):\n";
      connected.forEach(m => {
        socialContext += `- ${m.platform.toUpperCase()}: ${m.followers} followers, ${m.engagementRate}% engagement rate. Trending topics for this account: ${m.trendingTopics.join(', ')}.\n`;
      });
    }
  }

  const prompt = `
    Act as a world-class marketing strategist using the Pomelli Framework.
    
    Product/Business Name: ${productName}
    Campaign Name: ${campaignName}
    Description: ${description}
    Target Audience: ${audience}
    
    Brand Digital Presence (Use Google Search to analyze these sources if provided to match brand voice):
    - Website: ${links?.website || 'N/A'}
    - Instagram: ${links?.instagram || 'N/A'}
    - Facebook: ${links?.facebook || 'N/A'}
    - Google Maps/Business Profile: ${links?.googleMaps || 'N/A'}

    ${socialContext}

    Develop a personalized campaign strategy that aligns with the brand's existing identity found in the links and the provided real-time social metrics. 
    IMPORTANT: If the Website is 'N/A' but a Google Maps link is provided, rely heavily on the Google Maps listing (business category, reviews, photos context, location vibe) to determine the brand personality and unique selling points.

    Return JSON format only.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strategy: { type: Type.STRING, description: "A detailed paragraph describing the campaign angle and tone, referencing brand observations and real-time social metrics where relevant." },
          hooks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 catchy marketing hooks or headlines." },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5 relevant, high-traffic hashtags." }
        },
        required: ["strategy", "hooks", "hashtags"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No strategy generated");
  
  // Extract grounding metadata
  const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as any[];
  const sourceUrls = groundingChunks
    .map((chunk: any) => chunk.web?.uri)
    .filter((uri: any): uri is string => typeof uri === 'string' && !!uri);
  
  const uniqueSources = [...new Set(sourceUrls)];

  const data = JSON.parse(text) as MarketingData;
  return {
    ...data,
    sourceUrls: uniqueSources
  };
};

/**
 * Nano Banana: Generates an image from scratch.
 */
export const generateCreativeImage = async (prompt: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: prompt,
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated.");
};

/**
 * Nano Banana: Edits an existing image.
 */
export const editCreativeImage = async (base64Image: string, prompt: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  const cleanBase64 = base64Image.split(',')[1] || base64Image;
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: cleanBase64 } },
        { text: `Edit this image: ${prompt}` }
      ]
    }
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image generated.");
};

/**
 * Nano Banana Pro: Generates high-quality images with size/aspect ratio control.
 */
export const generateProImage = async (
  prompt: string, 
  aspectRatio: string, 
  imageSize: string
): Promise<string> => {
  // Check for paid key selection for Pro features (best practice per guidelines for Veo/Pro features)
  // Assuming environment key is sufficient for Pro Image Preview unless specifically using search tool.
  if (!apiKey) throw new Error("API Key missing");

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio, 
        imageSize: imageSize 
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No pro image generated.");
};

/**
 * Veo: Generates a video from text (and optional image).
 */
export const generateVideo = async (prompt: string, imageBase64?: string): Promise<string> => {
  const aistudio = (window as any).aistudio;
  if (aistudio && !await aistudio.hasSelectedApiKey()) {
     await aistudio.openSelectKey();
  }

  let operation;
  const model = 'veo-3.1-fast-generate-preview';
  const config = {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio: '16:9' // Default
  };

  if (imageBase64) {
    // Attempt to detect mime type from data URL, default to png if not found
    const mimeMatch = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
    const cleanBase64 = imageBase64.split(',')[1] || imageBase64;
    
    operation = await ai.models.generateVideos({
      model,
      prompt,
      image: { imageBytes: cleanBase64, mimeType },
      config
    });
  } else {
    operation = await ai.models.generateVideos({
      model,
      prompt,
      config
    });
  }

  // Poll for completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed");

  // Fetch the actual video bytes
  const videoRes = await fetch(`${videoUri}&key=${apiKey}`);
  const blob = await videoRes.blob();
  
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
};

/**
 * Gemini 3 Pro: Analyze an image.
 */
export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
  const cleanBase64 = base64Image.split(',')[1] || base64Image;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: cleanBase64 } },
        { text: prompt || "Analyze this image for marketing purposes." }
      ]
    }
  });
  return response.text || "Could not analyze image.";
};

/**
 * Gemini 2.5 Flash + Maps: Find locations.
 */
export const findMarketingLocations = async (query: string): Promise<{text: string, locations: MapLocation[]}> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: query,
    config: {
      tools: [{ googleMaps: {} }]
    }
  });

  const text = response.text || "";
  const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as any[];
  
  // Extract map links
  const locations: MapLocation[] = groundingChunks
    .filter((chunk: any) => chunk.maps?.uri)
    .map((chunk: any) => ({
      title: chunk.maps.title || "Location",
      uri: chunk.maps.uri
    }));

  return { text, locations };
};

/**
 * Chat with Gemini 3 Pro (Thinking Mode supported).
 */
export const chatWithGemini = async (history: {role: string, parts: {text: string}[]}[], message: string, useThinking: boolean) => {
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: useThinking ? {
      thinkingConfig: { thinkingBudget: 32768 } // Max for Pro
    } : undefined
  });

  const result = await chat.sendMessage({ message });
  return result.text;
};

export const getLiveClient = () => {
  return ai.live;
};