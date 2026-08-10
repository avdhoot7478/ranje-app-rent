import { Property, MessService, EmergencyContact } from '../types';

// No dummy listings — all rooms must be submitted by real owners via the Owner Portal
export const INITIAL_PROPERTIES: Property[] = [];

// Mess services are managed via the Mess Hub form and stored in localStorage/Supabase
// No dummy mess data — all real listings must be submitted by local mess owners

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  { name: 'Khed Shivapur Police Station', number: '02113-242033', category: 'Police', location: 'Khed Shivapur' },
  { name: 'Ranje Rural Primary Health Center', number: '+91 9422001100', category: 'Hospital', location: 'Ranje Gaon' },
  { name: 'Highway 108 Emergency Ambulance', number: '108', category: 'Ambulance', location: 'NH4 Pune-Satara Highway' },
  { name: 'Khed Shivapur Highway Toll Helpline', number: '1800-233-4566', category: 'Highway Helpline', location: 'Toll Plaza' },
  { name: 'Industrial Estate Security Officer', number: '+91 9881223344', category: 'MIDC Security', location: 'Industrial Gate 1' }
];

export const NEARBY_LANDMARKS = [
  'All Locations',
  'Ranje Gaon Center',
  'Khed Shivapur Phata',
  'Khed Shivapur Toll Plaza',
  'Ranje Industrial Link Road',
  'Shirwal Highway Phata'
];
