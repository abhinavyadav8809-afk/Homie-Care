
import React, { useState } from 'react';
import { Sparkles, Loader2, Search, MessageSquareCode, Radio, Volume2, MapPin, ExternalLink } from 'lucide-react';
import { getDiagnosticHelp, generateSpeech, getNearbyPlaces, PlaceResult } from '../services/geminiService';
import { AIRecommendation } from '../types';
import AIChatBot from './AIChatBot';

interface AIDiagnosticProps {
  onLiveTrigger?: () => void;
}

const AIDiagnostic: React.FC<AIDiagnosticProps> = ({ onLiveTrigger }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIRecommendation | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [loadingMaps, setLoadingMaps] = useState(false);
  const [places, setPlaces] = useState<PlaceResult[]>([]);

  const handleDiagnose = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setPlaces([]);
    const diagnosis = await getDiagnosticHelp(query);
    setResult(diagnosis);
    setLoading(false);
  };

  const handlePlayAudio = async () => {
    if (!result || isPlayingAudio) return;
    setIsPlayingAudio(true);
    const textToSpeak = `Based on your issue, the probable cause is ${result.probableIssue}. We recommend ${result.recommendedService} service. The estimated cost is ${result.estimatedCost}.`;
    
    const audioData = await generateSpeech(textToSpeak);
    if (audioData) {
      const audio = new Audio(`data:audio/mp3;base64,${audioData}`);
      audio.onended = () => setIsPlayingAudio(false);
      audio.play();
    } else {
      setIsPlayingAudio(false);
    }
  };

  const handleFindNearby = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setLoadingMaps(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const searchQuery = result ? `Hardware stores for ${result.probableIssue}` : "Hardware stores";
        const results = await getNearbyPlaces(searchQuery, position.coords.latitude, position.coords.longitude);
        setPlaces(results);
        setLoadingMaps(false);
      },
      (error) => {
        console.error("Location error:", error);
        setLoadingMaps(false);
        alert("Unable to retrieve your location for Maps Grounding.");
      }
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white mb-8 shadow-2xl overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#F47321]/5 blur-[60px] rounded-full -mr-16 -mt-16"></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-[#F47321]" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Homie Diagnostic</h2>
        </div>
        <button 
          onClick={onLiveTrigger}
          className="flex items-center gap-1.5 bg-[#6BB200]/10 border border-[#6BB200]/20 text-[#6BB200] px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest animate-pulse hover:bg-[#6BB200]/20 transition-all"
        >
          <Radio size={10} />
          Go Live
        </button>
      </div>
      
      <h3 className="text-xl font-bold mb-4">Describe the home issue</h3>
      
      <div className="relative z-10">
        <textarea
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-[#F47321]/50 transition-all resize-none h-28 text-sm"
          placeholder="e.g. AC is making a strange noise..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          onClick={handleDiagnose}
          disabled={loading || !query.trim()}
          className="absolute bottom-3 right-3 bg-[#008DA5] text-white p-2.5 rounded-lg shadow-xl shadow-[#008DA5]/20 hover:bg-[#007a8f] disabled:opacity-50 transition-all"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
        </button>
      </div>

      {result && (
        <div className="mt-6 bg-[#F47321]/5 rounded-xl p-5 border border-[#F47321]/10 animate-fade-in relative z-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-1 h-1 bg-[#F47321] rounded-full"></div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#F47321]">Analysis Result</h4>
            </div>
            <button 
              onClick={handlePlayAudio}
              disabled={isPlayingAudio}
              className={`p-1.5 rounded-full transition-all ${isPlayingAudio ? 'bg-[#F47321] text-white animate-pulse' : 'bg-slate-900 text-[#F47321] hover:bg-slate-800'}`}
              title="Listen to diagnosis"
            >
              <Volume2 size={14} />
            </button>
          </div>
          
          <p className="text-sm font-medium text-slate-200 mb-4 leading-relaxed">{result.probableIssue}</p>
          
          <div className="flex flex-wrap gap-2 mb-6">
            <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-md">
              <span className="text-[10px] text-slate-500 block">Category</span>
              <span className="text-[11px] font-bold text-[#F47321]">{result.recommendedService}</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-md">
              <span className="text-[10px] text-slate-500 block">Est. Cost</span>
              <span className="text-[11px] font-bold text-[#6BB200]">₹{result.estimatedCost}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button 
              onClick={() => setShowChat(true)}
              className="flex items-center justify-center gap-2 bg-slate-950/50 border border-slate-800 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest text-[#008DA5] hover:text-white hover:border-[#008DA5]/50 transition-all"
            >
              <MessageSquareCode size={14} />
              Chat Assistant
            </button>
            <button 
              onClick={handleFindNearby}
              disabled={loadingMaps}
              className="flex items-center justify-center gap-2 bg-slate-950/50 border border-slate-800 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest text-[#6BB200] hover:text-white hover:border-[#6BB200]/50 transition-all"
            >
              {loadingMaps ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
              Find Stores
            </button>
          </div>

          {places.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Recommended Resources</p>
              {places.map((place, idx) => (
                <a 
                  key={idx} 
                  href={place.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 hover:border-[#6BB200]/50 transition-all group"
                >
                  <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{place.title}</span>
                  <ExternalLink size={12} className="text-slate-600 group-hover:text-[#6BB200]" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {showChat && (
        <AIChatBot 
          initialProblem={query} 
          diagnosis={result}
          onClose={() => setShowChat(false)} 
        />
      )}
    </div>
  );
};

export default AIDiagnostic;
