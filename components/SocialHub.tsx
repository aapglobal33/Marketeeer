import React, { useState } from 'react';
import { SocialMetrics, TrendReport } from '../types';
import { analyzeMarketTrends } from '../services/geminiService';
import { Button } from './Button';
import { Input } from './Input';
import { Instagram, Facebook, Twitter, Linkedin, Link2, Trash2, CheckCircle, BarChart3, RefreshCw, Globe, Sparkles, TrendingUp, Search } from 'lucide-react';

interface Props {
  metrics: SocialMetrics[];
  onUpdate: (updatedMetrics: SocialMetrics[]) => void;
}

export const SocialHub: React.FC<Props> = ({ metrics, onUpdate }) => {
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null);
  const [tempHandle, setTempHandle] = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  // Trend Scout State
  const [trendNiche, setTrendNiche] = useState('');
  const [trendReport, setTrendReport] = useState<TrendReport | null>(null);
  const [scouting, setScouting] = useState(false);

  const handleConnect = async (platform: string) => {
    if (!tempHandle) return;
    setLoading(platform);
    
    // Simulate API verification delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const updated = metrics.map(m => {
      if (m.platform === platform) {
        return {
          ...m,
          connected: true,
          handle: tempHandle,
          followers: Math.floor(Math.random() * 50000) + 1000,
          engagementRate: Number((Math.random() * 8 + 1).toFixed(1)),
          trendingTopics: ['#Summer', '#Tech', '#Viral'].map(t => t + Math.floor(Math.random()*10)),
          lastSync: Date.now()
        };
      }
      return m;
    });

    onUpdate(updated);
    setLoading(null);
    setEditingPlatform(null);
    setTempHandle('');
  };

  const handleDisconnect = (platform: string) => {
    const updated = metrics.map(m => {
      if (m.platform === platform) {
        return {
          ...m,
          connected: false,
          handle: undefined,
          followers: 0,
          engagementRate: 0,
          trendingTopics: [],
          lastSync: 0
        };
      }
      return m;
    });
    onUpdate(updated);
  };

  const handleScanTrends = async () => {
    if (!trendNiche) return;
    setScouting(true);
    setTrendReport(null);
    try {
      const report = await analyzeMarketTrends(trendNiche);
      setTrendReport(report);
    } catch (e) {
      console.error(e);
    } finally {
      setScouting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-10">
      
      {/* Header */}
      <div className="bg-[#121214] rounded-3xl border border-[#27272a] p-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white mb-2">Social Data Hub</h2>
          <p className="text-gray-400 max-w-2xl">
            Link your brand's social media handles and scan the web for viral movements. 
            Gemini actively scrapes Google Trends and Social Media to keep you ahead of the curve.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Connected Accounts */}
        <div className="lg:col-span-1 space-y-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Connected Channels</h3>
          <div className="space-y-4">
          {metrics.map((metric) => (
            <div key={metric.platform} className={`rounded-2xl border p-4 transition-all ${metric.connected ? 'bg-[#18181b] border-indigo-500/30' : 'bg-[#121214] border-[#27272a]'}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    metric.platform === 'instagram' ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 text-white' :
                    metric.platform === 'facebook' ? 'bg-blue-600 text-white' :
                    metric.platform === 'twitter' ? 'bg-black border border-gray-700 text-white' :
                    'bg-blue-700 text-white'
                  }`}>
                    {metric.platform === 'instagram' && <Instagram className="w-5 h-5" />}
                    {metric.platform === 'facebook' && <Facebook className="w-5 h-5" />}
                    {metric.platform === 'twitter' && <Twitter className="w-5 h-5" />}
                    {metric.platform === 'linkedin' && <Linkedin className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white capitalize">{metric.platform}</h3>
                    {metric.connected ? (
                      <p className="text-xs text-indigo-400">@{metric.handle}</p>
                    ) : (
                      <p className="text-xs text-gray-500">Offline</p>
                    )}
                  </div>
                </div>
                
                {metric.connected && (
                  <button 
                    onClick={() => handleDisconnect(metric.platform)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {!metric.connected && (
                <div className="mt-3">
                  {editingPlatform === metric.platform ? (
                    <div className="space-y-2">
                      <Input 
                        placeholder={`Handle...`}
                        value={tempHandle}
                        onChange={e => setTempHandle(e.target.value)}
                        className="mb-0 text-xs py-2"
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => handleConnect(metric.platform)}
                          isLoading={loading === metric.platform}
                          className="flex-1 text-xs py-2"
                        >
                          Verify
                        </Button>
                        <Button 
                          variant="secondary" 
                          className="text-xs py-2"
                          onClick={() => { setEditingPlatform(null); setTempHandle(''); }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button 
                      variant="secondary" 
                      className="w-full text-xs py-2"
                      onClick={() => setEditingPlatform(metric.platform)}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
          </div>
        </div>

        {/* Right Column: Trend Scout (New Feature) */}
        <div className="lg:col-span-2">
          <div className="bg-[#121214] border border-[#27272a] rounded-3xl p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center">
                   <Globe className="w-5 h-5 text-indigo-400 animate-pulse" />
                 </div>
                 <div>
                   <h3 className="text-xl font-bold text-white">Trend Intelligence</h3>
                   <p className="text-xs text-gray-500">Real-time web scraping via Gemini</p>
                 </div>
              </div>
              
              <div className="flex gap-2">
                 <input 
                   placeholder="Enter Industry (e.g. Sustainable Fashion)"
                   className="bg-[#18181b] border border-[#27272a] rounded-full px-4 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none w-64"
                   value={trendNiche}
                   onChange={e => setTrendNiche(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && handleScanTrends()}
                 />
                 <Button onClick={handleScanTrends} isLoading={scouting} icon={<Search className="w-4 h-4"/>}>
                   Scan
                 </Button>
              </div>
            </div>

            <div className="flex-1 bg-[#18181b] rounded-2xl border border-[#27272a] p-1 overflow-hidden relative min-h-[400px]">
               {!trendReport && !scouting && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                    <Sparkles className="w-12 h-12 mb-4 opacity-20" />
                    <p>Enter an industry niche to scout for viral trends.</p>
                 </div>
               )}

               {scouting && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-400">
                    <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                    <p className="animate-pulse">Scraping social media & Google Trends...</p>
                 </div>
               )}

               {trendReport && !scouting && (
                 <div className="h-full overflow-y-auto custom-scrollbar p-6 space-y-8 animate-fade-in">
                    
                    {/* Top Trends */}
                    <section>
                      <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4"/> Viral Movements
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {trendReport.trends.map((trend, i) => (
                          <div key={i} className="bg-[#09090b] p-4 rounded-xl border border-[#27272a] hover:border-indigo-500/50 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-bold text-gray-500 bg-[#18181b] px-2 py-1 rounded capitalize">{trend.platform}</span>
                              <span className="text-[10px] text-green-400 font-mono">{trend.volume}</span>
                            </div>
                            <h5 className="font-bold text-white mb-2 leading-tight">"{trend.topic}"</h5>
                            <p className="text-xs text-gray-400 leading-relaxed">{trend.context}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Hashtags & Ideas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <section>
                          <h4 className="text-sm font-bold text-pink-400 uppercase tracking-widest mb-4">Rising Hashtags</h4>
                          <div className="flex flex-wrap gap-2">
                            {trendReport.hashtags.map((tag, i) => (
                              <span key={i} className="px-3 py-1.5 bg-pink-500/10 text-pink-300 rounded-lg text-xs font-medium border border-pink-500/20">
                                {tag}
                              </span>
                            ))}
                          </div>
                       </section>

                       <section>
                          <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4">Content Opportunities</h4>
                          <ul className="space-y-3">
                            {trendReport.contentIdeas.map((idea, i) => (
                              <li key={i} className="flex gap-3 text-sm text-gray-300">
                                <span className="text-emerald-500 font-bold">•</span>
                                {idea}
                              </li>
                            ))}
                          </ul>
                       </section>
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};