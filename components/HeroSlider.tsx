
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const SLIDES = [
  {
    // AC Repair Technician
    url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1200&auto=format&fit=crop",
    title: "Expert AC Services",
    subtitle: "Beat the heat with jet-wash cleaning"
  },
  {
    // Deep Home Cleaning / Sanitization
    url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=1200&auto=format&fit=crop",
    title: "Deep Home Cleaning",
    subtitle: "Hospital-grade sanitization for your family"
  },
  {
    // Washing Machine / Large Appliance Repair
    url: "https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?q=80&w=1200&auto=format&fit=crop",
    title: "Appliance Repair",
    subtitle: "Fixing washing machines & microwaves fast"
  },
  {
    // General Maintenance / Electrician
    url: "https://images.unsplash.com/photo-1558389186-438424b00a32?q=80&w=1200&auto=format&fit=crop",
    title: "Trusted Maintenance",
    subtitle: "Bihar's top-rated technicians at your door"
  }
];

const HeroSlider: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrent(current === SLIDES.length - 1 ? 0 : current + 1);
  const prevSlide = () => setCurrent(current === 0 ? SLIDES.length - 1 : current - 1);

  return (
    <div className="relative w-full h-[220px] rounded-[32px] overflow-hidden group shadow-2xl border border-slate-900 mb-8 bg-slate-900">
      {/* Slides */}
      {SLIDES.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out transform ${
            index === current ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
          }`}
        >
          {/* Fallback Gradient in case image fails */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 to-slate-950"></div>
          
          <img
            src={slide.url}
            alt={slide.title}
            className="w-full h-full object-cover brightness-[0.4] transition-opacity duration-500"
            loading={index === 0 ? "eager" : "lazy"}
            onError={(e) => {
              // Hide broken image and let fallback gradient show
              (e.currentTarget as HTMLImageElement).style.opacity = '0';
            }}
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
          
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex items-center gap-2 mb-1.5 animate-in slide-in-from-left duration-500">
              <Sparkles size={12} className="text-amber-500" />
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Premium Service</span>
            </div>
            <h2 className="text-2xl font-black text-white leading-tight tracking-tighter mb-1 animate-in slide-in-from-left duration-700">
              {slide.title}
            </h2>
            <p className="text-xs text-slate-300 font-medium animate-in slide-in-from-left duration-1000">
              {slide.subtitle}
            </p>
          </div>
        </div>
      ))}

      {/* Controls */}
      <button 
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-slate-900"
        aria-label="Previous slide"
      >
        <ChevronLeft size={16} />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-slate-900"
        aria-label="Next slide"
      >
        <ChevronRight size={16} />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`h-1 rounded-full transition-all duration-300 ${
              index === current ? 'w-4 bg-amber-500' : 'w-1 bg-white/20'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
