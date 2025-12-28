
import React, { useState, useRef, useEffect } from 'react';
import { ServicePackage, Booking, ServiceCategory } from '../types';
import { LOCATIONS } from '../constants';
import { 
  AlertCircle, CheckCircle2, Mic, Square, Loader2, MapPin, Navigation, Hash,
  Snowflake, Waves, Zap, Droplets, Sparkles, ChevronDown 
} from 'lucide-react';
import { transcribeAudio } from '../services/geminiService';

interface BookingFormProps {
  packageData: ServicePackage;
  onCancel: () => void;
  onSubmit: (booking: Booking) => void;
}

const getCategoryTheme = (category: ServiceCategory) => {
  switch (category) {
    case 'AC':
      return {
        wrapper: 'bg-gradient-to-br from-[#008DA5]/20 to-slate-900',
        border: 'border-[#008DA5]/30',
        text: 'text-[#008DA5]',
        icon: <Snowflake size={20} className="text-[#008DA5]" />,
        glow: 'bg-[#008DA5]/10'
      };
    case 'Cleaning':
      return {
        wrapper: 'bg-gradient-to-br from-[#6BB200]/20 to-slate-900',
        border: 'border-[#6BB200]/30',
        text: 'text-[#6BB200]',
        icon: <Sparkles size={20} className="text-[#6BB200]" />,
        glow: 'bg-[#6BB200]/10'
      };
    default:
      return {
        wrapper: 'bg-gradient-to-br from-[#F47321]/20 to-slate-900',
        border: 'border-[#F47321]/30',
        text: 'text-[#F47321]',
        icon: <Zap size={20} className="text-[#F47321]" />,
        glow: 'bg-[#F47321]/10'
      };
  }
};

