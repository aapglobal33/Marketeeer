import React from 'react';
import { SocialMetrics } from '../types';
import { Button } from './Button';
import { Instagram, Facebook, Twitter, Link2, Activity, TrendingUp, Users } from 'lucide-react';

interface Props {
  metrics: SocialMetrics[];
  onConnect: (platform: 'instagram' | 'facebook' | 'twitter' | 'linkedin') => void;
  onDisconnect: (platform: 'instagram' | 'facebook' | 'twitter' | 'linkedin') => void;
}

export const SocialConnect: React.FC<Props> = ({ metrics, onConnect, onDisconnect }) => {
  return null; // Logic moved to CampaignBuilder setup modal for cleaner UX
};