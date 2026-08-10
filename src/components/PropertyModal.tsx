import React, { useState, useEffect, useCallback } from 'react';
import { X, MapPin, Phone, MessageSquare, ShieldCheck, Moon, Droplets, BedDouble, FileText, Printer, Share2, Eye, Calendar, User, Copy, Check } from 'lucide-react';
import { Property, AppLanguage } from '../types';
import { getTranslation } from '../data/translations';

interface PropertyModalProps {
  property: Property | null;
  onClose: () => void;
  onOpenAgreement: (property: Property) => void;
  onOpenPoster: (property: Property) => void;
  language: AppLanguage;
}

export const PropertyModal: React.FC<PropertyModalProps> = ({
  property,
  onClose,
  onOpenAgreement,
  onOpenPoster,
  language
}) => {
  // ✅ Hooks BEFORE any early return (fixes Rules of Hooks violation)
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Reset photo index when property changes
  useEffect(() => {
    setSelectedPhotoIndex(0);
  }, [property?.id]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Lock body scroll when modal open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!property) return null;

  const t = (key: string) => getTranslation(language, key);

  const whatsappMessage = encodeURIComponent(
    `Hello ${property.ownerName}! I saw your listing "${property.title}" for ₹${property.rent}/month in ${property.location} on RoomNearMe Ranje. Is it available?`
  );
  const whatsappUrl = `https://wa.me/${property.ownerPhone.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;

  const handleShare = () => {
    const shareText = `🏠 ${property.title}\n📍 ${property.location}\n💰 ₹${property.rent}/month\n📞 ${property.ownerPhone}\n\nFound on RoomNearMe Ranje`;
    if (navigator.share) {
      navigator.share({ title: property.title, text: shareText });
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md"
      style={{ zIndex: 9999 }}
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          maxHeight: '92vh'
        }}
        onClick={(e) => e.stopPropagation()} // Prevent close when clicking modal content
      >

        {/* Modal Header */}
        <div
          className="flex items-center justify-between p-4 sm:p-5 border-b sticky top-0 z-20"
          style={{ borderColor: 'var(--border)', background: 'var(--header-bg)' }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}>
              {property.category}
            </span>
            {property.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Owner
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 rounded-xl text-xs flex items-center gap-1.5 font-semibold transition-all"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl transition-all"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5">

          {/* Photos */}
          <div className="space-y-2">
            <div className="relative h-56 sm:h-80 w-full rounded-2xl overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
              <img
                src={property.photos[selectedPhotoIndex] || property.photos[0]}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            </div>
            {property.photos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {property.photos.map((photo, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedPhotoIndex(idx)}
                    className={`relative w-16 h-12 sm:w-20 sm:h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      selectedPhotoIndex === idx ? 'border-emerald-500 scale-105' : 'opacity-60'
                    }`}
                    style={{ borderColor: selectedPhotoIndex === idx ? '#22c55e' : 'var(--border)' }}
                  >
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Price */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-4 rounded-2xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {property.title}
              </h2>
              <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                {property.landmark}, {property.location}
              </p>
              <p className="text-xs mt-1 font-medium text-emerald-500">
                🏭 {property.nearestCompany} — {property.distanceKm} km
              </p>
            </div>
            <div className="shrink-0">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-500">
                ₹{property.rent.toLocaleString()}
                <span className="text-sm font-normal ml-1" style={{ color: 'var(--text-muted)' }}>/month</span>
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Deposit: <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>₹{property.deposit.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Key Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { icon: <Droplets className="w-3.5 h-3.5 text-cyan-500" />, label: 'Water', value: property.waterSupply },
              { icon: <User className="w-3.5 h-3.5 text-emerald-500" />, label: 'For', value: property.genderPref },
              { icon: <Moon className="w-3.5 h-3.5 text-amber-500" />, label: 'Night Shift', value: property.nightShiftFriendly ? 'Friendly 🌙' : 'Standard' },
              { icon: <BedDouble className="w-3.5 h-3.5 text-blue-500" />, label: 'Cot System', value: property.cotBasisAvailable ? `₹${property.cotRentPerMonth}/cot` : 'Full Room' },
            ].map((spec, i) => (
              <div key={i} className="p-3 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                <div className="flex items-center gap-1 text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  {spec.icon} {spec.label}
                </div>
                <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{spec.value}</div>
              </div>
            ))}
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Room Description</h3>
            <p className="text-sm leading-relaxed p-4 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          {property.amenities.length > 0 && (
            <div>
              <h3 className="text-sm font-bold mb-2.5" style={{ color: 'var(--text-primary)' }}>Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((am, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-xl text-xs font-semibold text-emerald-600 dark:text-emerald-300" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    ✓ {am}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tools */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 rounded-2xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
            <button
              onClick={() => onOpenAgreement(property)}
              className="flex items-center justify-center gap-2 p-3 rounded-xl font-semibold text-xs transition-all hover:scale-[1.02]"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              <FileText className="w-4 h-4 text-emerald-500" />
              Generate Rent Agreement
            </button>
            <button
              onClick={() => onOpenPoster(property)}
              className="flex items-center justify-center gap-2 p-3 rounded-xl font-semibold text-xs transition-all hover:scale-[1.02]"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              <Printer className="w-4 h-4 text-emerald-500" />
              Print QR Poster
            </button>
          </div>

        </div>

        {/* Sticky Footer Contacts */}
        <div
          className="p-4 sm:p-5 border-t flex flex-col sm:flex-row gap-3 safe-bottom"
          style={{ borderColor: 'var(--border)', background: 'var(--header-bg)' }}
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-sm shadow-lg transition-all pulse-glow"
          >
            <MessageSquare className="w-5 h-5 fill-current" />
            WhatsApp Owner (Instant)
          </a>
          <a
            href={`tel:${property.ownerPhone}`}
            className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-bold text-sm transition-all"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          >
            <Phone className="w-4 h-4 text-emerald-500" />
            {property.ownerPhone}
          </a>
        </div>

      </div>
    </div>
  );
};
