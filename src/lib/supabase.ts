import { createClient } from '@supabase/supabase-js';
import { Property } from '../types';
import { INITIAL_PROPERTIES } from '../data/mockProperties';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project-id')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const LOCAL_STORAGE_KEY = 'roomnearme_ranje_properties_v2'; // v2 = no dummy data

export function getLocalProperties(): Property[] {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn('Failed to read from localStorage:', err);
  }
  // Start empty — no dummy data
  return [];
}

export function saveLocalProperties(props: Property[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(props));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

// ── Upload images to Supabase Storage ──────────────────────────────────────
// Takes base64 strings, uploads to 'room-photos' bucket, returns public URLs
export async function uploadPhotosToStorage(base64Images: string[], propertyId: string): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase) {
    // No Supabase — return base64 as-is (localStorage mode)
    return base64Images;
  }

  const uploadedUrls: string[] = [];

  for (let i = 0; i < base64Images.length; i++) {
    const base64 = base64Images[i];

    // Convert base64 to Blob
    const [meta, data] = base64.split(',');
    const mimeMatch = meta.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const byteChars = atob(data);
    const byteArr = new Uint8Array(byteChars.length);
    for (let j = 0; j < byteChars.length; j++) {
      byteArr[j] = byteChars.charCodeAt(j);
    }
    const blob = new Blob([byteArr], { type: mime });

    const ext = mime.split('/')[1] || 'jpg';
    const fileName = `${propertyId}/photo_${i + 1}_${Date.now()}.${ext}`;

    const { data: uploadData, error } = await supabase.storage
      .from('room-photos')
      .upload(fileName, blob, { contentType: mime, upsert: true });

    if (error) {
      console.warn(`Failed to upload photo ${i + 1}:`, error.message);
      uploadedUrls.push(base64); // fallback to base64
    } else {
      const { data: publicData } = supabase.storage
        .from('room-photos')
        .getPublicUrl(fileName);
      uploadedUrls.push(publicData.publicUrl);
    }
  }

  return uploadedUrls;
}

// ── Fetch properties ────────────────────────────────────────────────────────
export async function fetchProperties(): Promise<Property[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        // Seed local mock data into Supabase if empty
        if (data.length === 0) {
          const mocks = INITIAL_PROPERTIES;
          await supabase.from('properties').insert(mocks);
          return mocks;
        }
        return data as Property[];
      }
    } catch (err) {
      console.warn('Supabase fetch failed, using local fallback:', err);
    }
  }
  return getLocalProperties();
}

// ── Add property (with Supabase Storage photo upload) ──────────────────────
export async function addProperty(newProp: Property): Promise<Property> {
  let finalProp = { ...newProp };

  if (isSupabaseConfigured && supabase) {
    try {
      // Upload photos to Supabase Storage first
      const photoUrls = await uploadPhotosToStorage(newProp.photos, newProp.id);
      finalProp = { ...finalProp, photos: photoUrls };

      const { data, error } = await supabase
        .from('properties')
        .insert([finalProp])
        .select();

      if (!error && data && data.length > 0) {
        return data[0] as Property;
      }

      if (error) console.warn('Supabase insert error:', error.message);
    } catch (err) {
      console.warn('Supabase insert failed, saving locally:', err);
    }
  }

  // LocalStorage fallback
  const current = getLocalProperties();
  const updated = [finalProp, ...current];
  saveLocalProperties(updated);
  return finalProp;
}

// ── Update property fields ──────────────────────────────────────────────────
export async function updateProperty(id: string, updates: Partial<Property>): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('properties')
        .update(updates)
        .eq('id', id);

      if (error) console.warn('Supabase update error:', error.message);
    } catch (err) {
      console.warn('Supabase update failed:', err);
    }
  }

  // Always update local too (for instant UI)
  const current = getLocalProperties();
  const updated = current.map(p => p.id === id ? { ...p, ...updates } : p);
  saveLocalProperties(updated);
}

// ── Delete property listing ─────────────────────────────────────────────────
export async function deleteProperty(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', id);

      if (error) console.warn('Supabase delete error:', error.message);
    } catch (err) {
      console.warn('Supabase delete failed:', err);
    }
  }

  // Always update local too (for instant UI)
  const current = getLocalProperties();
  const updated = current.filter(p => p.id !== id);
  saveLocalProperties(updated);
}
