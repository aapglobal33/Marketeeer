import React, { useState, useRef, useEffect } from 'react';
import { chatWithGemini, getLiveClient } from '../services/geminiService';
import { ChatMessage, ChatFocus } from '../types';
import { Button } from './Button';
import { Input } from './Input';
import { Mic, MicOff, MessageSquare, BrainCircuit, Play, StopCircle, PenTool, Palette, BarChart, Zap } from 'lucide-react';
import { LiveServerMessage, Modality } from '@google/genai';

export const LiveMarketing: React.FC = () => {
  const [mode, setMode] = useState<'chat' | 'voice'>('chat');
  
  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex gap-4 p-1 bg-slate-800/50 rounded-lg w-fit">
        <button
          onClick={() => setMode('chat')}
          className={`px-4 py-2 rounded-md flex items-center gap-2 transition-all ${mode === 'chat' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <MessageSquare className="w-4 h-4" /> Chat Assistant
        </button>
        <button
          onClick={() => setMode('voice')}
          className={`px-4 py-2 rounded-md flex items-center gap-2 transition-all ${mode === 'voice' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <Mic className="w-4 h-4" /> Live Brainstorm
        </button>
      </div>

      <div className="flex-1 bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden">
        {mode === 'chat' ? <ChatInterface /> : <VoiceInterface />}
      </div>
    </div>
  );
};

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingMode, setThinkingMode] = useState(false);
  const [focusMode, setFocusMode] = useState<ChatFocus>('strategy');

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Convert internal chat format to API history format
      // IMPORTANT: Do NOT include the current userMsg in history, as sendMessage sends it.
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await chatWithGemini(history, userMsg.text, thinkingMode, focusMode);
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: responseText || "I couldn't generate a response.",
        isThinking: thinkingMode
      }]);
    } catch (e: any) {
      console.error("Gemini Chat Interface Error:", {
        message: e.message,
        name: e.name,
        stack: e.stack,
        context: {
          userInputPreview: userMsg.text.substring(0, 50),
          isThinkingMode: thinkingMode,
          historyLength: messages.length,
          focusMode
        }
      });
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: `System Error: ${e.message || "Failed to communicate with Gemini."}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const focusOptions: {id: ChatFocus, label: string, icon: React.ReactNode}[] = [
    { id: 'strategy', label: 'Strategy', icon: <Zap className="w-3 h-3"/> },
    { id: 'copywriting', label: 'Copywriting', icon: <PenTool className="w-3 h-3"/> },
    { id: 'visuals', label: 'Visuals', icon: <Palette className="w-3 h-3"/> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart className="w-3 h-3"/> },
  ];

  return (
    <div className="h-full flex flex-col p-4">
      {/* Focus Mode Selector */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 custom-scrollbar">
        {focusOptions.map(opt => (
          <button
            key={opt.id}
            onClick={() => setFocusMode(opt.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
              focusMode === opt.id 
                ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {opt.icon} {opt.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <BrainCircuit className="w-12 h-12 mb-2 opacity-50" />
            <p>Ask me anything. Current Focus: <span className="text-indigo-400 font-bold capitalize">{focusMode}</span></p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-xl ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-slate-700 text-slate-200'
            }`}>
              {msg.isThinking && (
                <div className="flex items-center gap-1 text-xs text-indigo-300 mb-1 border-b border-white/10 pb-1">
                  <BrainCircuit className="w-3 h-3" /> Deep Thinking
                </div>
              )}
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-700 text-slate-200 p-3 rounded-xl animate-pulse">
               Thinking...
             </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <input 
            type="checkbox" 
            id="thinking" 
            checked={thinkingMode} 
            onChange={e => setThinkingMode(e.target.checked)}
            className="rounded border-slate-600 bg-slate-700 text-indigo-500 focus:ring-indigo-500"
          />
          <label htmlFor="thinking" className="cursor-pointer flex items-center gap-1">
            <BrainCircuit className="w-3 h-3" /> Enable Deep Thinking (Gemini 3 Pro)
          </label>
        </div>
        <div className="flex gap-2">
          <Input 
            className="mb-0 flex-1" 
            placeholder={`Ask Pomelli (${focusMode} mode)...`}
            value={input} 
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <Button onClick={handleSend} disabled={isLoading} icon={<MessageSquare className="w-4 h-4"/>}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );
};

