
import React from 'react';
import { CheckCircle, ShieldCheck, Info, X, Star, Sparkles, Award, TrendingDown, Timer, ReceiptText } from 'lucide-react';
import { ServicePackage, ServiceCategory } from '../types';
import { SERVICES } from '../constants';

interface ServiceDetailProps {
  category: ServiceCategory;
  packages: ServicePackage[];
  onClose: () => void;
  onSelectPackage: (pkg: ServicePackage) => void;
}

const CATEGORY_DATA: Record<ServiceCategory, { description: string; inclusions: string[]; gradient: string; avgTime: string }> = {
  'AC': {
    description: "Professional AC maintenance and repair to keep you cool and comfortable.",
    inclusions: [
      "Jet wash cleaning for indoor & outdoor units.",
      "Gas pressure check & electrical wiring inspection.",
      "Comprehensive cooling test & drainage clearing."
    ],
    avgTime: "45-60 mins",
    gradient: "from-blue-900 to-indigo-950"
  },
  'Washing Machine': {
    description: "Expert repair and servicing for all front-load and top-load washing machines.",
    inclusions: [
      "Deep tub cleaning and descaling process.",
      "Filter cleaning and drum balance check.",
      "Electrical component safety audit."
    ],
    avgTime: "30-45 mins",
    gradient: "from-purple-900 to-slate-950"
  },
  'Electrician': {
    description: "Certified electricians for safe and reliable electrical installations and repairs.",
    inclusions: [
      "Genuine spare parts with warranty.",
      "Load testing and safety grounding check.",
      "Post-service cleanup and testing."
    ],
    avgTime: "20-40 mins",
    gradient: "from-amber-900 to-slate-950"
  },
  'Plumber': {
    description: "High-quality plumbing services for leakages, installations, and maintenance.",
    inclusions: [
      "Leakage detection using modern tools.",
      "High-grade sealant and fitting replacements.",
      "Pressure testing and blockage clearing."
    ],
    // Added missing properties to fix type error
    avgTime: "30-50 mins",
    gradient: "from-cyan-900 to-slate-950"
  },
  'Cleaning': {
    description: "Hospital-grade deep cleaning for a germ-free and sparkling home.",
    inclusions: [
      "Eco-friendly, non-toxic cleaning agents.",
      "High-pressure vacuuming and scrubbing.",
      "Dedicated focus on corners and hidden spots."
    ],
    avgTime: "120-180 mins",
    gradient: "from-emerald-900 to-slate-950"
  }
};

const ServiceDetail: React.FC<ServiceDetailProps> = ({ category, packages, onClose, onSelectPackage }) => {
  const currentData = CATEGORY_DATA[category];
  const serviceInfo = SERVICES.find(s => s.id === category);

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950 overflow-y-auto animate-in slide-in-from-bottom duration-500 ease-out">
      {/* Header Image/Background Area */}
      <div className={`relative h-64 bg-gradient-to-br ${currentData.gradient} flex items-end p-8 overflow-hidden`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full -mr-20 -mt-20"></div>
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 bg-white/10 backdrop-blur-md text-white w-10 h-10 rounded-full flex items-center justify-center border border-white/20 hover:bg-white/20 transition-all z-20"
        >
          <X size={20} />
        </button>

        <div className="relative z-10 w-full">
          <div className="flex items-center gap-2 mb-3">
             <div className="bg-amber-500 p-1 rounded-md shadow-lg shadow-amber-500/20">
               <Award size={14} className="text-slate-950" />
             </div>
             <span className="text-[10px] font-black text-amber-400 uppercase tracking-[0.2em]">Verified Experts</span>
          </div>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white shadow-xl">
              {serviceInfo?.icon}
            </div>
            <h1 className="text-4xl font-black text-white leading-none tracking-tighter">{category}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={10} fill="#FACC15" color="#FACC15" />
              ))}
            </div>
            <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">4.9 (12.4k Bookings)</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8 -mt-6 relative z-10 bg-slate-950 rounded-t-[32px]">
        <section className="pt-2">
          <p className="text-slate-300 text-sm leading-relaxed font-medium">
            {currentData.description}
          </p>
        </section>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <Timer className="text-indigo-400" size={20} />
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Avg. Duration</p>
              <p className="text-xs font-bold text-slate-200">{currentData.avgTime}</p>
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <TrendingDown className="text-emerald-400" size={20} />
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Avg. Saving</p>
              <p className="text-xs font-bold text-slate-200">Fixed Rate</p>
            </div>
          </div>
        </div>

        {/* Package List */}
        <section className="pb-10">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Select Service Package</h2>
          <div className="space-y-6">
            {packages.map(pkg => {
              const estimatedParts = Math.round(pkg.price * 0.15);
              const totalEstimate = pkg.price + estimatedParts;
              
              return (
                <div 
                  key={pkg.id} 
                  className="bg-slate-900 border border-slate-800 rounded-[32px] p-6 hover:border-amber-500/40 transition-all group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-600/5 blur-3xl group-hover:bg-amber-600/10 transition-all"></div>
                  
                  <div className="mb-6 relative z-10">
                    <h3 className="font-black text-xl text-slate-100 group-hover:text-amber-400 transition-colors">{pkg.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{pkg.description}</p>
                  </div>

                  {/* Pricing Breakdown Card */}
                  <div className="bg-slate-950/80 border border-slate-800/50 rounded-2xl p-5 mb-6 relative z-10">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-800/50 pb-2">
                      <ReceiptText size={14} className="text-amber-500" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estimated Pricing</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-400">Service Labor Fee</span>
                        <span className="text-xs font-bold text-slate-200">₹{pkg.price}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-400">Estimated Materials</span>
                        <span className="text-xs font-bold text-slate-200">~ ₹{estimatedParts}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-800 flex justify-between items-end">
                        <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Total Estimate</span>
                        <span className="text-2xl font-black text-white">₹{totalEstimate}</span>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => onSelectPackage(pkg)}
                    className="w-full bg-white text-slate-950 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl hover:bg-amber-500 hover:text-white flex items-center justify-center gap-2 active:scale-95"
                  >
                    Proceed with this Plan
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-slate-900/30 rounded-3xl p-6 border border-slate-900 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles size={40} className="text-indigo-400" />
          </div>
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-5">Package Inclusions</h2>
          <ul className="space-y-4">
            {currentData.inclusions.map((item, idx) => (
              <li key={idx} className="flex gap-3 items-start group">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <CheckCircle size={12} className="text-emerald-500" />
                </div>
                <span className="text-sm text-slate-200 font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex items-start gap-4 p-5 bg-amber-500/5 rounded-2xl border border-amber-500/10">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
            <Info size={18} className="text-amber-500" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Pricing Policy</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Labor charges are fixed. Material costs are based on actual MRP and market rates. Your technician will provide a final quote after initial inspection.
            </p>
          </div>
        </section>

        <div className="flex flex-col items-center gap-3 py-8 border-t border-slate-900">
          <div className="flex items-center gap-2 opacity-40">
            <ShieldCheck size={16} />
            <span className="text-[9px] font-black uppercase tracking-widest">100% Genuine Service</span>
          </div>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter text-center">
            Background Verified Professionals • No Hidden Charges
          </p>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
