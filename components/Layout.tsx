
import React from 'react';
import { Home, ClipboardList, Settings, Sparkle, Radio } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'bookings' | 'admin';
  setActiveTab: (tab: 'home' | 'bookings' | 'admin') => void;
  onLiveClick?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLiveClick }) => {
  return (
    <div className="min-h-screen pb-24 max-w-md mx-auto bg-slate-950 shadow-2xl border-x border-slate-900 relative">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-10 h-10 flex items-center justify-center">
            {/* Using brand logo colors in a stylized SVG if image isn't reachable, 
                but assumes logo.png is the primary choice */}
            <img 
              src="https://raw.githubusercontent.com/stackblitz/stackblitz-images/main/homie-care-logo-icon.png" 
              alt="Logo" 
              className="w-full h-full object-contain"
              onError={(e) => {
                // Fallback to a styled version of the house if image fails
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            {/* Fallback House Icon with Brand Colors */}
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center border border-[#008DA5]/30">
              <Home size={20} className="text-[#008DA5]" />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center">
              <span className="text-xl font-black text-[#008DA5] tracking-tighter leading-none">Homie</span>
              <span className="text-xl font-black text-[#F47321] tracking-tighter leading-none">Care</span>
            </div>
            <span className="text-[7px] font-bold text-slate-500 uppercase tracking-[0.25em] mt-0.5">Your Home, Our Care</span>
          </div>
        </div>
        
        <button 
          onClick={onLiveClick}
          className="flex items-center gap-2 bg-[#6BB200]/10 hover:bg-[#6BB200]/20 px-3 py-1.5 rounded-full border border-[#6BB200]/20 transition-all group"
        >
          <div className="relative">
            <Radio size={12} className="text-[#6BB200] group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-[#6BB200] rounded-full animate-ping opacity-40"></div>
          </div>
          <span className="text-[10px] font-black text-[#6BB200] uppercase tracking-widest">Live Support</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="px-6 py-4">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-950/90 backdrop-blur-lg border-t border-slate-900 flex justify-around py-4 px-2 z-50 shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'home' ? 'text-[#F47321]' : 'text-slate-600'}`}
        >
          <Home size={22} className={activeTab === 'home' ? 'drop-shadow-[0_0_8px_rgba(244,115,33,0.4)]' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('bookings')}
          className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'bookings' ? 'text-[#F47321]' : 'text-slate-600'}`}
        >
          <ClipboardList size={22} className={activeTab === 'bookings' ? 'drop-shadow-[0_0_8px_rgba(244,115,33,0.4)]' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Orders</span>
        </button>
        <button 
          onClick={() => setActiveTab('admin')}
          className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'admin' ? 'text-[#F47321]' : 'text-slate-600'}`}
        >
          <Settings size={22} className={activeTab === 'admin' ? 'drop-shadow-[0_0_8px_rgba(244,115,33,0.4)]' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Admin</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
