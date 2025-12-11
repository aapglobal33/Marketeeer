import React, { useState } from 'react';
import { findMarketingLocations } from '../services/geminiService';
import { MapLocation, LoadingState } from '../types';
import { MapPin, Search, Navigation } from 'lucide-react';
import { Button } from './Button';

export const LocationScout: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{text: string, locations: MapLocation[]} | null>(null);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);

  const handleSearch = async () => {
    if (!query) return;
    setStatus(LoadingState.LOADING);
    try {
      const data = await findMarketingLocations(query);
      setResults(data);
      setStatus(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(LoadingState.ERROR);
    }
  };

  return (
    <div className="bg-[#121214] rounded-3xl border border-[#27272a] p-6 flex flex-col h-full min-h-[300px]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-orange-500" /> Geographic Insights
          </h2>
          <p className="text-xs text-gray-500">Find venues & local competitors</p>
        </div>
      </div>

      <div className="relative mb-4">
        <input 
          className="w-full bg-[#18181b] border border-[#27272a] rounded-xl pl-10 pr-12 py-3 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-orange-500"
          placeholder="Search locations..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        <button 
          onClick={handleSearch} 
          disabled={status === LoadingState.LOADING}
          className="absolute right-2 top-2 p-1.5 bg-[#27272a] rounded-lg hover:bg-[#3f3f46] text-gray-300"
        >
          <Navigation className="w-3 h-3" />
        </button>
      </div>

      <div className="flex-1 bg-[#18181b] rounded-2xl border border-[#27272a] p-1 overflow-hidden relative">
        {/* Mock Map Background */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/World_map_blank_without_borders.svg/2000px-World_map_blank_without_borders.svg.png')] bg-cover bg-center grayscale invert"></div>
        
        {results ? (
           <div className="relative z-10 p-4 space-y-2 h-full overflow-y-auto custom-scrollbar">
             <p className="text-xs text-gray-400 mb-2 italic">{results.text}</p>
             {results.locations.map((loc, i) => (
               <a 
                 key={i} 
                 href={loc.uri} 
                 target="_blank" 
                 rel="noreferrer"
                 className="flex items-center gap-3 p-3 bg-[#09090b]/80 backdrop-blur-sm rounded-xl border border-[#27272a] hover:border-orange-500/50 transition-all group"
               >
                 <div className="p-2 bg-orange-500/10 rounded-lg group-hover:bg-orange-500/20">
                   <MapPin className="w-4 h-4 text-orange-500" />
                 </div>
                 <span className="text-sm text-gray-200 truncate">{loc.title}</span>
               </a>
             ))}
           </div>
        ) : (
          <div className="relative z-10 h-full flex items-center justify-center text-gray-600 text-xs">
            Enter a query to scout locations
          </div>
        )}
      </div>
    </div>
  );
};