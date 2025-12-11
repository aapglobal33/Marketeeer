import { GoogleGenAI, Type } from "@google/genai";
import { MarketingData, MapLocation, SocialMetrics, ChatFocus, TrendReport } from "../types";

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
    ACT AS "POMELLI": A world-class, avant-garde marketing strategist AI.
    
    THE POMELLI FRAMEWORK RULES (STRICT ADHERENCE REQUIRED):
    1. ZERO GENERIC FLUFF: The following words are BANNED: "elevate", "unlock", "unleash", "next level", "game-changer", "comprehensive solution", "cutting-edge". If you use these, the generation is a failure.
    2. HYPER-SPECIFICITY: Do not say "target the youth." Say "target Gen Z sub-cultures obsessed with Y2K nostalgia and sustainable thrifting." Reference specific cultural trends, micro-communities, or exact visual aesthetics.
    3. DATA-DRIVEN EMOTION: Use the provided social metrics and links to infer the *exact* psychological state of the audience.
    4. VISUAL-FIRST: The strategy must explicitly describe the visual vibe (lighting, texture, color palette) for the campaign assets.

    INPUT DATA:
    - Product/Business: ${productName}
    - Campaign Name: ${campaignName}
    - User's Brief: ${description}
    - Target Audience: ${audience}
    
    DIGITAL FOOTPRINT (Use Google Search to deeply analyze these for tone/voice):
    - Website: ${links?.website || 'Search for this brand online to find its real vibe'}
    - Instagram: ${links?.instagram || 'N/A'}
    - Facebook: ${links?.facebook || 'N/A'}
    - Location/Maps: ${links?.googleMaps || 'N/A'}

    ${socialContext}

    TASK:
    Develop a personalized campaign strategy. 
    If the brand is unknown, use Google Search to find similar successful niche brands in this specific sector and adapt their *specific* tactics, citing the inspiration.
    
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
          strategy: { type: Type.STRING, description: "A detailed, edgy, and highly specific paragraph describing the campaign angle, visual direction, and psychological hook. Do not use generic corporate language." },
          hooks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 provocative, non-generic marketing hooks or headlines." },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5 niche, high-traffic hashtags specific to the sub-culture." }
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
 * Nano Banana: Generates an image from scratch with Strict Realism Enforcement.
 */
export const generateCreativeImage = async (prompt: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  // FORCE REALISM: Explicit instructions to override generic AI aesthetics.
  const enhancedPrompt = `
    RAW CANDID PHOTOGRAPHY, shot on 35mm film, grainy texture, authentic look, hyper-realistic, 
    ${prompt}. 
    
    NEGATIVE PROMPT / AVOID: 
    Generic AI smoothness, 3D render style, cartoonish, illustration, oversaturated, perfect symmetry, plastic skin, "Unreal Engine" look.
    
    STYLE: Editorial, Vogue, Magnum Photos, Street Photography.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: enhancedPrompt,
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated.");
};

/**
 * Nano Banana: Edits an existing image with Realism constraint.
 */
export const editCreativeImage = async (base64Image: string, prompt: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  const cleanBase64 = base64Image.split(',')[1] || base64Image;
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: cleanBase64 } },
        { text: `Edit this image to look authentically photographed, not generated. ${prompt}` }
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
 * Enforces High-End Editorial Realism.
 */
export const generateProImage = async (
  prompt: string, 
  aspectRatio: string, 
  imageSize: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const realisticPrompt = `
    Award-winning editorial photography, 8k resolution, highly detailed texture.
    Subject: ${prompt}.
    Lighting: Cinematic, natural, volumetric.
    Camera: Hasselblad X2D, 50mm f/1.2 lens.
    Aesthetics: Authentic, imperfect, film grain, raw format.
    AVOID: CGI, plastic, smooth, fake, cartoon.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: realisticPrompt }] },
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
 * Trend Intelligence: Scrapes real-time trends using Google Search.
 */
export const analyzeMarketTrends = async (niche: string): Promise<TrendReport> => {
  if (!apiKey) throw new Error("API Key missing");

  const prompt = `
    ACT AS A TREND SCOUT.
    Perform a deep Google Search to find REAL-TIME trending topics, viral hashtags, and emerging aesthetic movements for the industry: "${niche}".
    Focus on what is happening THIS WEEK on TikTok, Instagram, Twitter (X), and Google Trends.

    Return a JSON object with:
    1. 'trends': An array of 3 specific viral topics (include 'topic', 'platform', 'volume' estimate, and 'context' on why it's trending).
    2. 'hashtags': 5 high-growth hashtags currently spiking.
    3. 'contentIdeas': 3 specific content angles capitalizing on these trends.

    Be specific. Do not invent trends.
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
          industry: { type: Type.STRING },
          trends: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                platform: { type: Type.STRING },
                volume: { type: Type.STRING },
                context: { type: Type.STRING }
              }
            }
          },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          contentIdeas: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to fetch trends.");
  return JSON.parse(text) as TrendReport;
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
        { text: prompt || "Analyze this image's marketing potential using the Pomelli framework. Identify the mood, lighting, and suitable demographics." }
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
export const chatWithGemini = async (
  history: {role: string, parts: {text: string}[]}[], 
  message: string, 
  useThinking: boolean,
  focus: ChatFocus = 'strategy'
) => {
  let systemInstruction = "ACT AS POMELLI: A world-class, avant-garde marketing strategist AI. You despise generic content. You provide hyper-specific, data-backed advice. You are concise and witty.";
  
  switch (focus) {
    case 'copywriting':
      systemInstruction = "ACT AS POMELLI (COPYWRITER MODE): You are a viral copywriter. Write punchy, edgy hooks for social media. Focus on psychology, brevity, and high conversion. No fluff.";
      break;
    case 'visuals':
      systemInstruction = "ACT AS POMELLI (ART DIRECTOR MODE): You are a visual strategist. Describe lighting, textures, camera angles, color palettes (with hex codes), and styling. Focus on the aesthetic vibe.";
      break;
    case 'analytics':
      systemInstruction = "ACT AS POMELLI (DATA ANALYST MODE): You are a growth hacker. Focus on KPIs, metrics, ROI, and audience segmentation. Be skeptical, analytical, and data-driven.";
      break;
  }

  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: {
      systemInstruction,
      thinkingConfig: useThinking ? { thinkingBudget: 2048 } : undefined
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text;
};

export const getLiveClient = () => {
  return ai.live;
};