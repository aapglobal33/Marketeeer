import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import { CampaignBuilder } from './components/CampaignBuilder';
import { CreativeStudio } from './components/CreativeStudio';
import { LiveMarketing } from './components/LiveMarketing';
import { Auth } from './components/Auth';
import { MarketingData, GeneratedImage, User, SocialMetrics } from './types';
import { LayoutDashboard, Zap, Image, Sparkles, LogOut, Search, Bell, Settings, UserCircle } from 'lucide-react';

// Enum for basic navigation
enum View {
  STRATEGY = 'STRATEGY',
  STUDIO = 'STUDIO',
  LIVE = 'LIVE'
}

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.STRATEGY);
  const [strategyData, setStrategyData] = useState<MarketingData | null>(null);
  const [assets, setAssets] = useState<GeneratedImage[]>([]);
  const [loading, setLoading] = useState(true);

  // Real-time Social Data Mock State
  const [socialMetrics, setSocialMetrics] = useState<SocialMetrics[]>([
    { platform: 'instagram', connected: false, followers: 0, engagementRate: 0, trendingTopics: [], lastSync: 0 },
    { platform: 'facebook', connected: false, followers: 0, engagementRate: 0, trendingTopics: [], lastSync: 0 },
    { platform: 'twitter', connected: false, followers: 0, engagementRate: 0, trendingTopics: [], lastSync: 0 },
  ]);

  // Handle Authentication Session
  useEffect(() => {
    // Only check auth if configured
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' });
        loadUserData(session.user.id);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '' });
        loadUserData(session.user.id);
      } else {
        setUser(null);
        setAssets([]);
        setStrategyData(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load User Data from Supabase
  const loadUserData = async (userId: string) => {
    try {
      const { data: campaigns } = await supabase
        .from('campaigns')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (campaigns && campaigns.length > 0) {
        setStrategyData(campaigns[0].data);
      }

      const { data: images } = await supabase
        .from('assets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (images) {
        setAssets(images.map((img: any) => ({
          ...img,
          createdAt: new Date(img.created_at).getTime()
        })));
      }
    } catch (e) {
      console.error("Error loading user data", e);
    }
  };

  const handleAssetCreated = async (img: GeneratedImage) => {
    setAssets(prev => [img, ...prev]);
    if (user && isSupabaseConfigured()) {
      await supabase.from('assets').insert({
        id: img.id, user_id: user.id, url: img.url, type: img.type, meta: img.meta || {}, prompt: img.prompt
      });
    }
  };

  const handleStrategyGenerated = async (data: MarketingData) => {
    setStrategyData(data);
    if (user && isSupabaseConfigured()) {
      await supabase.from('campaigns').insert({
        id: crypto.randomUUID(), user_id: user.id, data: data
      });
    }
  };

  const handleSocialConnect = (platform: 'instagram' | 'facebook' | 'twitter') => {
    setSocialMetrics(prev => prev.map(m => {
      if (m.platform === platform) {
        return {
          ...m, connected: true, followers: Math.floor(Math.random() * 50000) + 1000,
          engagementRate: Number((Math.random() * 8).toFixed(1)), trendingTopics: ['SummerSale', 'EcoFriendly'].slice(0, 2), lastSync: Date.now()
        };
      }
      return m;
    }));
  };

  const handleSocialDisconnect = (platform: 'instagram' | 'facebook' | 'twitter') => {
    setSocialMetrics(prev => prev.map(m => {
      if (m.platform === platform) {
        return { ...m, connected: false, followers: 0, engagementRate: 0, trendingTopics: [] };
      }
      return m;
    }));
  };

  if (loading) return <div className="h-screen bg-black flex items-center justify-center text-white">Loading...</div>;

  if (isSupabaseConfigured() && !session) return <Auth />;

  return (
    <div className="flex h-screen bg-[#09090b] text-gray-100 font-sans selection:bg-[#FF4D4D] selection:text-white">
      {/* Sidebar - Minimal Icon Style */}
      <aside className="w-20 lg:w-64 flex-shrink-0 border-r border-[#27272a] flex flex-col py-6 bg-[#050505]">
        <div className="mb-8 px-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-[#FF4D4D] to-red-700 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(255,77,77,0.4)]">
            <Zap className="w-4 h-4 text-white fill-current" />
          </div>
          <span className="hidden lg:block text-xl font-bold tracking-tight text-white">
            Pomelli
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-4">
          <NavButton 
            active={currentView === View.STRATEGY} 
            onClick={() => setCurrentView(View.STRATEGY)} 
            icon={<LayoutDashboard className="w-5 h-5" />} 
            label="Overview" 
          />
          <NavButton 
            active={currentView === View.STUDIO} 
            onClick={() => setCurrentView(View.STUDIO)} 
            icon={<Image className="w-5 h-5" />} 
            label="Studio" 
          />
          <NavButton 
            active={currentView === View.LIVE} 
            onClick={() => setCurrentView(View.LIVE)} 
            icon={<Sparkles className="w-5 h-5" />} 
            label="Live AI" 
          />
        </nav>

        <div className="mt-auto px-4 pt-4 border-t border-[#27272a] space-y-2">
           <div className="hidden lg:block bg-[#121214] p-3 rounded-xl border border-[#27272a]">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center">
                 <UserCircle className="w-5 h-5 text-gray-400" />
               </div>
               <div className="overflow-hidden">
                 <p className="text-sm font-medium text-white truncate">{user?.email?.split('@')[0] || 'Demo User'}</p>
                 <p className="text-xs text-gray-500">Pro Plan</p>
               </div>
             </div>
           </div>
           {user && (
            <button 
              onClick={() => supabase.auth.signOut()}
              className="w-full flex items-center gap-3 px-3 py-2 text-gray-500 hover:text-white transition-colors rounded-lg"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden lg:block text-sm font-medium">Log out</span>
            </button>
           )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative">
        {/* Top Navigation Bar */}
        <header className="h-16 border-b border-[#27272a] bg-[#09090b]/80 backdrop-blur-md flex items-center justify-between px-6 z-20">
          <div className="flex items-center text-sm text-gray-500">
             <span className="hover:text-gray-300 cursor-pointer">Workspace</span>
             <span className="mx-2">/</span>
             <span className="text-white font-medium">
                {currentView === View.STRATEGY ? 'Ad Campaign Generator' : 
                 currentView === View.STUDIO ? 'Creative Asset Lab' : 'Live Intelligence'}
             </span>
          </div>

          <div className="flex items-center gap-4">
             <div className="relative hidden md:block">
               <Search className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
               <input 
                 className="bg-[#121214] border border-[#27272a] rounded-full pl-9 pr-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-[#FF4D4D] w-64 transition-all"
                 placeholder="Search campaigns..."
               />
             </div>
             <button className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-[#18181b] relative">
               <Bell className="w-5 h-5" />
               <span className="absolute top-2 right-2 w-2 h-2 bg-[#FF4D4D] rounded-full"></span>
             </button>
             <button className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-[#18181b]">
               <Settings className="w-5 h-5" />
             </button>
          </div>
        </header>

        {/* Scrollable View Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar bg-black">
          <div className="max-w-[1600px] mx-auto h-full">
            {currentView === View.STRATEGY && (
              <CampaignBuilder 
                onStrategyGenerated={handleStrategyGenerated} 
                socialMetrics={socialMetrics}
                onSocialConnect={handleSocialConnect}
                onSocialDisconnect={handleSocialDisconnect}
                existingData={strategyData}
                generatedAssets={assets}
              />
            )}
            
            {currentView === View.STUDIO && (
              <CreativeStudio 
                generatedImages={assets} 
                onImageCreated={handleAssetCreated} 
              />
            )}

            {currentView === View.LIVE && (
              <LiveMarketing />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-3 rounded-full transition-all group ${
      active 
        ? 'bg-[#18181b] text-white' 
        : 'text-gray-500 hover:text-gray-300 hover:bg-[#121214]'
    }`}
  >
    <div className={`transition-colors ${active ? 'text-[#FF4D4D]' : 'text-gray-500 group-hover:text-gray-300'}`}>
      {icon}
    </div>
    <span className="hidden lg:block font-medium text-sm">{label}</span>
  </button>
);

export default App;