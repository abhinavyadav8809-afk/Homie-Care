
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { X, Mic, MicOff, PhoneOff, Loader2, MessageSquare, Radio } from 'lucide-react';

interface LiveSupportProps {
  onClose: () => void;
}

// Audio helper functions as per guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const LiveSupport: React.FC<LiveSupportProps> = ({ onClose }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcription, setTranscription] = useState<{ role: string; text: string }[]>([]);
  const [currentJoyText, setCurrentJoyText] = useState('');
  const [currentUserText, setCurrentUserText] = useState('');

  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const stopAllAudio = useCallback(() => {
    sourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const cleanup = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    stopAllAudio();
  }, [stopAllAudio]);

  const connectToJoy = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: "You are Joy, a warm and friendly home services coordinator for Homie Care. You help people in Indian cities like Lucknow and Indore book repairs for ACs, Plumbers, and more. Keep your tone professional yet informal, like a helpful neighbor. Use Indian English. Help users with service related queries or just talk about how we can make their home life better.",
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
              setCurrentJoyText(prev => prev + message.serverContent!.outputTranscription!.text);
            } else if (message.serverContent?.inputTranscription) {
              setCurrentUserText(prev => prev + message.serverContent!.inputTranscription!.text);
            }

            if (message.serverContent?.turnComplete) {
              setTranscription(prev => [
                ...prev,
                { role: 'user', text: currentUserText },
                { role: 'joy', text: currentJoyText }
              ]);
              setCurrentUserText('');
              setCurrentJoyText('');
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              stopAllAudio();
            }
          },
          onerror: (e) => {
            console.error('Live Support Error:', e);
            cleanup();
            setIsConnected(false);
            setIsConnecting(false);
          },
          onclose: () => {
            cleanup();
            setIsConnected(false);
            setIsConnecting(false);
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to connect:', err);
      setIsConnecting(false);
      cleanup();
    }
  };

  const disconnect = () => {
    cleanup();
    setIsConnected(false);
    onClose();
  };

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
      <div className="w-full max-w-md flex flex-col h-full bg-slate-900 rounded-[40px] border border-slate-800 shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="px-8 py-6 flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                <Radio className={`${isConnected ? 'text-amber-500 animate-pulse' : 'text-slate-600'}`} size={24} />
              </div>
              {isConnected && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-ping"></div>
              )}
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Online Support</h3>
              <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Joy is ready to help</p>
            </div>
          </div>
          <button onClick={disconnect} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <X size={24} />
          </button>
        </div>

        {/* Live Visualizer Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
          <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-700 ${
            isConnected ? 'bg-indigo-600 shadow-[0_0_60px_rgba(79,70,229,0.3)]' : 'bg-slate-800'
          }`}>
            {isConnected ? (
              <div className="flex gap-1 items-end h-8">
                {[...Array(6)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1 bg-white rounded-full animate-bounce" 
                    style={{ 
                      height: `${20 + Math.random() * 80}%`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  ></div>
                ))}
              </div>
            ) : (
              <PhoneOff className="text-slate-600" size={32} />
            )}
          </div>
          
          <div className="mt-10 text-center space-y-2">
            <p className="text-xl font-bold text-white">
              {isConnected ? 'Speaking with Joy...' : isConnecting ? 'Connecting to Joy...' : 'Talk to us live'}
            </p>
            <p className="text-xs text-slate-500 max-w-[200px] mx-auto leading-relaxed">
              {isConnected ? 'Joy is listening. Go ahead and tell us your problem.' : 'Connect for real-time voice assistance and troubleshooting.'}
            </p>
          </div>

          {/* Real-time Transcription Display */}
          <div className="mt-12 w-full space-y-4 max-h-40 overflow-y-auto no-scrollbar">
            {transcription.slice(-2).map((t, i) => (
              <div key={i} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                <div className={`px-4 py-2 rounded-2xl text-[11px] font-medium max-w-[80%] ${
                  t.role === 'user' ? 'bg-slate-800 text-slate-400' : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
                }`}>
                  {t.text}
                </div>
              </div>
            ))}
            {(currentJoyText || currentUserText) && (
              <div className={`flex ${currentUserText ? 'justify-end' : 'justify-start'}`}>
                <div className="px-4 py-2 rounded-2xl text-[11px] font-bold text-white bg-slate-800/50 animate-pulse">
                  {currentUserText || currentJoyText}...
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="p-8 bg-slate-950/50 border-t border-slate-800">
          {!isConnected && !isConnecting ? (
            <button 
              onClick={connectToJoy}
              className="w-full bg-amber-600 text-white py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-amber-600/20 hover:bg-amber-500 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              <Radio size={20} />
              Connect Live
            </button>
          ) : (
            <div className="flex gap-4">
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`flex-1 py-5 rounded-3xl flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-widest transition-all border ${
                  isMuted ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
                {isMuted ? 'Unmute' : 'Mute'}
              </button>
              <button 
                onClick={disconnect}
                className="flex-1 bg-red-600 text-white py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-red-600/10 active:scale-[0.98]"
              >
                <PhoneOff size={18} />
                End Session
              </button>
            </div>
          )}
          
          <div className="mt-6 flex items-center justify-center gap-2 opacity-30">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Secure Live Connection</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveSupport;
