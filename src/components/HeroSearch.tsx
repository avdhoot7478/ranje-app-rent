import React from 'react';
import { Search, Map, LayoutGrid, X, Moon, BedDouble, Droplets, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { FilterState, AppLanguage } from '../types';
import { getTranslation } from '../data/translations';

interface HeroSearchProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  viewMode: 'grid' | 'map';
  setViewMode: (mode: 'grid' | 'map') => void;
  language: AppLanguage;
  totalPropertiesCount: number;
}

const LOCATIONS = [
  'All Locations',
  'Ranje Gaon Center',
  'Khed Shivapur Phata',
  'Khed Shivapur Toll Plaza',
  'Ranje Industrial Link Road',
  'Shirwal Highway Phata',
];

export const HeroSearch: React.FC<HeroSearchProps> = ({
  filters,
  setFilters,
  viewMode,
  setViewMode,
  language,
  totalPropertiesCount
}) => {
  const isMr = language === 'mr';
  const categories = ['All', '1RK', '1BHK', '2BHK', 'Cot-Sharing', 'Godown', 'Shop/Commercial'];

  const resetFilters = () => setFilters({
    searchQuery: '', category: 'All', maxRent: 20000,
    landmark: 'All Locations', genderPref: 'Any',
    nightShiftOnly: false, cotSharingOnly: false, water247Only: false, verifiedOnly: false
  });

  const hasActiveFilters = filters.category !== 'All' || filters.nightShiftOnly ||
    filters.cotSharingOnly || filters.water247Only || filters.verifiedOnly ||
    filters.landmark !== 'All Locations' || filters.maxRent < 20000;

  return (
    <div className="py-6 sm:py-8 border-b" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">

        {/* Hero Title */}
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {isMr ? 'रांजे गावात भाड्याने रूम शोधा' : 'Find Rooms for Rent in Ranje Gaon'}
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {isMr ? 'थेट घरमालकाशी संपर्क करा • ब्रोकरेज नाही' : 'Direct Owner Contact • Zero Brokerage • Night Shift Friendly'}
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500" />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
              placeholder={isMr ? 'शोधा: 1RK, कॉट, टोल नाक्याजवळ...' : 'Search rooms, area, category...'}
              className="clean-input w-full pl-12 pr-10 py-3.5 text-sm font-medium"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-all"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills + View Toggle */}
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 flex-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilters(prev => ({ ...prev, category: cat }))}
                className="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95"
                style={{
                  background: filters.category === cat ? '#22c55e' : 'var(--bg-card)',
                  color: filters.category === cat ? 'white' : 'var(--text-muted)',
                  border: `1px solid ${filters.category === cat ? '#22c55e' : 'var(--border)'}`,
                  boxShadow: filters.category === cat ? '0 2px 8px rgba(34,197,94,0.3)' : 'none'
                }}
              >
                {cat === 'All' ? 'All Rooms' : cat}
              </button>
            ))}
          </div>

          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl shrink-0" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <button
              onClick={() => setViewMode('grid')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{ background: viewMode === 'grid' ? '#22c55e' : 'transparent', color: viewMode === 'grid' ? 'white' : 'var(--text-muted)' }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{ background: viewMode === 'map' ? '#22c55e' : 'transparent', color: viewMode === 'map' ? 'white' : 'var(--text-muted)' }}
            >
              <Map className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Map</span>
            </button>
          </div>
        </div>

        {/* Quick Filters Row */}
        <div className="max-w-3xl mx-auto flex flex-wrap items-center gap-2">

          {/* Location Filter */}
          <select
            value={filters.landmark}
            onChange={(e) => setFilters(prev => ({ ...prev, landmark: e.target.value }))}
            className="clean-input py-1.5 px-3 text-xs font-semibold"
            style={{ width: 'auto', minWidth: '140px' }}
          >
            {LOCATIONS.map(loc => <option key={loc}>{loc}</option>)}
          </select>

          {/* Budget Filter */}
          <select
            value={filters.maxRent}
            onChange={(e) => setFilters(prev => ({ ...prev, maxRent: Number(e.target.value) }))}
            className="clean-input py-1.5 px-3 text-xs font-semibold"
            style={{ width: 'auto' }}
          >
            <option value={20000}>Any Budget</option>
            <option value={2000}>Under ₹2,000</option>
            <option value={3000}>Under ₹3,000</option>
            <option value={4000}>Under ₹4,000</option>
            <option value={5000}>Under ₹5,000</option>
            <option value={7000}>Under ₹7,000</option>
            <option value={10000}>Under ₹10,000</option>
          </select>

          {/* Toggle Buttons */}
          {[
            { key: 'cotSharingOnly', icon: <BedDouble className="w-3 h-3" />, label: '🛏️ Cot Only' },
            { key: 'nightShiftOnly', icon: <Moon className="w-3 h-3" />, label: '🌙 Night Shift' },
            { key: 'verifiedOnly', icon: <ShieldCheck className="w-3 h-3" />, label: '✅ Verified' },
            { key: 'water247Only', icon: <Droplets className="w-3 h-3" />, label: '💧 24h Water' },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setFilters(prev => ({ ...prev, [key]: !prev[key as keyof FilterState] }))}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95"
              style={{
                background: filters[key as keyof FilterState] ? 'rgba(34,197,94,0.15)' : 'var(--bg-card)',
                color: filters[key as keyof FilterState] ? '#22c55e' : 'var(--text-muted)',
                border: `1px solid ${filters[key as keyof FilterState] ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
              }}
            >
              {icon}{label}
            </button>
          ))}

          {/* Results count + Clear */}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              <span className="font-extrabold text-emerald-500">{totalPropertiesCount}</span> rooms
            </span>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs font-bold px-2.5 py-1 rounded-xl transition-all active:scale-95"
                style={{ color: '#f87171', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                Clear ✕
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
