import React, { useState } from 'react';
import { Home, Eye, EyeOff, Phone, ShieldCheck, UserPlus, LogIn, X, AlertCircle, CheckCircle } from 'lucide-react';
import { AuthUser } from '../types';
import { loginOwner, loginAdmin, registerOwner } from '../lib/auth';

interface AuthModalProps {
  mode: 'owner' | 'admin';
  onSuccess: (user: AuthUser) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ mode, onSuccess, onClose }) => {
  const [screen, setScreen] = useState<'login' | 'register'>('login');

  // Close on Escape
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);
  
  // Login fields
  const [loginPhone, setLoginPhone] = useState('');
  const [loginAadhaar, setLoginAadhaar] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Register fields
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAadhaar, setRegAadhaar] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const result = await loginOwner(loginPhone.trim(), loginAadhaar.trim());
      setIsLoading(false);
      if (result.success && result.user) {
        setSuccess('Login successful! Redirecting...');
        setTimeout(() => onSuccess(result.user!), 800);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setIsLoading(false);
      setError('Login failed. Please try again.');
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      const result = loginAdmin(adminPassword);
      setIsLoading(false);
      if (result.success && result.user) {
        setSuccess('Admin access granted!');
        setTimeout(() => onSuccess(result.user!), 800);
      } else {
        setError(result.message);
      }
    }, 600);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const result = await registerOwner(regName.trim(), regPhone.trim(), regAadhaar.trim());
      setIsLoading(false);
      if (result.success) {
        setSuccess('Registration request sent! ✅ The admin will review your details. Once approved, you can login with your phone & Aadhaar digits.');
        // Don't auto-redirect to login — owner must wait for admin
      } else {
        setError(result.message);
      }
    } catch (err) {
      setIsLoading(false);
      setError('Registration failed. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      style={{ zIndex: 9999 }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="relative p-5 pb-4" style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-lg ${
              mode === 'admin' ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-emerald-500/20 border border-emerald-500/30'
            }`}>
              {mode === 'admin' ? '🛡️' : '🏠'}
            </div>
            <div>
              <h2 className="font-extrabold text-lg" style={{ color: 'var(--text-primary)' }}>
                {mode === 'admin' ? 'Admin Login' : (screen === 'login' ? 'Owner Login' : 'Register as Owner')}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {mode === 'admin'
                  ? 'Enter admin password to access dashboard'
                  : screen === 'login'
                    ? 'Phone + Aadhaar last 4 digits'
                    : 'Register to list your rooms'
                }
              </p>
            </div>
          </div>
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl transition-all" style={{ background: 'var(--bg-card)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          
          {/* Error & Success Messages */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
              <CheckCircle className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
              {success}
            </div>
          )}

          {/* ADMIN LOGIN FORM */}
          {mode === 'admin' && (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-slate-300 font-semibold text-sm mb-1.5">Admin Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="clean-input w-full p-3.5 pr-11 text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition-all shadow-lg disabled:opacity-60"
              >
                {isLoading ? 'Verifying...' : '🛡️ Access Admin Dashboard'}
              </button>
            </form>
          )}

          {/* OWNER LOGIN FORM */}
          {mode === 'owner' && screen === 'login' && (
            <form onSubmit={handleOwnerLogin} className="space-y-4">
              <div>
                <label className="block text-slate-300 font-semibold text-sm mb-1.5">
                  <Phone className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
                  Registered Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="clean-input w-full p-3.5 text-white text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold text-sm mb-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
                  Aadhaar Last 4 Digits (आधार शेवटचे 4 अंक)
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={loginAadhaar}
                  onChange={(e) => setLoginAadhaar(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 3456"
                  className="clean-input w-full p-3.5 text-white text-sm tracking-widest font-bold"
                />
                <p className="text-xs text-slate-500 mt-1">Used for identity verification. We never store your full Aadhaar number.</p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition-all shadow-lg disabled:opacity-60"
              >
                {isLoading ? 'Verifying...' : '🔐 Login to Owner Portal'}
              </button>

              <div className="text-center pt-2 border-t border-slate-800">
                <p className="text-xs text-slate-400 mb-2">नवीन घरमालक? / New here?</p>
                <button
                  type="button"
                  onClick={() => { setScreen('register'); setError(''); }}
                  className="text-emerald-400 font-bold text-sm hover:underline flex items-center gap-1 mx-auto"
                >
                  <UserPlus className="w-4 h-4" />
                  Register as Room Owner (मालक म्हणून नोंदणी करा)
                </button>
              </div>
            </form>
          )}

          {/* OWNER REGISTER FORM */}
          {mode === 'owner' && screen === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-slate-300 font-semibold text-sm mb-1.5">Full Name (पूर्ण नाव) *</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Avadhut Shinde"
                  className="clean-input w-full p-3.5 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold text-sm mb-1.5">WhatsApp / Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="clean-input w-full p-3.5 text-white text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold text-sm mb-1.5">
                  Aadhaar Last 4 Digits (आधार शेवटचे 4 अंक) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={regAadhaar}
                  onChange={(e) => setRegAadhaar(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 3456"
                  className="clean-input w-full p-3.5 text-white text-sm tracking-widest font-bold"
                />
                <p className="text-xs text-slate-500 mt-1">
                  This is used as your login password. Keep it private. We do not store your full Aadhaar.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                ⚠️ By registering, you confirm that you are the actual owner or authorized person for the property being listed. Fake listings will be removed.
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition-all shadow-lg disabled:opacity-60"
              >
                {isLoading ? 'Registering...' : '✅ Register & Create Account'}
              </button>

              <button
                type="button"
                onClick={() => { setScreen('login'); setError(''); }}
                className="w-full text-xs text-slate-400 hover:text-white font-medium"
              >
                ← Back to Login
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
