import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Database, Copy, Check, Users, Home, LogOut, Clock, Utensils, Trash2, MessageSquare } from 'lucide-react';
import { Property, AppLanguage, AuthUser } from '../types';
import { getAllOwners, toggleOwnerApproval, logout, RegisteredOwner } from '../lib/auth';
import { MessService, getAllMessServices, approveMessService, deleteMessService } from '../lib/messStore';

interface AdminDashboardProps {
  properties: Property[];
  onToggleVerification: (id: string, currentVerification: boolean) => void;
  onApproveProperty: (id: string) => void;
  onRejectProperty: (id: string) => void;
  currentUser: AuthUser;
  onLogout: () => void;
  language: AppLanguage;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  properties,
  onToggleVerification,
  onApproveProperty,
  onRejectProperty,
  currentUser,
  onLogout,
  language
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'owners' | 'mess' | 'sql'>('pending');
  const [copiedSql, setCopiedSql] = useState(false);
  const [owners, setOwners] = useState<RegisteredOwner[]>([]);
  const [messServices, setMessServices] = useState<MessService[]>([]);

  const refreshMess = async () => {
    const data = await getAllMessServices();
    setMessServices(data);
  };

  const refreshOwners = async () => {
    const data = await getAllOwners();
    setOwners(data);
  };

  React.useEffect(() => {
    refreshMess();
    refreshOwners();
  }, []);

  const pendingMess = messServices.filter(m => !m.isApproved);

  const pendingOwners = owners.filter(o => !o.isApproved);
  const pendingProperties = properties.filter(p => !p.isApproved);
  const approvedProperties = properties.filter(p => p.isApproved);
  const total = properties.length;
  const verifiedCount = properties.filter(p => p.isVerified).length;
  const availableCount = properties.filter(p => p.isAvailable && p.isApproved).length;

  const handleToggleOwner = async (ownerId: string) => {
    await toggleOwnerApproval(ownerId);
    await refreshOwners();
  };

