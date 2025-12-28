
import React from 'react';
import { 
  Snowflake, 
  Waves, 
  Zap, 
  Droplets, 
  Sparkles,
  ShieldCheck,
  Clock,
  ThumbsUp
} from 'lucide-react';
import { ServiceCategory, ServicePackage, Technician, TimeSlot } from './types';

export const TIME_SLOTS: TimeSlot[] = ['Morning (9-12)', 'Afternoon (12-4)', 'Evening (4-7)'];

export const LOCATIONS: Record<string, string[]> = {
  'Bihar': [
    'Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif', 
    'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Danapur', 'Bettiah', 
    'Saharsa', 'Sasaram', 'Hajipur', 'Dehri', 'Siwan', 'Motihari', 'Kishanganj', 'Jamui'
  ],
  'Jharkhand': [
    'Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro Steel City', 'Deoghar', 'Phusro', 
    'Hazaribagh', 'Giridih', 'Ramgarh', 'Medininagar', 'Chirkunda', 'Jhumri Tilaiya', 'Chaibasa'
  ]
};

// Flattened list for Admin compatibility
export const CITIES = Object.values(LOCATIONS).flat().sort();

export const SERVICES: { id: ServiceCategory; name: string; icon: React.ReactNode; color: string }[] = [
  { id: 'AC', name: 'AC & Cooling', icon: <Snowflake size={24} />, color: 'bg-blue-500/10 text-blue-400' },
  { id: 'Washing Machine', name: 'Appliance Repair', icon: <Waves size={24} />, color: 'bg-purple-500/10 text-purple-400' },
  { id: 'Electrician', name: 'Electrician', icon: <Zap size={24} />, color: 'bg-amber-500/10 text-amber-400' },
  { id: 'Plumber', name: 'Plumber', icon: <Droplets size={24} />, color: 'bg-cyan-500/10 text-cyan-400' },
  { id: 'Cleaning', name: 'Deep Cleaning', icon: <Sparkles size={24} />, color: 'bg-emerald-500/10 text-emerald-400' },
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  { id: 'ac-1', category: 'AC', name: 'Deep Cleaning (Jet Wash)', price: 499, description: 'Complete outdoor & indoor unit cleaning with pressure pump.' },
  { id: 'ac-2', category: 'AC', name: 'Gas Refilling', price: 1999, description: 'Full gas charging with leakage check and fix.' },
  { id: 'wm-1', category: 'Washing Machine', name: 'General Service', price: 399, description: 'Full inspection, tub cleaning, and filter check.' },
  { id: 'el-1', category: 'Electrician', name: 'Fan Repair/Install', price: 149, description: 'Coil check, capacitor change, or new fan installation.' },
  { id: 'pl-1', category: 'Plumber', name: 'Tap Leakage Fix', price: 99, description: 'Fixing dripping taps or installing new faucets.' },
  { id: 'cl-1', category: 'Cleaning', name: 'Full Home Deep Clean', price: 2999, description: 'Bedroom, Kitchen, Bathroom, and Living area cleaning.' },
];

export const INITIAL_TECHNICIANS: Technician[] = [
  { id: 'tech-1', name: 'Suresh Gupta', category: 'AC', availability: { 'Morning (9-12)': true, 'Afternoon (12-4)': true, 'Evening (4-7)': true } },
  { id: 'tech-2', name: 'Amit Singh', category: 'Plumber', availability: { 'Morning (9-12)': true, 'Afternoon (12-4)': true, 'Evening (4-7)': false } },
  { id: 'tech-3', name: 'Vikram Yadav', category: 'Electrician', availability: { 'Morning (9-12)': false, 'Afternoon (12-4)': true, 'Evening (4-7)': true } },
  { id: 'tech-4', name: 'Rahul Verma', category: 'Cleaning', availability: { 'Morning (9-12)': true, 'Afternoon (12-4)': false, 'Evening (4-7)': true } },
  { id: 'tech-5', name: 'Priya Sharma', category: 'Washing Machine', availability: { 'Morning (9-12)': true, 'Afternoon (12-4)': true, 'Evening (4-7)': true } },
];

export const TRUST_FEATURES = [
  { title: 'Verified Experts', description: 'Background checked technicians', icon: <ShieldCheck className="text-indigo-400" /> },
  { title: 'Fixed Pricing', description: 'No hidden charges after booking', icon: <ThumbsUp className="text-amber-400" /> },
  { title: 'On-time Arrival', description: 'Services at your convenience', icon: <Clock className="text-emerald-400" /> },
];
