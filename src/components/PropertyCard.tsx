import React from 'react';
import { MapPin, Phone, MessageSquare, Heart, ShieldCheck } from 'lucide-react';
import { Property, AppLanguage } from '../types';
import { getTranslation } from '../data/translations';

interface PropertyCardProps {
  property: Property;
  onSelect: (property: Property) => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent, id: string) => void;
  language: AppLanguage;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelect,
  isFavorite,
  onToggleFavorite,
  language
}) => {
  const t = (key: string) => getTranslation(language, key);

  const whatsappMessage = encodeURIComponent(
    `Hello ${property.ownerName}! I saw your room "${property.title}" for ₹${property.rent}/month in ${property.location} on RoomNearMe Ranje. Is it available?`
  );
  const whatsappUrl = `https://wa.me/${property.ownerPhone.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;

  return (
    <div
      onClick={() => onSelect(property)}
      className="property-card flex flex-col cursor-pointer group animate-fade-in"
    >

      {/* Image */}
      <div className="relative h-44 sm:h-48 overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        <img
          src={property.photos[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
        />
        {/* Gradient overlay — subtle */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <div className="flex gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-black/70 text-emerald-400 text-xs font-extrabold backdrop-blur-sm">
              {property.category}
            </span>
            {property.cotBasisAvailable && (
              <span className="px-2 py-1 rounded-lg bg-blue-600/90 text-white text-xs font-bold">
                🛏️ Cot
              </span>
            )}
          </div>
          <button
            onClick={(e) => onToggleFavorite(e, property.id)}
            className={`p-2 rounded-xl backdrop-blur-md pointer-events-auto transition-all active:scale-90 ${
              isFavorite ? 'bg-rose-500 text-white' : 'bg-black/50 text-white hover:bg-rose-500/80'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Rent badge */}
        <div className="absolute bottom-2.5 left-2.5">
          <div className="px-3 py-1 rounded-xl bg-black/80 text-white font-extrabold text-sm backdrop-blur-sm">
            ₹{property.rent.toLocaleString()}
            <span className="text-xs font-normal text-slate-300 ml-0.5">/mo</span>
          </div>
        </div>

        {/* Availability */}
        <div className="absolute bottom-2.5 right-2.5">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            property.isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/90 text-white'
          }`}>
            {property.isAvailable ? 'Available' : 'Occupied'}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-3">

        {/* Verified + Owner */}
        {property.isVerified && (
          <span className="text-emerald-500 font-semibold text-xs flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Local Owner
          </span>
        )}

        {/* Title & Location */}
        <div>
          <h3 className="font-bold text-sm sm:text-base line-clamp-1 group-hover:text-emerald-500 transition-colors" style={{ color: 'var(--text-primary)' }}>
            {property.title}
          </h3>
          <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
            {property.landmark}, {property.location}
          </p>
          <p className="text-xs mt-1 font-medium text-emerald-500">
            🏭 {property.nearestCompany} ({property.distanceKm} km)
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {property.nightShiftFriendly && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium text-amber-600 dark:text-amber-300" style={{ background: 'var(--bg-secondary)' }}>
              🌙 Night Shift
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md text-[11px]" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
            💧 {property.waterSupply}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px]" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
            👥 {property.genderPref}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow transition-all active:scale-95"
          >
            <MessageSquare className="w-3.5 h-3.5 fill-current" />
            WhatsApp
          </a>
          <a
            href={`tel:${property.ownerPhone}`}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          >
            <Phone className="w-3.5 h-3.5 text-emerald-500" />
            Call Owner
          </a>
        </div>

      </div>
    </div>
  );
};
