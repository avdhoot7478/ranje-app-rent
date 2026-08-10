import { AuthUser } from '../types';

const AUTH_KEY = 'roomnearme_auth_user';
const ADMIN_PASSWORD = 'Ranje@Admin2026'; // Hardcoded admin password

// Registered owners stored in localStorage
const OWNERS_KEY = 'roomnearme_registered_owners';

export interface RegisteredOwner {
  id: string;
  name: string;
  phone: string;
  aadhaarLast4: string; // last 4 digits for basic verification
  registeredAt: string;
  isApproved: boolean; // Admin approves owners
}

function getRegisteredOwners(): RegisteredOwner[] {
  try {
    return JSON.parse(localStorage.getItem(OWNERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveRegisteredOwners(owners: RegisteredOwner[]): void {
  localStorage.setItem(OWNERS_KEY, JSON.stringify(owners));
}

// Register a new room owner
export function registerOwner(name: string, phone: string, aadhaarLast4: string): { success: boolean; message: string; owner?: RegisteredOwner } {
  const owners = getRegisteredOwners();

  const existing = owners.find(o => o.phone === phone);
  if (existing) {
    return { success: false, message: 'This phone number is already registered. Please login instead.' };
  }

  if (aadhaarLast4.length !== 4 || isNaN(Number(aadhaarLast4))) {
    return { success: false, message: 'Please enter valid last 4 digits of your Aadhaar card.' };
  }

  const newOwner: RegisteredOwner = {
    id: `owner-${Date.now()}`,
    name: name.trim(),
    phone: phone.trim(),
    aadhaarLast4,
    registeredAt: new Date().toISOString(),
    isApproved: false, // Admin must approve before owner can login
  };

  owners.push(newOwner);
  saveRegisteredOwners(owners);
  return { success: true, message: 'Registration successful!', owner: newOwner };
}

// Owner login with phone + aadhaar last 4
export function loginOwner(phone: string, aadhaarLast4: string): { success: boolean; message: string; user?: AuthUser } {
  const owners = getRegisteredOwners();
  const owner = owners.find(o => o.phone === phone && o.aadhaarLast4 === aadhaarLast4);

  if (!owner) {
    return { success: false, message: 'Phone number or Aadhaar details do not match. Please register first.' };
  }

  if (!owner.isApproved) {
    return { success: false, message: 'Your registration is pending admin approval. The admin will review your details and approve your account. Please try again after some time or contact the admin.' };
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

// Admin login with fixed password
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

// Get current logged-in user
export function getCurrentUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(AUTH_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// Logout
export function logout(): void {
  localStorage.removeItem(AUTH_KEY);
}

// Get all owners (for admin view)
export function getAllOwners(): RegisteredOwner[] {
  return getRegisteredOwners();
}

// Toggle owner approval (admin only)
export function toggleOwnerApproval(ownerId: string): void {
  const owners = getRegisteredOwners();
  const updated = owners.map(o =>
    o.id === ownerId ? { ...o, isApproved: !o.isApproved } : o
  );
  saveRegisteredOwners(updated);
}
