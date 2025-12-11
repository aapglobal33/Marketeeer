import React, { useState, useEffect } from 'react';
import { generateCampaignStrategy } from '../services/geminiService';
import { MarketingData, LoadingState, SocialMetrics, GeneratedImage } from '../types';
import { Button } from './Button';
import { Input, TextArea } from './Input';
import { LocationScout } from './LocationScout';
import { SocialConnect } from './SocialConnect';
import { 
  Wand2, Target, Hash, FileText, Link as LinkIcon, Globe, 
  Instagram, Facebook, LayoutTemplate, Send, ArrowRight,
  TrendingUp, Activity, PieChart, Users, MapPin
} from 'lucide-react';

interface Props {
  onStrategyGenerated: (data: MarketingData) => void;
  socialMetrics: SocialMetrics[];
  onSocialConnect: (platform: 'instagram' | 'facebook' | 'twitter' | 'linkedin') => void;
  onSocialDisconnect: (platform: 'instagram' | 'facebook' | 'twitter' | 'linkedin') => void;
  existingData: MarketingData | null;
  generatedAssets?: GeneratedImage[];
}

export const CampaignBuilder: React.FC<Props> = ({ 
  onStrategyGenerated, 
  socialMetrics, 
  onSocialConnect, 
  onSocialDisconnect,
  existingData,
  generatedAssets = []
}) => {
  // Form State
  const [productName, setProductName] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState('');
  const [website, setWebsite] = useState('');
  const [googleMaps, setGoogleMaps] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);

  // View State
  const [showSetup, setShowSetup] = useState(!existingData);

  useEffect(() => {
    if (existingData) setShowSetup(false);
  }, [existingData]);

  const handleGenerate = async () => {
    if (!productName || !description) {
      console.warn("Validation Error: Product name and description are required.");
      return;
    }
    
    setStatus(LoadingState.LOADING);
    console.log("Initiating campaign generation strategy...", {
      product: productName,
      campaign: campaignName,
      audience
    });

    try {
      const data = await generateCampaignStrategy(
        productName, 
        campaignName,
        description, 
        audience,
        {
          website: website || undefined,
          instagram: instagram || undefined,
          facebook: facebook || undefined,
          googleMaps: googleMaps || undefined
        },
        socialMetrics
      );

      // Validate response structure
      if (!data || typeof data.strategy !== 'string' || !Array.isArray(data.hooks)) {
        console.error("Invalid Data Format Received:", data);
        throw new Error("AI returned malformed data structure.");
      }

      console.log("Strategy generated successfully:", data);
      onStrategyGenerated(data);
      setStatus(LoadingState.SUCCESS);
      setShowSetup(false);
    } catch (e: any) {
      console.error("Campaign Generation Failed:", e);
      if (e instanceof SyntaxError) {
         console.error("JSON Parsing Error: The model output was not valid JSON.");
      }
      setStatus(LoadingState.ERROR);
    }
  };

  // --- Campaign Setup View (Modal-like or Full Screen) ---
  if (showSetup) {
    return (
      <div className="max-w-3xl mx-auto pt-10 animate-fade-in">
        <div className="bg-[#121214] p-8 rounded-3xl border border-[#27272a] shadow-2xl">
          <div className="flex items-center gap-4 mb-8 border-b border-[#27272a] pb-6">
            <div className="p-3 bg-red-500/10 rounded-2xl">
              <LayoutTemplate className="w-8 h-8 text-[#FF4D4D]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">New Campaign Generator</h2>
              <p className="text-gray-400">Initialize your AI-powered marketing brief</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Core Details</h3>
              <Input 
                label="Product / Business Name" 
                placeholder="e.g. Nike"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
              <Input 
                label="Campaign Name" 
                placeholder="e.g. Air Max 'Move' Launch"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
              <Input 
                label="Target Audience" 
                placeholder="e.g. Urban runners, 18-30"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
              <TextArea 
                label="Description & Goals" 
                placeholder="What are we selling and what is the goal?"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-4">
               <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Data Sources</h3>
               <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] space-y-3">
                  <Input 
                    label="Website"
                    placeholder="https://"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="!mb-0"
                  />
                  <div className="relative">
                    <Input 
                      label="Google Maps Link"
                      placeholder="https://maps.app.goo.gl/..."
                      value={googleMaps}
                      onChange={(e) => setGoogleMaps(e.target.value)}
                      className="!mb-0"
                    />
                    <MapPin className="absolute right-3 top-9 w-4 h-4 text-gray-600 pointer-events-none" />
                  </div>
                  <Input 
                    label="Instagram"
                    placeholder="@handle"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    className="!mb-0"
                  />
               </div>
               
               <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                 <p className="text-xs text-gray-400 mb-3">Connect live accounts for real-time data ingestion:</p>
                 <div className="flex flex-wrap gap-2">
                   {socialMetrics.map(m => (
                     <button
                       key={m.platform}
                       onClick={() => m.connected ? onSocialDisconnect(m.platform) : onSocialConnect(m.platform)}
                       className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border transition-all ${m.connected ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50' : 'bg-[#27272a] text-gray-400 border-transparent hover:border-gray-600'}`}
                     >
                       {m.platform === 'instagram' && <Instagram className="w-3 h-3"/>}
                       {m.platform === 'facebook' && <Facebook className="w-3 h-3"/>}
                       {m.platform.charAt(0).toUpperCase() + m.platform.slice(1)}
                     </button>
                   ))}
                 </div>
               </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
             {status === LoadingState.ERROR && (
                <span className="text-red-400 text-sm mr-4 self-center">Strategy generation failed. Check console.</span>
             )}
            <Button 
              onClick={handleGenerate} 
              isLoading={status === LoadingState.LOADING}
              className="px-8"
              icon={<Wand2 className="w-4 h-4" />}
            >
              Generate Strategy
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // --- Main Dashboard View ---
  return (
    <div className="h-full flex flex-col md:flex-row gap-6 animate-fade-in">
      
      {/* Left Column: Strategy Brief (RFP Summary style) */}
      <div className="w-full md:w-1/3 flex flex-col gap-6">
        <div className="flex-1 bg-[#121214] rounded-3xl border border-[#27272a] p-6 flex flex-col shadow-xl">
           <div className="flex items-center justify-between mb-6">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF4D4D] to-orange-600 flex items-center justify-center">
                 <FileText className="w-4 h-4 text-white" />
               </div>
               <h3 className="font-bold text-lg text-gray-100">Strategy Brief</h3>
             </div>
             <button onClick={() => setShowSetup(true)} className="text-xs text-gray-500 hover:text-white">Edit Inputs</button>
           </div>

           <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Objective</h4>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {existingData?.strategy}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Key Hooks</h4>
                <ul className="space-y-2">
                  {existingData?.hooks.map((hook, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-300 bg-[#18181b] p-3 rounded-xl border border-[#27272a]">
                      <span className="text-[#FF4D4D] font-bold">{i+1}.</span>
                      {hook}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                 <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Hashtags</h4>
                 <div className="flex flex-wrap gap-2">
                   {existingData?.hashtags.map(t => (
                     <span key={t} className="px-2 py-1 bg-[#18181b] text-gray-400 text-xs rounded-md border border-[#27272a]">{t}</span>
                   ))}
                 </div>
              </div>
           </div>

           <div className="mt-6 pt-4 border-t border-[#27272a]">
             <div className="relative">
               <input 
                 className="w-full bg-[#18181b] rounded-full pl-4 pr-10 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#FF4D4D]"
                 placeholder="Ask a question about this strategy..."
               />
               <button className="absolute right-2 top-2 p-1.5 bg-[#FF4D4D] rounded-full text-white hover:bg-red-500">
                 <ArrowRight className="w-3 h-3" />
               </button>
             </div>
           </div>
        </div>
      </div>

      {/* Right Column: Dashboard Widgets */}
      <div className="w-full md:w-2/3 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
        
        {/* Campaign Header Card */}
        <div className="bg-[#121214] rounded-3xl border border-[#27272a] p-6 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF4D4D] opacity-5 blur-[100px] rounded-full pointer-events-none"></div>
           <div className="relative z-10 flex justify-between items-start">
             <div>
                <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">"{campaignName || productName || 'Untitled Campaign'}"</h1>
                <p className="text-gray-400 max-w-lg text-sm">{description || 'No description provided.'}</p>
             </div>
             <div className="flex -space-x-2">
               {/* Mock asset previews */}
               {generatedAssets.slice(0, 3).map((asset, i) => (
                 <div key={asset.id} className="w-12 h-12 rounded-full border-2 border-[#121214] overflow-hidden bg-gray-800">
                   <img src={asset.url} className="w-full h-full object-cover" />
                 </div>
               ))}
               <div className="w-12 h-12 rounded-full border-2 border-[#121214] bg-[#27272a] flex items-center justify-center text-xs font-bold text-gray-400">
                 +{generatedAssets.length > 3 ? generatedAssets.length - 3 : 0}
               </div>
             </div>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           {socialMetrics.map(m => (
             <div key={m.platform} className="bg-[#121214] rounded-2xl border border-[#27272a] p-4 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-400 text-xs font-medium capitalize">{m.platform}</span>
                  {m.platform === 'instagram' ? <Instagram className="w-4 h-4 text-[#FF4D4D]"/> : 
                   m.platform === 'facebook' ? <Facebook className="w-4 h-4 text-blue-500"/> :
                   <Globe className="w-4 h-4 text-gray-500"/>}
                </div>
                <div className="mt-auto">
                   <div className="text-2xl font-bold text-white mb-1">
                     {m.connected ? (m.followers / 1000).toFixed(1) + 'k' : '-'}
                   </div>
                   <div className="text-xs text-gray-500">Followers</div>
                </div>
             </div>
           ))}
           <div className="bg-[#121214] rounded-2xl border border-[#27272a] p-4 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400 text-xs font-medium">Total Reach</span>
                <Users className="w-4 h-4 text-emerald-500"/>
              </div>
              <div className="mt-auto">
                 <div className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
                   278M <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded">+5.4%</span>
                 </div>
                 <div className="text-xs text-gray-500">Estimated Audience</div>
              </div>
           </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Reach Chart */}
           <div className="bg-[#121214] rounded-3xl border border-[#27272a] p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h4 className="text-white font-bold">Reach</h4>
                  <p className="text-xs text-gray-500">Performance over time</p>
                </div>
                <TrendingUp className="w-4 h-4 text-[#FF4D4D]" />
              </div>
              
              {/* CSS Bar Chart */}
              <div className="h-32 flex items-end justify-between gap-2">
                 {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                   <div key={i} className="w-full bg-[#18181b] rounded-t-sm relative group">
                     <div 
                       className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#FF4D4D]/20 to-[#FF4D4D] rounded-t-sm transition-all duration-500"
                       style={{ height: `${h}%` }}
                     ></div>
                   </div>
                 ))}
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-gray-500 font-medium">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
              </div>
           </div>

           {/* Demographics / Radar Chart Mockup */}
           <div className="bg-[#121214] rounded-3xl border border-[#27272a] p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h4 className="text-white font-bold">Audience</h4>
                  <p className="text-xs text-gray-500">Age & Sex Distribution</p>
                </div>
                <PieChart className="w-4 h-4 text-indigo-400" />
              </div>

              <div className="h-32 flex items-center justify-center relative">
                 {/* Visual Mock of Radar/Circle Chart */}
                 <div className="w-24 h-24 rounded-full border-4 border-[#18181b] relative flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="48" cy="48" r="40" stroke="#18181b" strokeWidth="8" fill="none" />
                      <circle cx="48" cy="48" r="40" stroke="#FF4D4D" strokeWidth="8" fill="none" strokeDasharray="251" strokeDashoffset="70" strokeLinecap="round" />
                      <circle cx="48" cy="48" r="40" stroke="#4F46E5" strokeWidth="8" fill="none" strokeDasharray="251" strokeDashoffset="180" strokeLinecap="round" className="opacity-70" />
                    </svg>
                    <div className="absolute text-center">
                      <div className="text-lg font-bold text-white">62%</div>
                      <div className="text-[9px] text-gray-500">Male</div>
                    </div>
                 </div>
                 
                 <div className="ml-6 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="w-2 h-2 rounded-full bg-[#FF4D4D]"></div> Male
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="w-2 h-2 rounded-full bg-[#4F46E5]"></div> Female
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Location Map Widget */}
        <LocationScout />
        
      </div>
    </div>
  );
};