const VoiceInterface: React.FC = () => {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("Ready to connect");
  
  // Audio Lifecycle Refs
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null); // Input context
  const outputAudioContextRef = useRef<AudioContext | null>(null); // Output context
  const mediaStreamRef = useRef<MediaStream | null>(null);
  
  // Playback Queue State
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    setStatus("Connecting...");
    try {
      const liveClient = getLiveClient();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // Initialize Input Audio Context
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = audioCtx;

      // Initialize Output Audio Context (Persistent)
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      outputAudioContextRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      // Setup Input Stream
      const source = audioCtx.createMediaStreamSource(stream);
      const scriptProcessor = audioCtx.createScriptProcessor(4096, 1, 1);
      
      // Connect to Gemini
      const sessionPromise = liveClient.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: 'You are an expert marketing consultant. Be concise, energetic, and helpful.',
        },
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Session Opened");
            setStatus("Connected! Start speaking.");
            setActive(true);
            
            // Audio Process Logic
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Interruption
            if (msg.serverContent?.interrupted) {
               console.log("Interruption signal received. Clearing audio queue.");
               activeSourcesRef.current.forEach(src => {
                 try { src.stop(); } catch(e) {}
               });
               activeSourcesRef.current.clear();
               // Reset cursor to current time
               if (outputAudioContextRef.current) {
                 nextStartTimeRef.current = outputAudioContextRef.current.currentTime;
               }
               return;
            }

            // Handle Audio Output
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              await queueAudio(audioData);
            }
          },
          onclose: (e) => {
            console.log("Gemini Live Session Closed", e);
            setStatus("Disconnected");
            setActive(false);
          },
          onerror: (e: any) => {
            console.error("Gemini Live API Error Event:", e);
            setStatus(`Connection Error: ${e.message || "Stream interrupted"}`);
            setActive(false);
          }
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (e: any) {
      console.error("Gemini Live Session Initialization Failed:", e);
      setStatus(`Failed to connect: ${e.message || "Check console"}`);
    }
  };

  const queueAudio = async (base64String: string) => {
    try {
      const ctx = outputAudioContextRef.current;
      if (!ctx) return;

      const audioBuffer = await decodeAudioData(decode(base64String), ctx);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      // Cleanup source on end
      source.onended = () => {
        activeSourcesRef.current.delete(source);
      };

      // Gapless playback scheduling
      // Ensure we don't schedule in the past
      const startTime = Math.max(ctx.currentTime, nextStartTimeRef.current);
      source.start(startTime);
      
      // Update cursor
      nextStartTimeRef.current = startTime + audioBuffer.duration;
      activeSourcesRef.current.add(source);

    } catch (e) {
      console.error("Audio Playback Error:", e);
    }
  };

  const stopSession = async () => {
    try {
      if (sessionRef.current) {
        const session = await sessionRef.current;
        session.close();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (outputAudioContextRef.current) {
        outputAudioContextRef.current.close();
      }
      
      activeSourcesRef.current.clear();
      nextStartTimeRef.current = 0;

    } catch (e) {
      console.error("Error stopping session:", e);
    } finally {
      setActive(false);
      setStatus("Ready to connect");
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      {/* Visualizer Background Effect */}
      {active && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 bg-indigo-500/20 rounded-full animate-ping"></div>
          <div className="w-48 h-48 bg-indigo-500/30 rounded-full animate-pulse absolute"></div>
        </div>
      )}

      <div className="z-10 bg-slate-900/80 p-8 rounded-2xl border border-slate-700 backdrop-blur-md">
        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 transition-all ${active ? 'bg-red-500/20 text-red-500 shadow-lg shadow-red-500/20' : 'bg-indigo-500/20 text-indigo-500'}`}>
          {active ? <Mic className="w-10 h-10 animate-pulse" /> : <MicOff className="w-10 h-10" />}
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2">{active ? "Listening..." : "Live Brainstorm"}</h2>
        <p className="text-slate-400 mb-8">{status}</p>

        <div className="flex justify-center">
          {!active ? (
            <Button onClick={startSession} className="px-8 py-4 text-lg rounded-full" icon={<Play className="w-5 h-5" />}>
              Start Conversation
            </Button>
          ) : (
             <Button onClick={stopSession} variant="danger" className="px-8 py-4 text-lg rounded-full" icon={<StopCircle className="w-5 h-5" />}>
              End Session
            </Button>
          )}
        </div>
      </div>
      
      <div className="absolute bottom-6 text-sm text-slate-500">
        Powered by Gemini Live API (Native Audio)
      </div>
    </div>
  );
};

// --- Audio Utils ---

function createPcmBlob(data: Float32Array): { data: string, mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  const uint8 = new Uint8Array(int16.buffer);
  let binary = '';
  for(let i=0; i<uint8.length; i++) binary += String.fromCharCode(uint8[i]);
  return {
    data: btoa(binary),
    mimeType: 'audio/pcm;rate=16000',
  };
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length;
  const buffer = ctx.createBuffer(1, frameCount, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}