  const sqlSchema = `CREATE TABLE properties (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  rent NUMERIC NOT NULL,
  deposit NUMERIC NOT NULL,
  location TEXT NOT NULL,
  landmark TEXT NOT NULL,
  "nearestCompany" TEXT NOT NULL,
  "distanceKm" NUMERIC NOT NULL,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  photos TEXT[] NOT NULL,
  "ownerName" TEXT NOT NULL,
  "ownerPhone" TEXT NOT NULL,
  "ownerUserId" TEXT,
  "waterSupply" TEXT NOT NULL,
  "genderPref" TEXT NOT NULL,
  amenities TEXT[] NOT NULL,
  "isAvailable" BOOLEAN DEFAULT TRUE,
  "isVerified" BOOLEAN DEFAULT FALSE,
  "isApproved" BOOLEAN DEFAULT FALSE,
  "nightShiftFriendly" BOOLEAN DEFAULT TRUE,
  "cotBasisAvailable" BOOLEAN DEFAULT FALSE,
  "cotRentPerMonth" NUMERIC,
  created_at TEXT NOT NULL,
  description TEXT,
  "viewsCount" INT DEFAULT 0
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read All" ON properties FOR SELECT USING (true);
CREATE POLICY "Owners can insert" ON properties FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can update own" ON properties FOR UPDATE USING (true);

-- ── Mess & Tiffin Services Table ───────────────────────────────────────────
CREATE TABLE mess_services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  "monthlyRate" NUMERIC NOT NULL,
  "dailyRate" NUMERIC NOT NULL,
  "contactName" TEXT NOT NULL,
  phone TEXT NOT NULL,
  location TEXT NOT NULL,
  timing TEXT NOT NULL,
  speciality TEXT NOT NULL,
  "isApproved" BOOLEAN DEFAULT FALSE,
  "submittedAt" TEXT NOT NULL
);

ALTER TABLE mess_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read All Mess" ON mess_services FOR SELECT USING (true);
CREATE POLICY "Public Insert Mess" ON mess_services FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin Update Mess" ON mess_services FOR UPDATE USING (true);

-- ── Owners Table ────────────────────────────────────────────────────────────
CREATE TABLE owners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  "aadhaarLast4" TEXT NOT NULL,
  "registeredAt" TEXT NOT NULL,
  "isApproved" BOOLEAN DEFAULT FALSE
);

ALTER TABLE owners DISABLE ROW LEVEL SECURITY;`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Admin Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex items-center justify-between">
        <div>
          <p className="text-xs text-amber-400 font-bold flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Admin Logged In</p>
          <h1 className="text-xl font-extrabold text-white mt-0.5">Admin Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">Platform Admin • Full Access</p>
        </div>
        <button
          onClick={() => { logout(); onLogout(); }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs border border-slate-700 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><Home className="w-3.5 h-3.5 text-slate-500" /> Total Listings</div>
          <div className="text-2xl font-extrabold text-white">{total}</div>
        </div>
        <div className="bg-rose-950/40 border border-rose-800/50 rounded-2xl p-5">
          <div className="text-xs text-rose-400 mb-1 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Pending Approval</div>
          <div className="text-2xl font-extrabold text-rose-400">{pendingProperties.length}</div>
          {pendingProperties.length > 0 && <div className="text-[10px] text-rose-400 mt-1 font-medium animate-pulse">Needs your review!</div>}
        </div>
        <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-2xl p-5">
          <div className="text-xs text-emerald-400 mb-1 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Approved Live</div>
          <div className="text-2xl font-extrabold text-emerald-400">{approvedProperties.length}</div>
        </div>
        <div className={`rounded-2xl p-5 ${pendingOwners.length > 0 ? 'bg-amber-950/40 border border-amber-800/50' : 'bg-slate-900 border border-slate-800'}`}>
          <div className={`text-xs mb-1 flex items-center gap-1 ${pendingOwners.length > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
            <Users className="w-3.5 h-3.5" /> Registered Owners
          </div>
          <div className={`text-2xl font-extrabold ${pendingOwners.length > 0 ? 'text-amber-400' : 'text-white'}`}>{owners.length}</div>
          {pendingOwners.length > 0 && (
            <div className="text-[10px] text-amber-300 font-bold mt-1 animate-pulse">{pendingOwners.length} pending approval!</div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-2xl border border-slate-800 w-full sm:w-auto overflow-x-auto">
        {[
          { key: 'pending', label: `⏳ Pending (${pendingProperties.length})` },
          { key: 'all', label: `✅ All Listings (${total})` },
          { key: 'owners', label: pendingOwners.length > 0 ? `👤 Owners (${pendingOwners.length} pending ⚠️)` : `👤 Owners (${owners.length})` },
          { key: 'mess', label: pendingMess.length > 0 ? `🍱 Mess (${pendingMess.length} pending ⚠️)` : `🍱 Mess (${messServices.length})` },
          { key: 'sql', label: '🗄️ Supabase SQL' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.key ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── PENDING APPROVAL TAB ── */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingProperties.length === 0 ? (
            <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-3xl">
              <div className="text-4xl mb-2">✅</div>
              <p className="text-slate-400 font-semibold">No pending listings. All caught up!</p>
            </div>
          ) : (
            pendingProperties.map(p => (
              <div key={p.id} className="bg-slate-900 border border-amber-800/40 rounded-3xl overflow-hidden">
                
                <div className="flex flex-col sm:flex-row gap-0">
                  {/* Image */}
                  <div className="sm:w-52 h-40 sm:h-auto shrink-0 bg-slate-950">
                    <img src={p.photos[0]} alt={p.title} className="w-full h-full object-cover" />
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          ⏳ Pending Review
                        </span>
                        <h3 className="font-extrabold text-white text-lg mt-1">{p.title}</h3>
                        <p className="text-xs text-slate-400">📍 {p.landmark}, {p.location}</p>
                        <p className="text-xs text-emerald-400 font-semibold mt-1">₹{p.rent}/month • Deposit: ₹{p.deposit}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                      <div><span className="text-slate-500">Owner:</span> {p.ownerName}</div>
                      <div><span className="text-slate-500">Phone:</span> {p.ownerPhone}</div>
                      <div><span className="text-slate-500">Near:</span> {p.nearestCompany}</div>
                      <div><span className="text-slate-500">Submitted:</span> {p.created_at}</div>
                    </div>

                    <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800 line-clamp-2">
                      {p.description}
                    </p>

                    {/* Photo count */}
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5">
                        {p.photos.slice(0, 4).map((photo, idx) => (
                          <img key={idx} src={photo} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-700" />
                        ))}
                      </div>
                      <span className="text-xs text-slate-500">{p.photos.length} photo{p.photos.length !== 1 ? 's' : ''}</span>
                    </div>

                    {/* Admin Review Checklist */}
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-400 space-y-1">
                      <p className="font-bold text-slate-300 mb-1.5">✅ Before approving, verify:</p>
                      <p>📸 Photos show actual room/property (not faces or selfies)</p>
                      <p>💰 Rent amount looks realistic for this area</p>
                      <p>📞 Owner phone number looks valid</p>
                      <p>📝 Description is genuine and not spam</p>
                    </div>

                    {/* Approve / Reject Actions */}
                    <div className="flex items-center gap-3 pt-2 border-t border-slate-800">
                      <button
                        onClick={() => onApproveProperty(p.id)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve & Publish Live
                      </button>

                      <button
                        onClick={() => onRejectProperty(p.id)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold text-xs border border-rose-500/30 transition-all"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject Listing
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      )}

      {/* ── ALL LISTINGS TAB ── */}
      {activeTab === 'all' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Photo</th>
                  <th className="p-3">Property</th>
                  <th className="p-3">Rent</th>
                  <th className="p-3">Owner</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {properties.map(p => (
                  <tr key={p.id} className="hover:bg-slate-950/60 transition-colors">
                    <td className="p-3">
                      <img src={p.photos[0]} alt="" className="w-14 h-10 rounded-lg object-cover border border-slate-700" />
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-white max-w-[200px] truncate">{p.title}</div>
                      <div className="text-slate-400 text-[11px]">📍 {p.location} • {p.category}</div>
                    </td>
                    <td className="p-3 font-bold text-emerald-400">₹{p.rent}<span className="text-slate-500 font-normal">/mo</span></td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-200">{p.ownerName}</div>
                      <div className="text-[11px] text-slate-400">{p.ownerPhone}</div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        p.isApproved ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}>
                        {p.isApproved ? 'Live' : 'Pending'}
                      </span>
                    </td>
                    <td className="p-3">
                      {!p.isApproved ? (
                        <button onClick={() => onApproveProperty(p.id)} className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-[11px] border border-emerald-500/30 hover:bg-emerald-500/30">Approve</button>
                      ) : (
                        <button onClick={() => onRejectProperty(p.id)} className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 font-bold text-[11px] border border-rose-500/30 hover:bg-rose-500/30">Remove</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── REGISTERED OWNERS TAB ── */}
      {activeTab === 'owners' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          {owners.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">No owners registered yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Aadhaar (last 4)</th>
                    <th className="p-3">Registered</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {owners.map(owner => (
                    <tr key={owner.id} className={`hover:bg-slate-950/60 transition-colors ${!owner.isApproved ? 'bg-amber-950/20' : ''}`}>
                      <td className="p-3 font-semibold text-white">
                        {owner.name}
                        {!owner.isApproved && <span className="ml-2 text-[10px] text-amber-400 font-bold animate-pulse">⏳ New</span>}
                      </td>
                      <td className="p-3 text-slate-300">{owner.phone}</td>
                      <td className="p-3 text-slate-400 tracking-widest">****{owner.aadhaarLast4}</td>
                      <td className="p-3 text-slate-400">{new Date(owner.registeredAt).toLocaleDateString('en-IN')}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          owner.isApproved ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {owner.isApproved ? '✅ Approved' : '⏳ Pending'}
                        </span>
                      </td>
                      <td className="p-3">
                        {!owner.isApproved ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleOwner(owner.id)}
                              className="px-3 py-1.5 rounded-lg font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md transition-all"
                            >
                              ✅ Approve
                            </button>
                            <button
                              onClick={() => {
                                const o = owners.find(x => x.id === owner.id);
                                if (o && window.confirm(`Reject and remove ${o.name}'s registration?`)) {
                                  // Remove owner logic here
                                  setOwners(owners.filter(x => x.id !== owner.id));
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg font-bold text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 transition-all"
                            >
                              ❌ Reject
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleToggleOwner(owner.id)}
                            className="px-2.5 py-1 rounded-lg font-bold text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border border-slate-700 transition-all"
                          >
                            Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── MESS SERVICES TAB ── */}
      {activeTab === 'mess' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          {messServices.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">No mess services submitted yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Name & Type</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Rate</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {messServices.map(mess => (
                    <tr key={mess.id} className={`hover:bg-slate-950/60 transition-colors ${!mess.isApproved ? 'bg-amber-950/20' : ''}`}>
                      <td className="p-3">
                        <div className="font-bold text-white">{mess.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{mess.type === 'Veg' ? '🟢' : mess.type === 'Non-Veg' ? '🔴' : '🟡'} {mess.type}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-200">{mess.contactName}</div>
                        <a href={`tel:${mess.phone}`} className="text-[11px] text-emerald-400">{mess.phone}</a>
                      </td>
                      <td className="p-3 text-slate-400">{mess.location}</td>
                      <td className="p-3">
                        <span className="font-bold text-amber-400">₹{mess.monthlyRate}</span>
                        <span className="text-slate-500">/mo</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          mess.isApproved ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {mess.isApproved ? '✅ Live' : '⏳ Pending'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {!mess.isApproved && (
                            <button
                              onClick={async () => { await approveMessService(mess.id); await refreshMess(); }}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all"
                            >
                              ✅ Approve
                            </button>
                          )}
                          <button
                            onClick={async () => { if (window.confirm(`Delete "${mess.name}"?`)) { await deleteMessService(mess.id); await refreshMess(); } }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 transition-all"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── SUPABASE SQL TAB ── */}
      {activeTab === 'sql' && (

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-white font-bold">
              <Database className="w-5 h-5 text-emerald-400" />
              Supabase SQL Schema
            </div>
            <button
              onClick={copySql}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5"
            >
              {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedSql ? 'Copied!' : 'Copy SQL'}
            </button>
          </div>
          <p className="text-xs text-slate-400">Paste in Supabase Dashboard → SQL Editor → New Query:</p>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 text-xs overflow-x-auto font-mono leading-relaxed">
            {sqlSchema}
          </pre>
        </div>
      )}

    </div>
  );
};
