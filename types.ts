
export type ServiceCategory = 'AC' | 'Washing Machine' | 'Electrician' | 'Plumber' | 'Cleaning';

export type TimeSlot = 'Morning (9-12)' | 'Afternoon (12-4)' | 'Evening (4-7)';

export interface ServicePackage {
  id: string;
  name: string;
  price: number;
  description: string;
  category: ServiceCategory;
}

export interface Booking {
  id: string;
  tripId?: string;
  customerName: string;
  phone: string;
  address: string;
  state: string;
  city: string;
  pincode: string;
  serviceType: string;
  packageName: string;
  date: string;
  timeSlot: string;
  problemDescription?: string;
  status: 'Pending' | 'Assigned' | 'Completed';
  technicianName?: string;
  createdAt: string;
  rating?: number;
  locationCoordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Technician {
  id: string;
  name: string;
  category: ServiceCategory;
  availability: Record<TimeSlot, boolean>;
}

export interface AIRecommendation {
  probableIssue: string;
  recommendedService: string;
  estimatedCost: string;
  recommendedServiceType?: string; // To help map to ServiceCategory
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
