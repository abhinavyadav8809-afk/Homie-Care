
import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { ChatMessage, AIRecommendation } from '../types';
import { startChatSession } from '../services/geminiService';
import { Chat, GenerateContentResponse } from '@google/genai';

interface AIChatBotProps {
  initialProblem: string;
  diagnosis?: AIRecommendation | null;
  onClose: () => void;
}

const AIChatBot: React.FC<AIChatBotProps> = ({ initialProblem, diagnosis, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current = startChatSession(initialProblem, diagnosis);
    
    // Set initial message based on context
    const initialMsg = diagnosis 
      ? `I can explain more about the ${diagnosis.probableIssue} or the estimated cost of ${diagnosis.estimatedCost}. What would you like to know?`
      : `I understand you're having an issue with: "${initialProblem}". How can I help you more specifically?`;
      
    setMessages([{ role: 'model', text: initialMsg }]);
  }, [initialProblem, diagnosis]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || !chatRef.current) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      // Add a placeholder message for the model
      setMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      const streamResult = await chatRef.current.sendMessageStream({ message: userMsg });
      
      let accumulatedText = '';
      
      for await (const chunk of streamResult) {
        const responseChunk = chunk as GenerateContentResponse;
        const text = responseChunk.text;
        if (text) {
          accumulatedText += text;
          setMessages(prev => {
            const newMessages = [...prev];
            // Update the last message (which is the model's placeholder)
            if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'model') {
              newMessages[newMessages.length - 1] = { 
                ...newMessages[newMessages.length - 1], 
                text: accumulatedText 
              };
            }
            return newMessages;
          });
        }
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => {
        const newMessages = [...prev];
        // Replace the empty placeholder or append error
        if (newMessages.length > 0 && newMessages[newMessages.length - 1].text === '') {
           newMessages[newMessages.length - 1].text = "Sorry, I encountered a technical issue. Please try again.";
        } else {
           newMessages.push({ role: 'model', text: "Technical error. Please try again later." });
        }
        return newMessages;
      });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/90 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in zoom-in duration-300">
      <div className="bg-slate-900 w-full max-w-md h-[80vh] sm:h-[600px] flex flex-col rounded-t-[40px] sm:rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative">
        
        {/* Decorative Background Blur */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>

        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 backdrop-blur-md relative z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center border border-indigo-400/20 shadow-lg shadow-indigo-500/20">
                <Bot className="text-white" size={20} />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900"></div>
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Homie AI</h3>
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={8} />
                Smart Assistant
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar relative z-10">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
              <div className={`max-w-[85%] px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-sm' 
                : 'bg-slate-800/80 border border-slate-700/50 text-slate-200 rounded-tl-sm'
              }`}>
                {m.text}
                {/* Show cursor only on the last message if it's from model and typing is active */}
                {m.role === 'model' && i === messages.length - 1 && isTyping && (
                  <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-indigo-400 animate-pulse"></span>
                )}
              </div>
            </div>
          ))}
          {isTyping && messages[messages.length - 1]?.text === '' && (
             <div className="flex justify-start">
               <div className="bg-slate-800/50 px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-700/50 flex items-center gap-2">
                 <Loader2 size={14} className="text-indigo-400 animate-spin" />
                 <span className="text-xs text-slate-500 font-medium">Thinking...</span>
               </div>
             </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950/80 backdrop-blur-md border-t border-slate-800 relative z-10">
          <div className="flex gap-2">
            <input 
              type="text" 
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-5 py-3.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50 placeholder-slate-600 transition-all shadow-inner"
              placeholder="Type your question here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="bg-indigo-600 text-white w-12 rounded-xl hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center active:scale-95"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatBot;