const BookingForm: React.FC<BookingFormProps> = ({ packageData, onCancel, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    state: 'Bihar',
    city: LOCATIONS['Bihar'][0],
    pincode: '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: 'Morning (9-12)',
    problemDescription: '',
    locationCoordinates: null as { lat: number; lng: number } | null,
  });

  const [addressError, setAddressError] = useState<string | null>(null);
  const [isAddressValid, setIsAddressValid] = useState(false);
  const [recordingField, setRecordingField] = useState<string | null>(null);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  
  const theme = getCategoryTheme(packageData.category);

  // Real-time validation for address
  useEffect(() => {
    if (formData.address.length > 0 && formData.address.length < 10) {
      setAddressError('Address is too short. Please include House No. and Area.');
      setIsAddressValid(false);
    } else if (formData.address.length >= 10) {
      setAddressError(null);
      setIsAddressValid(true);
    } else {
      setAddressError(null);
      setIsAddressValid(false);
    }
  }, [formData.address]);

  const handleStateChange = (state: string) => {
    setFormData(prev => ({
      ...prev,
      state,
      city: LOCATIONS[state][0] // Reset city to the first city of the selected state
    }));
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          locationCoordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
        }));
        setIsFetchingLocation(false);
      },
      (error) => {
        console.error("Location error:", error);
        setIsFetchingLocation(false);
        alert("Unable to retrieve location. Please check your permissions.");
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const startRecording = async (field: string) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setIsProcessingVoice(true);
          const transcription = await transcribeAudio(base64Audio, 'audio/webm');
          if (transcription) {
            handleChange(field, transcription);
          }
          setIsProcessingVoice(false);
          setRecordingField(null);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecordingField(field);
    } catch (err) {
      console.error("Microphone access denied", err);
      alert("Please allow microphone access to use voice input.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !isAddressValid) return;

    const newBooking: Booking = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      tripId: `TRIP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      customerName: formData.name,
      phone: formData.phone,
      address: formData.address,
      state: formData.state,
      city: formData.city,
      pincode: formData.pincode,
      serviceType: packageData.category,
      packageName: packageData.name,
      date: formData.date,
      timeSlot: formData.timeSlot,
      problemDescription: formData.problemDescription,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      locationCoordinates: formData.locationCoordinates || undefined,
    };

    onSubmit(newBooking);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const VoiceButton = ({ field }: { field: string }) => {
    const isRecording = recordingField === field;
    const isProcessing = isProcessingVoice && recordingField === field;

    return (
      <button
        type="button"
        onClick={() => isRecording ? stopRecording() : startRecording(field)}
        disabled={recordingField !== null && !isRecording}
        className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
          isRecording 
            ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20' 
            : 'bg-slate-950 border border-slate-800 text-slate-500 hover:text-[#008DA5] hover:border-[#008DA5]/50'
        } ${isProcessing ? 'opacity-50 cursor-wait' : ''}`}
      >
        {isProcessing ? (
          <Loader2 size={18} className="animate-spin text-[#008DA5]" />
        ) : isRecording ? (
          <Square size={16} fill="currentColor" />
        ) : (
          <Mic size={18} />
        )}
      </button>
    );
  };

  const isSubmitDisabled = !formData.name || !formData.phone || !isAddressValid || recordingField !== null || isProcessingVoice;

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-slate-900 w-full max-w-md rounded-t-[40px] sm:rounded-3xl p-8 overflow-y-auto max-h-[95vh] border-t border-slate-800 shadow-2xl relative">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-black text-white">Raise Request</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Home Service</p>
          </div>
          <button onClick={onCancel} className="bg-slate-950 text-slate-500 w-10 h-10 rounded-full flex items-center justify-center border border-slate-800 hover:text-white transition-colors">
            ✕
          </button>
        </div>

        <div className={`${theme.wrapper} border ${theme.border} rounded-2xl p-5 mb-6 relative overflow-hidden`}>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className={`flex items-center gap-2 ${theme.text}`}>
              {theme.icon}
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">{packageData.category}</p>
            </div>
          </div>
          <div className="flex justify-between items-end relative z-10">
            <p className="text-xl font-black text-white leading-tight max-w-[70%]">{packageData.name}</p>
            <p className="text-2xl font-black text-[#F47321]">₹{packageData.price}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Customer Name</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-[#008DA5]/50 transition-all text-sm font-medium"
                  placeholder="Ramesh Sharma"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                />
                <VoiceButton field="name" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Mobile</label>
              <div className="flex gap-2">
                <input 
                  type="tel" 
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-[#008DA5]/50 transition-all text-sm font-medium"
                  placeholder="10-digits"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  required
                />
                <VoiceButton field="phone" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">State</label>
              <div className="relative">
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-[#008DA5]/50 transition-all text-sm font-medium appearance-none cursor-pointer"
                  value={formData.state}
                  onChange={(e) => handleStateChange(e.target.value)}
                >
                  {Object.keys(LOCATIONS).map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>

            <div className="relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">City</label>
              <div className="relative">
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-[#008DA5]/50 transition-all text-sm font-medium appearance-none cursor-pointer"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                >
                  {LOCATIONS[formData.state].map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Location Capture Feature */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isFetchingLocation}
              className={`w-full py-3.5 rounded-xl border flex items-center justify-center gap-3 transition-all duration-300 ${
                formData.locationCoordinates 
                ? 'bg-[#008DA5]/10 border-[#008DA5]/40 text-[#008DA5] shadow-[0_0_20px_rgba(0,141,165,0.1)]' 
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              {isFetchingLocation ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-[11px] font-black uppercase tracking-widest">Detecting Location...</span>
                </>
              ) : formData.locationCoordinates ? (
                <>
                  <CheckCircle2 size={16} className="text-[#6BB200]" />
                  <span className="text-[11px] font-black uppercase tracking-widest">Location Captured</span>
                </>
              ) : (
                <>
                  <Navigation size={16} className="rotate-45" />
                  <span className="text-[11px] font-black uppercase tracking-widest">Pin Current Location</span>
                </>
              )}
            </button>
            {formData.locationCoordinates && (
              <p className="text-[9px] text-slate-600 font-bold uppercase tracking-tighter mt-1.5 text-center">
                Coords: {formData.locationCoordinates.lat.toFixed(4)}, {formData.locationCoordinates.lng.toFixed(4)}
              </p>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Complete Address</label>
              <div className="flex items-center gap-1.5 transition-all duration-300">
                {isAddressValid ? (
                  <CheckCircle2 size={12} className="text-[#6BB200]" />
                ) : formData.address.length > 0 ? (
                  <AlertCircle size={12} className="text-[#F47321]" />
                ) : null}
              </div>
            </div>
            <div className="flex gap-2 items-start">
              <textarea 
                className={`flex-1 bg-slate-950 border rounded-xl px-4 py-3 text-white h-24 text-sm font-medium resize-none focus:ring-1 transition-all ${
                  addressError ? 'border-[#F47321]/50 focus:ring-[#F47321]/30' : 
                  isAddressValid ? 'border-[#6BB200]/50 focus:ring-[#6BB200]/30' : 
                  'border-slate-800 focus:ring-[#008DA5]/30'
                }`}
                placeholder="House No, Landmark, Area..."
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                required
              ></textarea>
              <div className="mt-0.5">
                <VoiceButton field="address" />
              </div>
            </div>
            {addressError && (
              <p className="text-[10px] font-bold text-[#F47321] mt-1.5 flex items-center gap-1 animate-in slide-in-from-top-1">
                <AlertCircle size={10} />
                {addressError}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Issue Description (Optional)</label>
            <div className="flex gap-2 items-start">
              <textarea 
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white h-20 text-sm font-medium resize-none focus:ring-1 focus:ring-[#008DA5]/50"
                placeholder="Briefly describe the problem..."
                value={formData.problemDescription}
                onChange={(e) => handleChange('problemDescription', e.target.value)}
              ></textarea>
              <div className="mt-0.5">
                <VoiceButton field="problemDescription" />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitDisabled}
            className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl active:scale-95 mt-4 ${
              isSubmitDisabled 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                : 'bg-[#008DA5] text-white hover:bg-[#007a8f] shadow-[#008DA5]/20'
            }`}
          >
            Confirm Service Request
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
