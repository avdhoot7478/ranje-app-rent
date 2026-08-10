import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { PropertyCard } from './components/PropertyCard';
import { PropertyModal } from './components/PropertyModal';
import { MapView } from './components/MapView';
import { OwnerPortal } from './components/OwnerPortal';
import { MessHub } from './components/MessHub';
import { DigitalAgreementModal } from './components/DigitalAgreementModal';
import { PrintableQRPoster } from './components/PrintableQRPoster';
import { AIChatAssistant } from './components/AIChatAssistant';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';

import { Property, AppLanguage, UserRole, FilterState, AuthUser } from './types';
import { fetchProperties, addProperty, updateProperty, deleteProperty } from './lib/supabase';
import { getCurrentUser, logout } from './lib/auth';
import { useTheme } from './lib/useTheme';
import { getTranslation } from './data/translations';
import { Heart, X, Lock, AlertTriangle } from 'lucide-react';

export function App() {
  const [activeRole, setActiveRole] = useState<UserRole>('tenant');
  const [language, setLanguage] = useState<AppLanguage>('mr');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const { isDark, toggleTheme } = useTheme();

  // Auth State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [showAuthModal, setShowAuthModal] = useState<'owner' | 'admin' | null>(null);

  // Properties State
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Selected Modals
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [agreementProperty, setAgreementProperty] = useState<Property | null>(null);
  const [posterProperty, setPosterProperty] = useState<Property | null>(null);
  const [isFavoritesModalOpen, setIsFavoritesModalOpen] = useState(false);

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('roomnearme_favorites') || '[]'); }
    catch { return []; }
  });

  // Filters
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    category: 'All',
    maxRent: 20000,
    landmark: 'All Locations',
    genderPref: 'Any',
    nightShiftOnly: false,
    cotSharingOnly: false,
    water247Only: false,
    verifiedOnly: false
  });

  // Load properties
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setLoadError(false);
      try {
        const data = await fetchProperties();
        setProperties(data);
      } catch (err) {
        console.error('Failed to load properties:', err);
        setLoadError(true);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem('roomnearme_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Handle role switching with auth check
  const handleSetRole = (role: UserRole) => {
    if (role === 'owner') {
      if (!currentUser || currentUser.type !== 'owner') {
        setShowAuthModal('owner');
        return;
      }
    }
    if (role === 'admin') {
      if (!currentUser || currentUser.type !== 'admin') {
        setShowAuthModal('admin');
        return;
      }
    }
    setActiveRole(role);
  };

  const handleAuthSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setShowAuthModal(null);
    setActiveRole(user.type === 'admin' ? 'admin' : 'owner');
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setActiveRole('tenant');
  };

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAddProperty = async (newProp: Property) => {
    const saved = await addProperty(newProp);
    setProperties(prev => [saved, ...prev]);
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    await updateProperty(id, { isAvailable: !currentStatus });
    setProperties(prev => prev.map(p => p.id === id ? { ...p, isAvailable: !currentStatus } : p));
  };

  const handleToggleVerification = async (id: string, currentVerification: boolean) => {
    await updateProperty(id, { isVerified: !currentVerification });
    setProperties(prev => prev.map(p => p.id === id ? { ...p, isVerified: !currentVerification } : p));
  };

  // Admin approves a property → makes it visible to tenants
  const handleApproveProperty = async (id: string) => {
    await updateProperty(id, { isApproved: true });
    setProperties(prev => prev.map(p => p.id === id ? { ...p, isApproved: true } : p));
  };

  // Admin rejects / removes a property (deletes it from DB)
  const handleRejectProperty = async (id: string) => {
    await deleteProperty(id);
    setProperties(prev => prev.filter(p => p.id !== id));
  };

  // Tenants ONLY see approved properties
  const approvedProperties = properties.filter(p => p.isApproved);

  const filteredProperties = useMemo(() => {
    return approvedProperties.filter(prop => {
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        if (!prop.title.toLowerCase().includes(q) &&
            !prop.location.toLowerCase().includes(q) &&
            !prop.landmark.toLowerCase().includes(q) &&
            !prop.category.toLowerCase().includes(q)) return false;
      }
      if (filters.category !== 'All' && prop.category !== filters.category) return false;
      if (prop.rent > filters.maxRent) return false;
      if (filters.landmark !== 'All Locations' && prop.location !== filters.landmark) return false;
      if (filters.genderPref !== 'Any' && prop.genderPref !== 'Any' && prop.genderPref !== filters.genderPref) return false;
      if (filters.nightShiftOnly && !prop.nightShiftFriendly) return false;
      if (filters.cotSharingOnly && !prop.cotBasisAvailable && prop.category !== 'Cot-Sharing') return false;
      if (filters.water247Only && !prop.waterSupply.toLowerCase().includes('24')) return false;
      if (filters.verifiedOnly && !prop.isVerified) return false;
      return true;
    });
  }, [approvedProperties, filters]);

  const favoriteProperties = approvedProperties.filter(p => favorites.includes(p.id));

  return (
    <div className="min-h-screen flex flex-col font-sans" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      
      <Header
        activeRole={activeRole}
        setActiveRole={handleSetRole}
        language={language}
        setLanguage={setLanguage}
        favoritesCount={favorites.length}
        openFavoritesModal={() => setIsFavoritesModalOpen(true)}
        currentUser={currentUser}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />

      <main className="flex-1">

        {/* TENANT VIEW */}
        {activeRole === 'tenant' && (
          <div>
            <HeroSearch
              filters={filters}
              setFilters={setFilters}
              viewMode={viewMode}
              setViewMode={setViewMode}
              language={language}
              totalPropertiesCount={filteredProperties.length}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {[1,2,3,4,5,6,8].map(i => (
                    <div key={i} className="skeleton rounded-3xl h-72" />
                  ))}
                </div>
              ) : viewMode === 'grid' ? (
                filteredProperties.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredProperties.map(property => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        onSelect={setSelectedProperty}
                        isFavorite={favorites.includes(property.id)}
                        onToggleFavorite={toggleFavorite}
                        language={language}
                      />
                    ))}
                  </div>
                ) : loadError ? (
                  <div className="text-center py-20 rounded-3xl max-w-md mx-auto" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                    <h3 className="text-lg font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>Could not load rooms</h3>
                    <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>Check your internet connection and try again.</p>
                    <button onClick={() => window.location.reload()} className="btn-primary">Retry</button>
                  </div>
                ) : (
                  <div className="text-center py-20 rounded-3xl max-w-md mx-auto" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <div className="text-4xl mb-3">🏚️</div>
                    <h3 className="text-lg font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>No rooms found</h3>
                    <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>Try clearing filters or expanding your budget range.</p>
                    <button
                      onClick={() => setFilters({
                        searchQuery: '', category: 'All', maxRent: 20000,
                        landmark: 'All Locations', genderPref: 'Any',
                        nightShiftOnly: false, cotSharingOnly: false, water247Only: false, verifiedOnly: false
                      })}
                      className="btn-primary"
                    >
                      Reset Filters
                    </button>
                  </div>
                )
              ) : (
                <MapView
                  properties={filteredProperties}
                  onSelectProperty={setSelectedProperty}
                  language={language}
                />
              )}
            </div>
          </div>
        )}

        {/* OWNER VIEW */}
        {activeRole === 'owner' && currentUser?.type === 'owner' ? (
          <OwnerPortal
            properties={properties}
            currentUser={currentUser}
            onAddProperty={handleAddProperty}
            onToggleStatus={handleToggleStatus}
            onOpenPoster={setPosterProperty}
            language={language}
            onLogout={handleLogout}
          />
        ) : activeRole === 'owner' && !currentUser ? null : null}

        {/* MESS HUB VIEW */}
        {activeRole === 'mess' && <MessHub language={language} />}

        {/* ADMIN VIEW — requires admin auth */}
        {activeRole === 'admin' && currentUser?.type === 'admin' && (
          <AdminDashboard
            properties={properties}
            onToggleVerification={handleToggleVerification}
            onApproveProperty={handleApproveProperty}
            onRejectProperty={handleRejectProperty}
            currentUser={currentUser}
            onLogout={handleLogout}
            language={language}
          />
        )}

      </main>

      {/* AI Chatbot Floating Widget */}
      <AIChatAssistant
        properties={approvedProperties}
        onSelectProperty={setSelectedProperty}
        language={language}
      />

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          mode={showAuthModal}
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(null)}
        />
      )}

      {/* Property Detail Modal */}
      {selectedProperty && (
        <PropertyModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onOpenAgreement={setAgreementProperty}
          onOpenPoster={setPosterProperty}
          language={language}
        />
      )}

      {/* Digital Agreement Modal */}
      {agreementProperty && (
        <DigitalAgreementModal
          property={agreementProperty}
          onClose={() => setAgreementProperty(null)}
        />
      )}

      {/* Printable QR Poster */}
      {posterProperty && (
        <PrintableQRPoster
          property={posterProperty}
          onClose={() => setPosterProperty(null)}
        />
      )}

      {/* Favorites Modal */}
      {isFavoritesModalOpen && (
        <div
          className="fixed inset-0 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          style={{ zIndex: 9999 }}
          onClick={() => setIsFavoritesModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="font-extrabold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Heart className="w-5 h-5 text-rose-500 fill-current" />
                Saved Rooms ({favoriteProperties.length})
              </h3>
              <button onClick={() => setIsFavoritesModalOpen(false)} className="p-1.5 rounded-xl transition-all" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5">
              {favoriteProperties.length > 0 ? (
                favoriteProperties.map(p => (
                  <div
                    key={p.id}
                    onClick={() => { setSelectedProperty(p); setIsFavoritesModalOpen(false); }}
                    className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all hover:scale-[1.01]"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                  >
                    <img src={p.photos[0]} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{p.title}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>📍 {p.location}</div>
                    </div>
                    <div className="font-extrabold text-emerald-500 text-sm shrink-0">₹{p.rent}/mo</div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <div className="text-3xl mb-2">❤️</div>
                  No saved rooms yet. Tap the heart on any listing.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer — only show on tenant view */}
      {activeRole === 'tenant' && (
        <footer className="py-5 text-center text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)', background: 'var(--bg-secondary)' }}>
          <div className="font-bold mb-0.5" style={{ color: 'var(--text-secondary)' }}>RoomNearMe — Ranje Gaon & Khed Shivapur</div>
          Hyper-Local Room Rental • Zero Brokerage • Ranje, Pune
        </footer>
      )}

    </div>
  );
}
