import React from 'react';
import { Home, PlusCircle, Utensils, ShieldCheck, Heart, Lock, Sun, Moon } from 'lucide-react';
import { AppLanguage, UserRole, AuthUser } from '../types';
import { getTranslation } from '../data/translations';

interface HeaderProps {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  favoritesCount: number;
  openFavoritesModal: () => void;
  currentUser: AuthUser | null;
  isDark: boolean;
  toggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeRole,
  setActiveRole,
  language,
  setLanguage,
  favoritesCount,
  openFavoritesModal,
  currentUser,
  isDark,
  toggleTheme
}) => {
  const isOwnerLoggedIn = currentUser?.type === 'owner';
  const isAdminLoggedIn = currentUser?.type === 'admin';

  return (
    <header className="app-header sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => setActiveRole('tenant')}>
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/20">
              🏠
            </div>
            <div className="hidden sm:block">
              <div className="font-extrabold text-lg text-white tracking-tight leading-tight">
                RoomNearMe <span className="text-emerald-400">Ranje</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Ranje Gaon • Khed Shivapur</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-2xl border border-slate-800">
            
            <button
              onClick={() => setActiveRole('tenant')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'tenant'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              Find Rooms
            </button>

            <button
              onClick={() => setActiveRole('owner')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'owner'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              {isOwnerLoggedIn ? `Add Room (${currentUser?.name.split(' ')[0]})` : 'Add Room'}
              {!isOwnerLoggedIn && <Lock className="w-3 h-3 text-amber-400 opacity-70" />}
            </button>

            <button
              onClick={() => setActiveRole('mess')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'mess'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Utensils className="w-4 h-4" />
              Mess & Tiffin
            </button>

            <button
              onClick={() => setActiveRole('admin')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeRole === 'admin'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
              {!isAdminLoggedIn && <Lock className="w-3 h-3 text-amber-400 opacity-70" />}
            </button>

          </nav>

          {/* Theme Toggle + Favorites */}
          <div className="flex items-center gap-2">

            {/* Language Switcher */}
            <div className="flex items-center p-1 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
              {(['mr', 'en', 'hi'] as AppLanguage[]).map(lang => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                    language === lang ? 'bg-emerald-500 text-white shadow' : ''
                  }`}
                  style={{ color: language === lang ? 'white' : 'var(--text-muted)' }}
                >
                  {lang === 'mr' ? 'मराठी' : lang === 'en' ? 'EN' : 'हिंदी'}
                </button>
              ))}
            </div>

            {/* Dark/Light Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl transition-all active:scale-90"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Favorites */}
            <button
              onClick={openFavoritesModal}
              className="relative p-2.5 rounded-xl transition-all hover:text-rose-400 active:scale-90"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
            >
              <Heart className="w-4 h-4" />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white font-extrabold text-[10px] rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </button>

          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-800 text-xs font-semibold">
          <button onClick={() => setActiveRole('tenant')} className={`py-1 px-2 rounded-lg ${activeRole === 'tenant' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
            🏠 Find
          </button>
          <button onClick={() => setActiveRole('owner')} className={`py-1 px-2 rounded-lg flex items-center gap-1 ${activeRole === 'owner' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
            ➕ Add Room
            {!isOwnerLoggedIn && <Lock className="w-3 h-3 text-amber-400" />}
          </button>
          <button onClick={() => setActiveRole('mess')} className={`py-1 px-2 rounded-lg ${activeRole === 'mess' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
            🍱 Mess
          </button>
          <button onClick={() => setActiveRole('admin')} className={`py-1 px-2 rounded-lg flex items-center gap-1 ${activeRole === 'admin' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
            🛡️ Admin
            {!isAdminLoggedIn && <Lock className="w-3 h-3 text-amber-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
