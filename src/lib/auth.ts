import { AuthUser } from '../types';
import { supabase, isSupabaseConfigured } from './supabase';

const AUTH_KEY = 'roomnearme_auth_user';
const ADMIN_PASSWORD = 'Ranje@Admin2026'; // Hardcoded admin password

// Registered owners stored in localStorage fallback
const OWNERS_KEY = 'roomnearme_registered_owners_v2';

export interface RegisteredOwner {
  id: string;
  name: string;
  phone: string;
  aadhaarLast4: string; // last 4 digits for basic verification
  registeredAt: string;
  isApproved: boolean; // Admin approves owners
}

function getLocalRegisteredOwners(): RegisteredOwner[] {
  try {
    return JSON.parse(localStorage.getItem(OWNERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLocalRegisteredOwners(owners: RegisteredOwner[]): void {
  localStorage.setItem(OWNERS_KEY, JSON.stringify(owners));
}

// ── Register a new room owner ──────────────────────────────────────────────
export async function registerOwner(
  name: string,
  phone: string,
  aadhaarLast4: string
): Promise<{ success: boolean; message: string; owner?: RegisteredOwner }> {
  if (aadhaarLast4.length !== 4 || isNaN(Number(aadhaarLast4))) {
    return { success: false, message: 'Please enter valid last 4 digits of your Aadhaar card.' };
  }

  const cleanPhone = phone.trim();
  const cleanName = name.trim();

  const newOwner: RegisteredOwner = {
    id: `owner-${Date.now()}`,
    name: cleanName,
    phone: cleanPhone,
    aadhaarLast4,
    registeredAt: new Date().toISOString(),
    isApproved: false, // Admin must approve before owner can login
  };

  if (isSupabaseConfigured && supabase) {
    try {
      // Check if already exists in Supabase
      const { data: existing } = await supabase
        .from('owners')
        .select('*')
        .eq('phone', cleanPhone)
        .maybeSingle();

      if (existing) {
        return { success: false, message: 'This phone number is already registered. Please login instead.' };
      }

      // Insert into Supabase
      const { error } = await supabase
        .from('owners')
        .insert([newOwner]);

      if (!error) {
        return { success: true, message: 'Registration successful!', owner: newOwner };
      }
      console.warn('Supabase register owner error:', error.message);
    } catch (err) {
      console.warn('Supabase registration failed, trying local fallback:', err);
    }
  }

  // Local Storage Fallback
  const owners = getLocalRegisteredOwners();
  const existing = owners.find(o => o.phone === cleanPhone);
  if (existing) {
    return { success: false, message: 'This phone number is already registered. Please login instead.' };
  }

  owners.push(newOwner);
  saveLocalRegisteredOwners(owners);
  return { success: true, message: 'Registration successful!', owner: newOwner };
}

// ── Owner login with phone + aadhaar last 4 ──────────────────────────────────
export async function loginOwner(
  phone: string,
  aadhaarLast4: string
): Promise<{ success: boolean; message: string; user?: AuthUser }> {
  const cleanPhone = phone.trim();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: owner, error } = await supabase
        .from('owners')
        .select('*')
        .eq('phone', cleanPhone)
        .eq('aadhaarLast4', aadhaarLast4)
        .maybeSingle();

      if (error) console.warn('Supabase owner login query error:', error.message);

      if (owner) {
        if (!owner.isApproved) {
          return {
            success: false,
            message: 'Your registration is pending admin approval. Please try again later or contact the admin.',
          };
        }

        const user: AuthUser = {
          id: owner.id,
          name: owner.name,
          phone: owner.phone,
          type: 'owner',
          isVerified: true,
        };

        localStorage.setItem(AUTH_KEY, JSON.stringify(user));
        return { success: true, message: 'Login successful!', user };
      }
    } catch (err) {
      console.warn('Supabase owner login failed, falling back to local:', err);
    }
  }

  // Local fallback
  const owners = getLocalRegisteredOwners();
  const owner = owners.find(o => o.phone === cleanPhone && o.aadhaarLast4 === aadhaarLast4);

  if (!owner) {
    return { success: false, message: 'Phone number or Aadhaar details do not match. Please register first.' };
  }

  if (!owner.isApproved) {
    return { success: false, message: 'Your registration is pending admin approval. Please try again later.' };
  }

  const user: AuthUser = {
    id: owner.id,
    name: owner.name,
    phone: owner.phone,
    type: 'owner',
    isVerified: true,
  };

  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return { success: true, message: 'Login successful!', user };
}

// ── Admin login with fixed password ──────────────────────────────────────────
export function loginAdmin(password: string): { success: boolean; message: string; user?: AuthUser } {
  if (password !== ADMIN_PASSWORD) {
    return { success: false, message: 'Invalid admin password. Access denied.' };
  }

  const user: AuthUser = {
    id: 'admin-001',
    name: 'Platform Admin',
    phone: '+91 9999999999',
    type: 'admin',
    isVerified: true,
  };

  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return { success: true, message: 'Admin access granted!', user };
}

// ── Get current logged-in user ───────────────────────────────────────────────
export function getCurrentUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(AUTH_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// ── Logout ───────────────────────────────────────────────────────────────────
export function logout(): void {
  localStorage.removeItem(AUTH_KEY);
}

// ── Get all owners (for admin view) ──────────────────────────────────────────
export async function getAllOwners(): Promise<RegisteredOwner[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('owners')
        .select('*')
        .order('registeredAt', { ascending: false });

      if (!error && data) {
        return data as RegisteredOwner[];
      }
    } catch (err) {
      console.warn('Supabase fetch owners failed, using local fallback:', err);
    }
  }
  return getLocalRegisteredOwners();
}

// ── Toggle owner approval (admin only) ────────────────────────────────────────
export async function toggleOwnerApproval(ownerId: string): Promise<void> {
  let isApprovedNew = false;
  
  if (isSupabaseConfigured && supabase) {
    try {
      // Find current approval status
      const { data: currentOwner } = await supabase
        .from('owners')
        .select('isApproved')
        .eq('id', ownerId)
        .maybeSingle();
        
      if (currentOwner) {
        isApprovedNew = !currentOwner.isApproved;
        await supabase
          .from('owners')
          .update({ isApproved: isApprovedNew })
          .eq('id', ownerId);
      }
    } catch (err) {
      console.warn('Supabase toggle owner approval failed:', err);
    }
  }

  // Always update local fallback too
  const owners = getLocalRegisteredOwners();
  const updated = owners.map(o => {
    if (o.id === ownerId) {
      isApprovedNew = !o.isApproved;
      return { ...o, isApproved: isApprovedNew };
    }
    return o;
  });
  saveLocalRegisteredOwners(updated);
}
