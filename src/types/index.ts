export type PropertyCategory = 
  | '1RK' 
  | '1BHK' 
  | '2BHK' 
  | 'Cot-Sharing' 
  | 'Godown' 
  | 'Shop/Commercial';

export type TenantPreference = 'Any' | 'Boys' | 'Girls' | 'Family';

export interface Property {
  id: string;
  title: string;
  category: PropertyCategory;
  rent: number;
  deposit: number;
  location: string;
  landmark: string;
  nearestCompany: string;
  distanceKm: number;
  latitude: number;
  longitude: number;
  photos: string[]; // Base64 or Supabase URLs
  ownerName: string;
  ownerPhone: string;
  ownerUserId?: string;
  waterSupply: string;
  genderPref: TenantPreference;
  amenities: string[];
  isAvailable: boolean;
  isVerified: boolean;
  isApproved: boolean; // Admin must approve before visible
  nightShiftFriendly: boolean;
  cotBasisAvailable: boolean;
  cotsRemaining?: number;
  cotRentPerMonth?: number;
  created_at: string;
  description: string;
  viewsCount?: number;
}

export type AppLanguage = 'en' | 'mr' | 'hi';

export type UserRole = 'tenant' | 'owner' | 'mess' | 'admin';

export interface FilterState {
  searchQuery: string;
  category: string;
  maxRent: number;
  landmark: string;
  genderPref: string;
  nightShiftOnly: boolean;
  cotSharingOnly: boolean;
  water247Only: boolean;
  verifiedOnly: boolean;
}

// Auth user types
export type AuthUserType = 'owner' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  type: AuthUserType;
  isVerified: boolean;
}

export interface MessService {
  id: string;
  name: string;
  type: 'Veg' | 'Non-Veg' | 'Both';
  monthlyRate: number;
  dailyRate: number;
  contactName: string;
  phone: string;
  location: string;
  timing: string;
  speciality: string;
}

export interface EmergencyContact {
  name: string;
  number: string;
  category: 'Police' | 'Hospital' | 'Ambulance' | 'MIDC Security' | 'Highway Helpline';
  location: string;
}

export interface WorkerPass {
  id: string;
  workerName: string;
  companyName: string;
  designation: string;
  propertyTitle: string;
  ownerName: string;
  ownerPhone: string;
  rentAmount: number;
  issueDate: string;
  qrCodeUrl: string;
}
