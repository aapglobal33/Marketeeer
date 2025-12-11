export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface User {
  id: string;
  email: string;
}

export interface SocialMetrics {
  platform: 'instagram' | 'facebook' | 'twitter';
  connected: boolean;
  followers: number;
  engagementRate: number;
  trendingTopics: string[];
  lastSync: number;
}

export interface Campaign {
  id: string;
  user_id?: string;
  name?: string;
  data: MarketingData;
  created_at: string;
}

export interface GeneratedImage {
  id: string;
  user_id?: string;
  url: string; // Data URL or Web URL
  prompt: string;
  createdAt: number;
  type: 'generated' | 'edited' | 'pro-generated' | 'video';
  meta?: {
    model?: string;
    aspectRatio?: string;
    resolution?: string;
  };
}

export interface MarketingData {
  strategy: string;
  hooks: string[];
  hashtags: string[];
  sourceUrls?: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export interface MapLocation {
  title: string;
  uri?: string;
}