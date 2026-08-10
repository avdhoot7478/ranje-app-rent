import { supabase, isSupabaseConfigured } from './supabase';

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
  isApproved: boolean;
  submittedAt: string;
}

const MESS_KEY = 'roomnearme_mess_services_v3';

// ── LocalStorage Fallbacks ──────────────────────────────────────────────────
export function getLocalMessServices(): MessService[] {
  try {
    const saved = localStorage.getItem(MESS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn('Failed to read mess services from localStorage:', err);
  }
  return [];
}

export function saveLocalMessServices(services: MessService[]): void {
  try {
    localStorage.setItem(MESS_KEY, JSON.stringify(services));
  } catch (err) {
    console.error('Failed to save mess services to localStorage:', err);
  }
}

// ── Fetch Mess Services ─────────────────────────────────────────────────────
export async function getAllMessServices(): Promise<MessService[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('mess_services')
        .select('*')
        .order('submittedAt', { ascending: false });

      if (!error && data) {
        return data as MessService[];
      }
      if (error) console.warn('Supabase fetch mess services error:', error.message);
    } catch (err) {
      console.warn('Supabase fetch mess services failed, using local fallback:', err);
    }
  }
  return getLocalMessServices();
}

// ── Add Mess Service ────────────────────────────────────────────────────────
export async function addMessService(service: MessService): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('mess_services')
        .insert([service]);

      if (!error) return;
      if (error) console.warn('Supabase insert mess service error:', error.message);
    } catch (err) {
      console.warn('Supabase insert mess service failed, saving locally:', err);
    }
  }

  // Local fallback
  const current = getLocalMessServices();
  const updated = [service, ...current];
  saveLocalMessServices(updated);
}

// ── Approve Mess Service ─────────────────────────────────────────────────────
export async function approveMessService(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('mess_services')
        .update({ isApproved: true })
        .eq('id', id);

      if (!error) return;
      if (error) console.warn('Supabase approve mess service error:', error.message);
    } catch (err) {
      console.warn('Supabase approve mess service failed:', err);
    }
  }

  // Local fallback
  const current = getLocalMessServices();
  const updated = current.map(m => m.id === id ? { ...m, isApproved: true } : m);
  saveLocalMessServices(updated);
}

// ── Delete Mess Service ─────────────────────────────────────────────────────
export async function deleteMessService(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('mess_services')
        .delete()
        .eq('id', id);

      if (!error) return;
      if (error) console.warn('Supabase delete mess service error:', error.message);
    } catch (err) {
      console.warn('Supabase delete mess service failed:', err);
    }
  }

  // Local fallback
  const current = getLocalMessServices();
  const updated = current.filter(m => m.id !== id);
  saveLocalMessServices(updated);
}
