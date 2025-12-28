
import React, { useMemo } from 'react';
import { CheckCircle2, ShieldCheck, ArrowRight, Phone, Zap, User, Clock, MapPin, Navigation } from 'lucide-react';
import { Booking } from '../types';

interface BookingConfirmationProps {
  booking: Booking;
  onClose: () => void;
  onViewOrders: () => void;
}

const BookingConfirmation: React.FC<BookingConfirmationProps> = ({ booking, onClose, onViewOrders }) => {
  const arrivalDetails = useMemo(() => {
    const now = new Date();
    const bufferMinutes = 45;
    const arrivalTime = new Date(now.getTime() + bufferMinutes * 60000);
    return {
      time: arrivalTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      buffer: bufferMinutes
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-start overflow-y-auto animate-in fade-in duration-500">
      <div className="w-full max-w-md px-6 py-10 flex flex-col items-center">
        
        <div className="relative mb-8 mt-4">
          <div className="absolute inset-0 bg-[#6BB200]/30 blur-[60px] rounded-full scale-150 animate-pulse"></div>
          <div className="relative w-24 h-24 bg-[#6BB200] rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(107,178,0,0.4)] border-4 border-slate-950">
            <CheckCircle2 size={48} className="text-white drop-shadow-lg" />
          </div>
          <div className="absolute -top-1 -right-1 text-[#F47321] animate-bounce"><Zap size={18} fill="currentColor" /></div>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-white mb-2 tracking-tighter italic uppercase">Confirmed!</h2>
          <p className="text-slate-400 text-sm font-medium px-8 leading-relaxed">
            Your request for <span className="text-white font-bold">{booking.packageName}</span> is successful.
          </p>
        </div>

        <div className="w-full relative mb-8 group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#F47321]/50 to-[#008DA5]/50 rounded-[32px] blur opacity-30"></div>
          <div className="relative w-full bg-slate-900 border border-slate-800 rounded-[32px] p-6 overflow-hidden shadow-2xl">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-xl bg-[#F47321]/10 flex items-center justify-center text-[#F47321] border border-[#F47321]/20">
                <Clock size={16} />
              </div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Estimated Arrival</h3>
            </div>
            
            <p className="text-4xl font-black text-white tracking-tighter mb-1">
              {arrivalDetails.time}
            </p>
            <span className="text-[10px] font-black text-[#6BB200] uppercase tracking-widest">Technician Dispatched</span>
          </div>
        </div>

        <div className="w-full flex flex-col gap-3.5">
          <button 
            onClick={onViewOrders}
            className="w-full bg-[#008DA5] text-white py-4.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#007a8f] transition-all flex items-center justify-center gap-2 shadow-2xl active:scale-[0.98]"
          >
            Track Order Details <ArrowRight size={14} />
          </button>
          
          <button 
            onClick={onClose}
            className="w-full bg-slate-900 text-slate-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest border border-slate-800 hover:text-white transition-all active:scale-[0.98]"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
