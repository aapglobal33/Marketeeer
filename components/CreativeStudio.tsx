import React, { useState, useRef } from 'react';
import { 
  generateCreativeImage, 
  editCreativeImage, 
  generateProImage, 
  generateVideo, 
  analyzeImage 
} from '../services/geminiService';
import { GeneratedImage, LoadingState } from '../types';
import { Button } from './Button';
import { TextArea } from './Input';
import { 
  Image as ImageIcon, Sparkles, Upload, Download, RefreshCw, 
  Palette, Video, Microscope, Crown, MonitorPlay, Layers, X
} from 'lucide-react';

interface Props {
  generatedImages: GeneratedImage[];
  onImageCreated: (img: GeneratedImage) => void;
}

type Tab = 'standard' | 'pro' | 'video' | 'analyze';

const THEMES = ['Abstract', 'Minimalist', 'Technology', 'Nature', 'Urban', 'Lifestyle', 'Business', 'Fashion'];

export const CreativeStudio: React.FC<Props> = ({ generatedImages, onImageCreated }) => {
  const [activeTab, setActiveTab] = useState<Tab>('standard');
  const [prompt, setPrompt] = useState('');
  const [theme, setTheme] = useState(THEMES[0]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  
  // Pro Settings
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [resolution, setResolution] = useState('1K');
  
  // Analysis Result
  const [analysisText, setAnalysisText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---

  const handleStandardGenerate = async () => {
    let finalPrompt = prompt;
    
    // Auto-generate prompt from theme if empty
    // MODIFIED: Ensure fallback prompts are hyper-realistic and non-generic
    if (!finalPrompt && !selectedImage) {
      finalPrompt = `Authentic, candid photograph of ${theme.toLowerCase()} subject, shot on Kodak Portra 400, natural lighting, film grain, street photography style, imperfect composition.`;
    }

    if (!finalPrompt) return;

    setStatus(LoadingState.LOADING);
    try {
      const base64 = await generateCreativeImage(finalPrompt);
      const newImg: GeneratedImage = {
        id: crypto.randomUUID(),
        url: base64,
        prompt: finalPrompt,
        createdAt: Date.now(),
        type: 'generated'
      };
      onImageCreated(newImg);
      setSelectedImage(newImg);
      setStatus(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(LoadingState.ERROR);
    }
  };

  const handleProGenerate = async () => {
    if (!prompt) return;
    setStatus(LoadingState.LOADING);
    try {
      const base64 = await generateProImage(prompt, aspectRatio, resolution);
      const newImg: GeneratedImage = {
        id: crypto.randomUUID(),
        url: base64,
        prompt: prompt,
        createdAt: Date.now(),
        type: 'pro-generated',
        meta: { aspectRatio, resolution }
      };
      onImageCreated(newImg);
      setSelectedImage(newImg);
      setStatus(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(LoadingState.ERROR);
    }
  };

  const handleEdit = async () => {
    if (!selectedImage || !prompt) return;
    setStatus(LoadingState.LOADING);
    try {
      const base64 = await editCreativeImage(selectedImage.url, prompt);
      const newImg: GeneratedImage = {
        id: crypto.randomUUID(),
        url: base64,
        prompt: `Edit: ${prompt}`,
        createdAt: Date.now(),
        type: 'edited'
      };
      onImageCreated(newImg);
      setSelectedImage(newImg);
      setStatus(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(LoadingState.ERROR);
    }
  };

  const handleVideoGenerate = async () => {
    // Veo generation
    if (!prompt) return;
    
    setStatus(LoadingState.LOADING);
    try {
      // Use selected image if available as starting frame (and NOT a video itself)
      const baseImage = (selectedImage && selectedImage.type !== 'video') ? selectedImage.url : undefined;
      
      const videoBase64 = await generateVideo(prompt, baseImage);
      const newImg: GeneratedImage = {
        id: crypto.randomUUID(),
        url: videoBase64,
        prompt: `Video: ${prompt}`,
        createdAt: Date.now(),
        type: 'video'
      };
      onImageCreated(newImg);
      setSelectedImage(newImg);
      setStatus(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(LoadingState.ERROR);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setStatus(LoadingState.LOADING);
    try {
      const text = await analyzeImage(selectedImage.url, prompt);
      setAnalysisText(text);
      setStatus(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setStatus(LoadingState.ERROR);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const newImg: GeneratedImage = {
          id: crypto.randomUUID(),
          url: base64,
          prompt: 'User Upload',
          createdAt: Date.now(),
          type: 'generated'
        };
        onImageCreated(newImg);
        setSelectedImage(newImg);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Render Helpers ---

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Control Panel */}
      <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 shadow-xl backdrop-blur-sm">
        
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-700/50 pb-4">
          <TabButton active={activeTab === 'standard'} onClick={() => setActiveTab('standard')} icon={<Palette className="w-4 h-4"/>} label="Nano Banana" />
          <TabButton active={activeTab === 'pro'} onClick={() => setActiveTab('pro')} icon={<Crown className="w-4 h-4 text-yellow-500"/>} label="Pro Gen" />
          <TabButton active={activeTab === 'video'} onClick={() => setActiveTab('video')} icon={<Video className="w-4 h-4 text-pink-500"/>} label="Veo Video" />
          <TabButton active={activeTab === 'analyze'} onClick={() => setActiveTab('analyze')} icon={<Microscope className="w-4 h-4 text-emerald-500"/>} label="Analysis" />
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">
            {activeTab === 'standard' && "Creative Studio"}
            {activeTab === 'pro' && "Pro Generation Studio"}
            {activeTab === 'video' && "Veo Video Lab"}
            {activeTab === 'analyze' && "Image Intelligence"}
          </h2>
          
          <div className="flex gap-2">
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden" 
              accept="image/*"
              onChange={handleFileUpload}
            />
            <Button 
              variant="secondary" 
              onClick={() => fileInputRef.current?.click()}
              icon={<Upload className="w-4 h-4" />}
            >
              Upload Base
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {/* Pro Settings */}
          {activeTab === 'pro' && (
            <div className="flex gap-4 p-3 bg-slate-900/50 rounded-lg">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Aspect Ratio</label>
                <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)} className="bg-slate-800 border border-slate-700 rounded text-sm px-2 py-1 text-white">
                  {['1:1', '4:3', '3:4', '16:9', '9:16'].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Resolution</label>
                <select value={resolution} onChange={e => setResolution(e.target.value)} className="bg-slate-800 border border-slate-700 rounded text-sm px-2 py-1 text-white">
                  {['1K', '2K', '4K'].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* Veo Settings */}
          {activeTab === 'video' && (
            <div className="bg-slate-900/50 p-3 rounded-lg border border-pink-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1">
                  <Video className="w-3 h-3" /> Veo Mode
                </span>
                <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded">HD 720p • 16:9</span>
              </div>
              
              {selectedImage && selectedImage.type !== 'video' ? (
                <div className="flex items-center gap-3 bg-slate-800 p-2 rounded border border-slate-700">
                  <img src={selectedImage.url} className="w-12 h-12 object-cover rounded bg-black" alt="Reference" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white font-medium truncate">Image Reference Active</p>
                    <p className="text-[10px] text-slate-400 truncate">Video will be generated using this image as the start frame.</p>
                  </div>
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white"
                    title="Clear reference"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Tip: Select an image from the library to use as a starting frame for your video.
                </p>
              )}
            </div>
          )}

          {/* Theme Selector for Standard Tab */}
          {activeTab === 'standard' && !selectedImage && (
             <div className="mb-1">
               <label className="text-xs text-slate-400 block mb-2 flex items-center gap-2">
                 <Layers className="w-3 h-3" /> 
                 Placeholder Theme (used if prompt is empty)
               </label>
               <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                 {THEMES.map(t => (
                   <button
                     key={t}
                     onClick={() => setTheme(t)}
                     className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${
                       theme === t 
                         ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50 shadow-sm shadow-indigo-500/10' 
                         : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600 hover:text-slate-300'
                     }`}
                   >
                     {t}
                   </button>
                 ))}
               </div>
             </div>
          )}

          {/* Prompt Area */}
          <TextArea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              activeTab === 'analyze' ? "Ask something about the image (or leave blank for general analysis)" :
              activeTab === 'video' ? (selectedImage && selectedImage.type !== 'video' ? "Describe how the image should move or transform..." : "Describe a cinematic video scene...") :
              selectedImage && activeTab === 'standard' ? "Describe edits..." :
              `Describe the visual... (Leave empty to generate ${theme} placeholder)`
            }
            rows={2}
          />
          
          {/* Action Buttons */}
          <div className="flex gap-3">
            {activeTab === 'standard' && (
              selectedImage ? (
                <>
                  <Button onClick={handleEdit} isLoading={status === LoadingState.LOADING} className="flex-1" icon={<RefreshCw className="w-4 h-4" />}>Edit Image</Button>
                  <Button variant="secondary" onClick={() => setSelectedImage(null)}>New Canvas</Button>
                </>
              ) : (
                <Button onClick={handleStandardGenerate} isLoading={status === LoadingState.LOADING} className="flex-1" icon={<Sparkles className="w-4 h-4" />}>
                  {prompt ? 'Generate (Fast)' : `Generate ${theme} Placeholder`}
                </Button>
              )
            )}

            {activeTab === 'pro' && (
              <Button onClick={handleProGenerate} isLoading={status === LoadingState.LOADING} className="flex-1 bg-yellow-600 hover:bg-yellow-700" icon={<Crown className="w-4 h-4" />}>Generate Pro Image</Button>
            )}

            {activeTab === 'video' && (
               <Button onClick={handleVideoGenerate} isLoading={status === LoadingState.LOADING} className="flex-1 bg-pink-600 hover:bg-pink-700" icon={<Video className="w-4 h-4" />}>Generate Video (Veo)</Button>
            )}

            {activeTab === 'analyze' && (
              <Button onClick={handleAnalyze} disabled={!selectedImage} isLoading={status === LoadingState.LOADING} className="flex-1 bg-emerald-600 hover:bg-emerald-700" icon={<Microscope className="w-4 h-4" />}>Analyze Image</Button>
            )}
          </div>
          
          {status === LoadingState.ERROR && (
            <p className="text-red-400 text-sm text-center">Operation failed. See console for details.</p>
          )}
        </div>
      </div>

      {/* Workspace Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[400px]">
        {/* Main Canvas */}
        <div className="bg-slate-900 rounded-xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group p-4">
          {selectedImage ? (
            selectedImage.type === 'video' ? (
              <video src={selectedImage.url} controls className="max-w-full max-h-full rounded shadow-lg" />
            ) : (
              <img src={selectedImage.url} alt="Workspace" className="max-w-full max-h-full object-contain rounded shadow-lg" />
            )
          ) : (
            <div className="text-center text-slate-500">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Select or generate an asset</p>
            </div>
          )}

          {/* Analysis Overlay */}
          {activeTab === 'analyze' && analysisText && (
             <div className="absolute inset-0 bg-slate-900/90 p-6 overflow-y-auto backdrop-blur-sm animate-fade-in">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-emerald-400 flex items-center gap-2"><Microscope className="w-4 h-4"/> Image Analysis</h3>
                  <button onClick={() => setAnalysisText('')} className="text-slate-400 hover:text-white">✕</button>
                </div>
                <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">{analysisText}</p>
             </div>
          )}
        </div>

        {/* Gallery */}
        <div className="bg-slate-800/30 rounded-xl p-4 overflow-y-auto max-h-[500px] border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Asset Library</h3>
          <div className="grid grid-cols-2 gap-3">
            {generatedImages.map((img) => (
              <button
                key={img.id}
                onClick={() => setSelectedImage(img)}
                className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedImage?.id === img.id ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-transparent hover:border-slate-500'}`}
              >
                {img.type === 'video' ? (
                   <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                     <Video className="w-8 h-8 text-slate-500" />
                   </div>
                ) : (
                  <img src={img.url} alt="Thumbnail" className="w-full h-full object-cover" />
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 flex items-center justify-between">
                  <p className="text-[10px] text-white truncate px-1">{img.type}</p>
                   {img.type === 'video' && <MonitorPlay className="w-3 h-3 text-white mr-1"/>}
                </div>
              </button>
            ))}
             {generatedImages.length === 0 && (
              <p className="col-span-2 text-center text-slate-500 py-10 text-sm">No assets generated yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${active ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
  >
    {icon} {label}
  </button>
);