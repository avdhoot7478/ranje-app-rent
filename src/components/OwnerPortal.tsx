import React, { useState, useRef } from 'react';
import { PlusCircle, Sparkles, Printer, CheckCircle, ToggleLeft, ToggleRight, Upload, X, Image, LogOut } from 'lucide-react';
import { Property, PropertyCategory, TenantPreference, AppLanguage, AuthUser } from '../types';
import { getTranslation } from '../data/translations';
import { logout } from '../lib/auth';

interface OwnerPortalProps {
  properties: Property[];
  currentUser: AuthUser;
  onAddProperty: (newProp: Property) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
  onOpenPoster: (property: Property) => void;
  language: AppLanguage;
  onLogout: () => void;
}

export const OwnerPortal: React.FC<OwnerPortalProps> = ({
  properties,
  currentUser,
  onAddProperty,
  onToggleStatus,
  onOpenPoster,
  language,
  onLogout
}) => {
  const t = (key: string) => getTranslation(language, key);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('1RK');
  const [rent, setRent] = useState<number>(3800);
  const [deposit, setDeposit] = useState<number>(6000);
  const [location, setLocation] = useState('Ranje Gaon Center');
  const [landmark, setLandmark] = useState('');
  const [nearestCompany, setNearestCompany] = useState('Khed Shivapur Industrial Estate');
  const [distanceKm, setDistanceKm] = useState<number>(1);
  const [waterSupply, setWaterSupply] = useState('24 Hours Supply');
  const [genderPref, setGenderPref] = useState<TenantPreference>('Any');
  const [nightShiftFriendly, setNightShiftFriendly] = useState(true);
  const [cotBasisAvailable, setCotBasisAvailable] = useState(false);
  const [cotRentPerMonth, setCotRentPerMonth] = useState<number>(1500);
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Image Upload State
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // My listings: filter only this owner's rooms
  const myProperties = properties.filter(p => p.ownerUserId === currentUser.id || p.ownerPhone === currentUser.phone);

  // Handle image file selection - convert to base64
  const handleImageFiles = (files: FileList | null) => {
    if (!files) return;
    const MAX_IMAGES = 5;
    const remaining = MAX_IMAGES - uploadedImages.length;
    const toProcess = Array.from(files).slice(0, remaining);

    toProcess.forEach(file => {
      if (!file.type.startsWith('image/')) {
        setSubmitError('Only image files (JPG, PNG, WEBP) are allowed.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setSubmitError('Each image must be smaller than 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setUploadedImages(prev => {
          if (prev.length >= MAX_IMAGES) return prev;
          return [...prev, base64];
        });
        setSubmitError('');
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleImageFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  // AI Auto Description
  const generateAIDescription = () => {
    setIsGeneratingDesc(true);
    setTimeout(() => {
      const desc = `Clean and well-maintained ${category} room available for rent in ${location}. Located just ${distanceKm} km from ${nearestCompany}. Facilities include ${waterSupply}, tile flooring, bike parking, and attached bathroom. ${nightShiftFriendly ? '🌙 Suitable for night shift workers — quiet daytime environment guaranteed.' : ''} ${cotBasisAvailable ? `Cot-basis also available at ₹${cotRentPerMonth}/cot per month.` : ''} Rent: ₹${rent}/month | Deposit: ₹${deposit}. Contact ${currentUser.name} at ${currentUser.phone} for site visit.`;
      setDescription(desc);
      setIsGeneratingDesc(false);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!title.trim()) {
      setSubmitError('Please enter a title for your listing.');
      return;
    }
    if (uploadedImages.length === 0) {
      setSubmitError('Please upload at least 1 photo of your room. Listings without photos are not accepted.');
      return;
    }
    if (!description.trim()) {
      setSubmitError('Please add a description or click AI Auto Write to generate one.');
      return;
    }

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      title: title.trim(),
      category,
      rent,
      deposit,
      location,
      landmark: landmark.trim() || location,
      nearestCompany,
      distanceKm,
      latitude: 18.2917 + (Math.random() - 0.5) * 0.02,
      longitude: 73.8447 + (Math.random() - 0.5) * 0.02,
      photos: uploadedImages,
      ownerName: currentUser.name,
      ownerPhone: currentUser.phone,
      ownerUserId: currentUser.id,
      waterSupply,
      genderPref,
      amenities: [
        'Attached Bathroom',
        waterSupply,
        'Bike Parking',
        ...(nightShiftFriendly ? ['Night Shift Friendly'] : []),
        ...(cotBasisAvailable ? ['Cot Basis Available'] : [])
      ],
      isAvailable: true,
      isVerified: true,
      isApproved: false, // ← Admin must approve before it's visible to tenants
      nightShiftFriendly,
      cotBasisAvailable,
      cotRentPerMonth: cotBasisAvailable ? cotRentPerMonth : undefined,
      created_at: new Date().toISOString().split('T')[0],
      description: description.trim(),
      viewsCount: 0
    };

    onAddProperty(newProp);
    setIsSubmitted(true);

    // Reset form
    setTitle('');
    setLandmark('');
    setDescription('');
    setUploadedImages([]);
    setRent(3800);
    setDeposit(6000);

    setTimeout(() => setIsSubmitted(false), 6000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Owner Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400 font-medium">Logged in as Room Owner</p>
          <h1 className="text-xl font-extrabold text-white mt-0.5">
            👋 नमस्कार, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">📱 {currentUser.phone}</p>
        </div>
        <button
          onClick={() => { logout(); onLogout(); }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs border border-slate-700 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Success Banner */}
      {isSubmitted && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-sm font-bold flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div>Room submitted for Admin review! 🎉</div>
            <div className="text-xs font-normal text-emerald-300 mt-1">
              Your room will be visible to tenants after the admin approves it (usually within a few hours). You can check status in "My Listings" below.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ── LEFT: Add Room Form ── */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 text-sm">
          
          <h2 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <PlusCircle className="w-5 h-5 text-emerald-400" />
            Add New Room Listing (नवीन रूम जाहिरात)
          </h2>

          {/* Error Banner */}
          {submitError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
              ⚠️ {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* ── Image Upload Section ── */}
            <div>
              <label className="block text-slate-200 font-bold mb-2 flex items-center gap-1.5">
                <Image className="w-4 h-4 text-emerald-400" />
                Upload Room Photos * (रूमचे फोटो अपलोड करा)
                <span className="ml-auto text-xs font-normal text-slate-500">{uploadedImages.length}/5 photos</span>
              </label>

              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : 'border-slate-700 hover:border-slate-600 bg-slate-950/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleImageFiles(e.target.files)}
                />
                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-300">
                  Click or drag & drop room photos here
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  JPG, PNG, WEBP • Max 5MB each • Up to 5 photos
                </p>
                <div className="mt-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 font-semibold space-y-0.5">
                  <p>⛔ Only room/property photos allowed</p>
                  <p>⛔ NO selfies, faces, or personal photos</p>
                  <p>⛔ Admin will reject listings with wrong photos</p>
                </div>
              </div>

              {/* Image Preview Grid */}
              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3">
                  {uploadedImages.map((src, idx) => (
                    <div key={idx} className="relative group aspect-square">
                      <img
                        src={src}
                        alt={`Room photo ${idx + 1}`}
                        className="w-full h-full object-cover rounded-xl border border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 hover:bg-rose-400 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      {idx === 0 && (
                        <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-emerald-500 text-slate-950 text-[10px] font-bold rounded">
                          Cover
                        </div>
                      )}
                    </div>
                  ))}
                  {uploadedImages.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-300 hover:border-slate-600 transition-all"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-slate-200 font-bold mb-1.5">Room Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Spacious 1RK Room near Ranje Bus Stand"
                className="clean-input w-full p-3 text-white"
              />
            </div>

            {/* Category, Rent, Deposit */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold text-xs mb-1.5">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as PropertyCategory)} className="clean-input w-full p-3 text-white text-xs">
                  <option value="1RK">1RK Room</option>
                  <option value="1BHK">1BHK Flat</option>
                  <option value="2BHK">2BHK Flat</option>
                  <option value="Cot-Sharing">Cot Sharing</option>
                  <option value="Godown">Godown</option>
                  <option value="Shop/Commercial">Shop</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold text-xs mb-1.5">Monthly Rent (₹) *</label>
                <input type="number" required value={rent} onChange={(e) => setRent(Number(e.target.value))} className="clean-input w-full p-3 text-white font-bold" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold text-xs mb-1.5">Deposit (₹)</label>
                <input type="number" required value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} className="clean-input w-full p-3 text-white" />
              </div>
            </div>

            {/* Location & Landmark */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold text-xs mb-1.5">Location Area</label>
                <select value={location} onChange={(e) => setLocation(e.target.value)} className="clean-input w-full p-3 text-white text-xs">
                  <option>Ranje Gaon Center</option>
                  <option>Khed Shivapur Phata</option>
                  <option>Khed Shivapur Toll Plaza</option>
                  <option>Ranje Industrial Link Road</option>
                  <option>Shirwal Highway Phata</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold text-xs mb-1.5">Nearest Landmark</label>
                <input type="text" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Near Temple / Petrol Pump..." className="clean-input w-full p-3 text-white text-xs" />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300 font-medium">
                <input type="checkbox" checked={nightShiftFriendly} onChange={(e) => setNightShiftFriendly(e.target.checked)} className="w-4 h-4 accent-emerald-500 rounded" />
                🌙 Night Shift Friendly
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300 font-medium">
                <input type="checkbox" checked={cotBasisAvailable} onChange={(e) => setCotBasisAvailable(e.target.checked)} className="w-4 h-4 accent-emerald-500 rounded" />
                🛏️ Cot-Basis Available
              </label>
              {cotBasisAvailable && (
                <div className="flex items-center gap-2">
                  <label className="text-slate-300">Cot Rent (₹/month):</label>
                  <input type="number" value={cotRentPerMonth} onChange={(e) => setCotRentPerMonth(Number(e.target.value))} className="clean-input w-24 p-2 text-white text-xs" />
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-slate-200 font-bold text-xs">Room Description *</label>
                <button
                  type="button"
                  onClick={generateAIDescription}
                  disabled={isGeneratingDesc}
                  className="text-xs text-emerald-400 font-bold flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 hover:bg-emerald-500/20 transition-all disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGeneratingDesc ? 'Writing...' : '🤖 AI Auto Write'}
                </button>
              </div>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the room: facilities, nearby places, rules..."
                className="clean-input w-full p-3 text-white text-xs"
              />
            </div>

            {/* Admin Approval Notice */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-400">
              ℹ️ After submitting, your listing will be sent to the admin for review. It will appear in search results <strong className="text-slate-200">only after admin approval</strong> (usually within a few hours).
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base shadow-lg transition-all"
            >
              🚀 Submit for Admin Review (जाहिरात पाठवा)
            </button>

          </form>
        </div>

        {/* ── RIGHT: My Listings ── */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-bold text-white pb-2 border-b border-slate-800 flex items-center justify-between">
            <span>My Listings ({myProperties.length})</span>
          </h2>

          {myProperties.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              <div className="text-3xl mb-2">🏠</div>
              No listings yet. Add your first room above!
            </div>
          ) : (
            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {myProperties.map(p => (
                <div key={p.id} className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden text-xs">
                  
                  {/* Listing Thumbnail */}
                  <div className="relative h-32 bg-slate-900">
                    <img
                      src={p.photos[0]}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                    {/* Approval badge */}
                    <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                      p.isApproved
                        ? 'bg-emerald-500/90 text-slate-950 border-emerald-400'
                        : 'bg-amber-500/90 text-slate-950 border-amber-400'
                    }`}>
                      {p.isApproved ? '✅ Live' : '⏳ Pending Admin'}
                    </div>
                  </div>

                  <div className="p-3 space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold bg-slate-800 text-emerald-400 px-2 py-0.5 rounded">{p.category}</span>
                        <h4 className="font-bold text-white text-sm mt-1 line-clamp-1">{p.title}</h4>
                        <p className="text-slate-400 text-[11px]">📍 {p.location}</p>
                      </div>
                      <div className="font-extrabold text-emerald-400 text-sm shrink-0">₹{p.rent}/mo</div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                      <button
                        onClick={() => onToggleStatus(p.id, p.isAvailable)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold ${
                          p.isAvailable ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {p.isAvailable ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                        {p.isAvailable ? 'Available' : 'Occupied'}
                      </button>

                      <button
                        onClick={() => onOpenPoster(p)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5 text-emerald-400" />
                        QR Poster
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
