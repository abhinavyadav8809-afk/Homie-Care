
import React, { useState, useEffect } from 'react';
import { 
  SERVICES, 
  SERVICE_PACKAGES, 
  TRUST_FEATURES,
  INITIAL_TECHNICIANS,
  TIME_SLOTS,
  CITIES
} from './constants';
import { Booking, ServicePackage, ServiceCategory, Technician, TimeSlot } from './types';
import Layout from './components/Layout';
import BookingForm from './components/BookingForm';
import AIDiagnostic from './components/AIDiagnostic';
import ServiceDetail from './components/ServiceDetail';
import BookingConfirmation from './components/BookingConfirmation';
import LiveSupport from './components/LiveSupport';
import HeroSlider from './components/HeroSlider';
import FAQ from './components/FAQ';
import { Star, Clock, User, CheckCircle2, ClipboardList, ShieldCheck, MessageSquare, Sparkles, UserCheck, Power, Search, LayoutGrid, ListTodo, MapPin, Filter, Hash, CheckSquare, XSquare, CheckCircle, X, SlidersHorizontal, Radio, HelpCircle, ChevronRight, Navigation, ChevronDown } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'bookings' | 'admin'>('home');
  const [adminSubTab, setAdminSubTab] = useState<'requests' | 'availability'>('requests');
  const [adminCityFilter, setAdminCityFilter] = useState<string>('All');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [techSearchQuery, setTechSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>(INITIAL_TECHNICIANS);
  const [showSuccess, setShowSuccess] = useState(false);
  const [assigningBookingId, setAssigningBookingId] = useState<string | null>(null);
  const [showLiveSupport, setShowLiveSupport] = useState(false);
  const [showFAQ, setShowFAQ] = useState(false);

  useEffect(() => {
    const savedBookings = localStorage.getItem('homiecare_bookings');
    if (savedBookings) {
      setBookings(JSON.parse(savedBookings));
    }
    const savedTechs = localStorage.getItem('homiecare_technicians');
    if (savedTechs) {
      setTechnicians(JSON.parse(savedTechs));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('homiecare_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('homiecare_technicians', JSON.stringify(technicians));
  }, [technicians]);

  const handleBookingSubmit = (newBooking: Booking) => {
    setBookings(prev => [newBooking, ...prev]);
    setLastBooking(newBooking);
    setSelectedPackage(null);
    setSelectedCategory(null);
    setShowSuccess(true);
  };

  const handleAssignTechnician = (bookingId: string, techName: string) => {
    setBookings(prev => prev.map(b => 
      b.id === bookingId ? { ...b, status: 'Assigned', technicianName: techName } : b
    ));
    setAssigningBookingId(null);
  };

  const handleCompleteBooking = (bookingId: string) => {
    setBookings(prev => prev.map(b => 
      b.id === bookingId ? { ...b, status: 'Completed' } : b
    ));
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    setBookings(prev => prev.map(b => 
      b.id === bookingId ? { ...b, rating } : b
    ));
  };

  const toggleTechAvailability = (techId: string, slot: TimeSlot) => {
    setTechnicians(prev => prev.map(t => 
      t.id === techId ? { 
        ...t, 
        availability: { ...t.availability, [slot]: !t.availability[slot] } 
      } : t
    ));
  };

  const setAllTechAvailability = (techId: string, status: boolean) => {
    setTechnicians(prev => prev.map(t => {
      if (t.id === techId) {
        const newAvailability = { ...t.availability };
        TIME_SLOTS.forEach(slot => {
          newAvailability[slot] = status;
        });
        return { ...t, availability: newAvailability };
      }
      return t;
    }));
  };

  const filteredBookings = bookings.filter(b => {
    const matchesCity = adminCityFilter === 'All' || b.city === adminCityFilter;
    const matchesSearch = b.customerName.toLowerCase().includes(adminSearchQuery.toLowerCase()) || 
                         b.phone.includes(adminSearchQuery) || 
                         b.id.toLowerCase().includes(adminSearchQuery.toLowerCase());
    return matchesCity && matchesSearch;
  });

  const getCityCount = (city: string) => {
    if (city === 'All') return bookings.length;
    return bookings.filter(b => b.city === city).length;
  };

  const filteredTechs = technicians.filter(t => 
    t.name.toLowerCase().includes(techSearchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(techSearchQuery.toLowerCase())
  );

  const renderHome = () => (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="pt-4 pb-2">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={14} className="text-[#F47321]" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Affordable Luxury Services</span>
        </div>
        <h1 className="text-4xl font-black text-white mb-6 leading-[0.9] tracking-tighter">
          Expert Care,<br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#008DA5] to-[#F47321]">Local Prices.</span>
        </h1>
        
        <HeroSlider />
        
        <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[280px]">Bihar & Jharkhand's most trusted home service partner.</p>
        
        <div className="grid grid-cols-5 gap-3 mt-10">
          {SERVICES.map((s) => (
            <button 
              key={s.id}
              onClick={() => setSelectedCategory(s.id)}
              className="flex flex-col items-center gap-2.5 transition-all active:scale-95 group"
            >
              <div className={`w-14 h-14 ${s.color} rounded-2xl flex items-center justify-center border border-white/5 shadow-2xl transition-all group-hover:scale-105 group-hover:border-[#008DA5]/30`}>
                {s.icon}
              </div>
              <span className="text-[9px] font-bold text-slate-500 text-center uppercase tracking-tighter leading-none group-hover:text-[#F47321] transition-colors">{s.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main CTA & Diagnostic */}
      <AIDiagnostic onLiveTrigger={() => setShowLiveSupport(true)} />

      {/* Trust & Reviews */}
      <section className="bg-slate-900/30 rounded-3xl p-6 border border-slate-900">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-6">The Homie Care Promise</h2>
        <div className="space-y-5">
          {TRUST_FEATURES.map((f, i) => (
            <div key={i} className="flex gap-4 items-start">
              <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center shrink-0 border border-slate-800">
                {/* Fixed TypeScript error by casting f.icon to React.ReactElement with className property */}
                {React.cloneElement(f.icon as React.ReactElement<{ className?: string }>, { className: i % 2 === 0 ? "text-[#6BB200]" : "text-[#F47321]" })}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Entry Point */}
      <section>
        <button 
          onClick={() => setShowFAQ(true)}
          className="w-full bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex items-center justify-between group hover:border-[#008DA5]/30 transition-all active:scale-[0.98]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#008DA5]/10 flex items-center justify-center text-[#008DA5] group-hover:scale-110 transition-transform border border-[#008DA5]/20">
              <HelpCircle size={24} />
            </div>
            <div className="text-left">
              <h3 className="text-sm font-bold text-white group-hover:text-[#008DA5] transition-colors">Questions?</h3>
              <p className="text-[10px] font-medium text-slate-500">Read FAQs & Service Policies</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800 group-hover:bg-[#008DA5] group-hover:text-white group-hover:border-[#008DA5] transition-all">
             <ChevronRight size={14} /> 
          </div>
        </button>
      </section>
    </div>
  );

  const renderBookings = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white">Active Orders</h1>
          <p className="text-slate-500 text-xs mt-1">Ghar ki suvidha, on track.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-400">
          {bookings.length} Total
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-24 bg-slate-900/20 rounded-[32px] border border-slate-900/50">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-slate-800">
            <ClipboardList className="text-slate-700" size={28} />
          </div>
          <p className="text-slate-500 text-sm mb-8 font-medium italic">"Aapne abhi tak kuch book nahi kiya."</p>
          <button 
            onClick={() => setActiveTab('home')}
            className="bg-[#F47321] text-white px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-[#ff8c42] transition-colors shadow-xl shadow-[#F47321]/20"
          >
            Start Booking
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#008DA5]/5 blur-3xl group-hover:bg-[#008DA5]/10 transition-all"></div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center bg-[#F47321] text-white px-2 py-0.5 rounded font-black text-[10px] tracking-widest shadow-lg shadow-[#F47321]/20">
                      <Hash size={10} className="mr-0.5" strokeWidth={4} />
                      {b.id}
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{b.serviceType}</span>
                  </div>
                  <h3 className="font-bold text-slate-100 text-lg leading-tight">{b.packageName}</h3>
                </div>
                <div className={`shrink-0 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                  b.status === 'Pending' ? 'bg-[#F47321]/10 text-[#F47321] border border-[#F47321]/20' : 
                  b.status === 'Assigned' ? 'bg-[#008DA5]/10 text-[#008DA5] border border-[#008DA5]/20' : 
                  'bg-[#6BB200]/10 text-[#6BB200] border border-[#6BB200]/20'
                }`}>
                  {b.status}
                </div>
              </div>
              
              <div className="space-y-3 mb-6 relative z-10">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <Navigation size={14} className="text-slate-600" />
                  <span className="font-medium">Trip ID: <span className="text-slate-300 font-mono">{b.tripId || `TRIP-${b.id}`}</span></span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                   <MapPin size={14} className="text-slate-600" />
                   <span className="font-medium">{b.city}, {b.state} ({b.pincode})</span>
                </div>
                {b.technicianName && (
                  <div className="flex items-center gap-3 text-xs text-[#008DA5] bg-[#008DA5]/5 p-3 rounded-xl border border-[#008DA5]/10">
                    <User size={14} />
                    <span className="font-bold tracking-tight">Expert: {b.technicianName}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3 relative z-10">
                <button className="flex-1 border border-slate-800 bg-slate-950 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Cancel</button>
                <button className="flex-1 bg-[#008DA5] text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[#008DA5]/10">Help</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderAdmin = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white">Homie Console</h1>
          <p className="text-slate-500 text-xs">Internal Management Portal</p>
        </div>
        <div className="bg-[#F47321]/10 text-[#F47321] text-[9px] font-black px-3 py-1.5 rounded-full border border-[#F47321]/20 uppercase tracking-widest">Admin Mode</div>
      </div>

      <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
        <button 
          onClick={() => setAdminSubTab('requests')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${adminSubTab === 'requests' ? 'bg-[#008DA5] text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <ListTodo size={14} />
          Requests
        </button>
        <button 
          onClick={() => setAdminSubTab('availability')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${adminSubTab === 'availability' ? 'bg-[#008DA5] text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <LayoutGrid size={14} />
          Availability
        </button>
      </div>

      {adminSubTab === 'requests' ? (
        <div className="space-y-6">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Search orders..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-[#008DA5]/50 transition-all"
                  value={adminSearchQuery}
                  onChange={(e) => setAdminSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3.5 top-3.5 text-slate-600" size={14} />
              </div>
          </div>
          
          <div className="space-y-4">
            {filteredBookings.map(b => (
              <div key={b.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group hover:border-[#008DA5]/30 transition-all">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#008DA5]/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex justify-between mb-4 relative z-10">
                  <h3 className="font-bold text-white text-lg">{b.customerName}</h3>
                  <p className="text-[#F47321] font-black">₹{SERVICE_PACKAGES.find(p => p.name === b.packageName)?.price || 0}</p>
                </div>
                <button 
                  onClick={() => setAssigningBookingId(b.id)}
                  className="w-full bg-[#008DA5] text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all shadow-xl shadow-[#008DA5]/10"
                >
                  Choose Professional
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6 text-center py-20">
          <p className="text-slate-500 font-bold text-sm tracking-tight italic">Availability tracking active.</p>
        </div>
      )}
    </div>
  );

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      onLiveClick={() => setShowLiveSupport(true)}
    >
      {activeTab === 'home' && renderHome()}
      {activeTab === 'bookings' && renderBookings()}
      {activeTab === 'admin' && renderAdmin()}

      {selectedCategory && (
        <ServiceDetail 
          category={selectedCategory}
          packages={SERVICE_PACKAGES.filter(p => p.category === selectedCategory)}
          onClose={() => setSelectedCategory(null)}
          onSelectPackage={(pkg) => setSelectedPackage(pkg)}
        />
      )}

      {selectedPackage && (
        <BookingForm 
          packageData={selectedPackage} 
          onCancel={() => setSelectedPackage(null)}
          onSubmit={handleBookingSubmit}
        />
      )}

      {showSuccess && lastBooking && (
        <BookingConfirmation 
          booking={lastBooking}
          onClose={() => setShowSuccess(false)}
          onViewOrders={() => {
            setShowSuccess(false);
            setActiveTab('bookings');
          }}
        />
      )}

      {showLiveSupport && (
        <LiveSupport onClose={() => setShowLiveSupport(false)} />
      )}

      {showFAQ && (
        <FAQ onClose={() => setShowFAQ(false)} />
      )}
    </Layout>
  );
};

export default App;
