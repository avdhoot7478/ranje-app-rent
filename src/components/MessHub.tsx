import React, { useState, useEffect } from 'react';
import {
  Utensils, Phone, MapPin, Clock, AlertTriangle, Plus,
  X, CheckCircle2, Trash2, MessageSquare, ChevronDown, ChevronUp,
  ShieldCheck, User
} from 'lucide-react';
import { AppLanguage } from '../types';
import { EMERGENCY_CONTACTS } from '../data/mockProperties';
import {
  MessService, getAllMessServices, addMessService,
  approveMessService, deleteMessService
} from '../lib/messStore';
import { getCurrentUser } from '../lib/auth';

interface MessHubProps {
  language: AppLanguage;
}

export const MessHub: React.FC<MessHubProps> = ({ language }) => {
  const [messServices, setMessServices] = useState<MessService[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'mess' | 'emergency'>('mess');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const currentUser = getCurrentUser();
  const isAdmin = currentUser?.type === 'admin';

  // Form state
  const [form, setForm] = useState({
    name: '',
    type: 'Veg' as 'Veg' | 'Non-Veg' | 'Both',
    monthlyRate: 2000,
    dailyRate: 80,
    contactName: '',
    phone: '',
    location: 'Ranje Gaon Center',
    timing: '',
    speciality: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    async function load() {
      const data = await getAllMessServices();
      setMessServices(data);
    }
    load();
  }, []);

  const refresh = async () => {
    const data = await getAllMessServices();
    setMessServices(data);
  };

  const visibleServices = messServices.filter(m => m.isApproved);

  const pendingCount = messServices.filter(m => !m.isApproved).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.contactName.trim() || !form.phone.trim() || !form.timing.trim()) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setFormError('Phone number must be exactly 10 digits.');
      return;
    }

    const newService: MessService = {
      id: `mess-${Date.now()}`,
      ...form,
      phone: form.phone.trim(),
      name: form.name.trim(),
      contactName: form.contactName.trim(),
      timing: form.timing.trim(),
      speciality: form.speciality.trim() || 'Home-cooked food',
      isApproved: false,
      submittedAt: new Date().toISOString().split('T')[0],
    };

    await addMessService(newService);
    await refresh();
    setShowAddForm(false);
    setSubmitSuccess(true);
    setForm({ name: '', type: 'Veg', monthlyRate: 2000, dailyRate: 80, contactName: '', phone: '', location: 'Ranje Gaon Center', timing: '', speciality: '' });
    setTimeout(() => setSubmitSuccess(false), 5000);
  };

  const handleApprove = async (id: string) => {
    await approveMessService(id);
    await refresh();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this mess service listing?')) {
      await deleteMessService(id);
      await refresh();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      {/* Header */}
      <div className="rounded-3xl p-6 sm:p-8 relative overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="absolute inset-0 opacity-10" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, transparent 60%)' }} />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full text-amber-600 dark:text-amber-400 text-xs font-bold inline-block mb-2" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
              🍱 Local Mess & Tiffin Services
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              Mess, Tiffin & Emergency Directory
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              घरगुती जेवण • Home Tiffin • Emergency Helplines — Ranje Gaon & Khed Shivapur
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(v => !v)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-extrabold text-sm shadow-lg transition-all active:scale-95 shrink-0"
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showAddForm ? 'Cancel' : 'List Your Mess / Tiffin'}
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {submitSuccess && (
        <div className="p-4 rounded-2xl flex items-start gap-3 text-sm font-semibold" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e' }}>
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            Your mess listing has been submitted! ✅
            <span className="block text-xs font-normal mt-0.5" style={{ color: 'var(--text-muted)' }}>
              The admin will review and approve it. It will appear on this page once approved.
            </span>
          </div>
        </div>
      )}

      {/* Add Mess Form */}
      {showAddForm && (
        <div className="rounded-3xl p-6 space-y-5 animate-slide-up" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h2 className="font-extrabold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Utensils className="w-5 h-5 text-amber-500" />
            Add Your Tiffin / Mess Service (तुमची मेस नोंदवा)
          </h2>

          {formError && (
            <div className="p-3 rounded-xl text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}>
              ⚠️ {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Mess / Tiffin Name *</label>
                <input className="clean-input w-full p-3 text-sm" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Sai Krupa Home Tiffin" required />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Food Type *</label>
                <select className="clean-input w-full p-3 text-sm" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))}>
                  <option value="Veg">🟢 Veg Only</option>
                  <option value="Non-Veg">🔴 Non-Veg Available</option>
                  <option value="Both">🟡 Both Veg & Non-Veg</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Monthly Rate (₹) *</label>
                <input type="number" className="clean-input w-full p-3 text-sm font-bold" value={form.monthlyRate || ''} onChange={e => setForm(p => ({ ...p, monthlyRate: Math.max(0, parseInt(e.target.value, 10) || 0) }))} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Daily Rate (₹) *</label>
                <input type="number" className="clean-input w-full p-3 text-sm" value={form.dailyRate || ''} onChange={e => setForm(p => ({ ...p, dailyRate: Math.max(0, parseInt(e.target.value, 10) || 0) }))} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Your Name (Contact Person) *</label>
                <input className="clean-input w-full p-3 text-sm" value={form.contactName} onChange={e => setForm(p => ({ ...p, contactName: e.target.value }))} placeholder="e.g. Sunita Kale" required />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>WhatsApp / Phone Number *</label>
                <input type="tel" maxLength={10} className="clean-input w-full p-3 text-sm font-bold" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))} placeholder="10-digit number" required />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Location / Area *</label>
                <select className="clean-input w-full p-3 text-sm" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))}>
                  <option>Ranje Gaon Center</option>
                  <option>Khed Shivapur Phata</option>
                  <option>Ranje Industrial Link Road</option>
                  <option>Khed Shivapur Toll Plaza</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Serving Timings *</label>
                <input className="clean-input w-full p-3 text-sm" value={form.timing} onChange={e => setForm(p => ({ ...p, timing: e.target.value }))} placeholder="e.g. 7AM–10AM | 12PM–2PM | 7PM–9PM" required />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Speciality (optional)</label>
                <input className="clean-input w-full p-3 text-sm" value={form.speciality} onChange={e => setForm(p => ({ ...p, speciality: e.target.value }))} placeholder="e.g. Marathi home food, Thali with extra dal..." />
              </div>
            </div>

            <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}>
              ℹ️ Your listing will go live after admin approval (usually within a few hours).
            </div>

            <button type="submit" className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-extrabold text-sm shadow-lg transition-all active:scale-95">
              📤 Submit Mess Listing (मेस नोंदवा)
            </button>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-2xl w-fit" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <button
          onClick={() => setActiveTab('mess')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'mess' ? 'bg-amber-500 text-white shadow' : ''}`}
          style={{ color: activeTab === 'mess' ? 'white' : 'var(--text-muted)' }}
        >
          🍱 Mess & Tiffin {isAdmin && pendingCount > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">{pendingCount}</span>}
        </button>
        <button
          onClick={() => setActiveTab('emergency')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'emergency' ? 'bg-rose-500 text-white shadow' : ''}`}
          style={{ color: activeTab === 'emergency' ? 'white' : 'var(--text-muted)' }}
        >
          🚨 Emergency Contacts
        </button>
      </div>

      {/* ── MESS SERVICES TAB ── */}
      {activeTab === 'mess' && (
        <div className="space-y-4">
          {visibleServices.length === 0 ? (
            <div className="text-center py-16 rounded-3xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="text-4xl mb-2">🍱</div>
              <p className="font-semibold" style={{ color: 'var(--text-muted)' }}>No mess services listed yet.</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Be the first to list yours!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleServices.map(mess => (
                <div
                  key={mess.id}
                  className="rounded-3xl p-5 flex flex-col gap-4 animate-fade-in"
                  style={{
                    background: 'var(--bg-card)',
                    border: `1px solid ${!mess.isApproved ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`,
                    opacity: mess.isApproved ? 1 : 0.85
                  }}
                >
                  {/* Pending badge for admin */}
                  {isAdmin && !mess.isApproved && (
                    <div className="text-[11px] font-extrabold text-amber-400 flex items-center gap-1 animate-pulse">
                      ⏳ Pending Admin Approval
                    </div>
                  )}

                  {/* Header row */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        mess.type === 'Veg'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : mess.type === 'Non-Veg'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                      }`}>
                        {mess.type === 'Veg' ? '🟢 Veg' : mess.type === 'Non-Veg' ? '🔴 Non-Veg' : '🟡 Both'}
                      </span>
                      <h3 className="font-extrabold text-base mt-1.5" style={{ color: 'var(--text-primary)' }}>{mess.name}</h3>
                      <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                        {mess.location}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-extrabold text-amber-500">₹{mess.monthlyRate}</div>
                      <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>/month</div>
                      <div className="text-xs font-semibold text-emerald-500">₹{mess.dailyRate}/day</div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-3 rounded-xl space-y-1.5 text-xs" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>✨ {mess.speciality}</div>
                    <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      <Clock className="w-3 h-3 text-amber-500" />
                      {mess.timing}
                    </div>
                    <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      <User className="w-3 h-3" />
                      Contact: <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{mess.contactName}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 mt-auto">
                    <a
                      href={`https://wa.me/91${mess.phone}?text=${encodeURIComponent(`Hello ${mess.contactName}! I want to enquire about your mess "${mess.name}" listed on RoomNearMe Ranje. Please share details.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs transition-all active:scale-95"
                    >
                      <MessageSquare className="w-3.5 h-3.5 fill-current" />
                      WhatsApp
                    </a>
                    <a
                      href={`tel:${mess.phone}`}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs transition-all active:scale-95"
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-500" />
                      Call
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── EMERGENCY CONTACTS TAB ── */}
      {activeTab === 'emergency' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl flex items-start gap-3 text-xs" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>In case of emergency, call immediately. These are real local numbers for Ranje Gaon & Khed Shivapur area.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EMERGENCY_CONTACTS.map((em, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl flex items-center justify-between animate-fade-in"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded border" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', borderColor: 'rgba(239,68,68,0.3)' }}>
                    {em.category}
                  </span>
                  <h4 className="font-bold text-sm mt-1.5" style={{ color: 'var(--text-primary)' }}>{em.name}</h4>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{em.location}</p>
                </div>
                <a
                  href={`tel:${em.number}`}
                  className="px-3 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all active:scale-95"
                  style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}
                >
                  <Phone className="w-3.5 h-3.5" />
                  {em.number}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
