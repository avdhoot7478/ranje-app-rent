import React, { useState } from 'react';
import { Building2, ShieldCheck, UserCheck, FileText, QrCode, Search, CheckCircle2, Download, Printer } from 'lucide-react';
import { Property, WorkerPass, AppLanguage } from '../types';
import { getTranslation } from '../data/translations';

interface CompanyPortalProps {
  properties: Property[];
  language: AppLanguage;
}

export const CompanyPortal: React.FC<CompanyPortalProps> = ({
  properties,
  language
}) => {
  const t = (key: string) => getTranslation(language, key);

  const [selectedCompany, setSelectedCompany] = useState('Khed Shivapur Industrial Estate');
  const [workerName, setWorkerName] = useState('');
  const [companyName, setCompanyName] = useState('Khed Shivapur Industrial Estate');
  const [designation, setDesignation] = useState('Machine Operator / Engineer');
  const [selectedPropertyId, setSelectedPropertyId] = useState(properties[0]?.id || '');
  const [generatedPass, setGeneratedPass] = useState<WorkerPass | null>(null);

  const filtered = properties.filter(p => 
    p.nearestCompany.toLowerCase().includes(selectedCompany.toLowerCase()) ||
    p.location.toLowerCase().includes(selectedCompany.toLowerCase())
  );

  const handleGeneratePass = (e: React.FormEvent) => {
    e.preventDefault();
    const prop = properties.find(p => p.id === selectedPropertyId);
    if (!workerName || !prop) return;

    const pass: WorkerPass = {
      id: `PASS-${Math.floor(100000 + Math.random() * 900000)}`,
      workerName,
      companyName,
      designation,
      propertyTitle: prop.title,
      ownerName: prop.ownerName,
      ownerPhone: prop.ownerPhone,
      rentAmount: prop.rent,
      issueDate: new Date().toLocaleDateString('en-IN'),
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`PASS-VERIFIED:${workerName}-${prop.title}`)}`
    };

    setGeneratedPass(pass);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold border border-blue-500/20 mb-2 inline-block">
              🏭 Factory HR & Manpower Contractor B2B Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Worker Accommodation & Verification Hub
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Find verified village rooms for new joining workers and generate digital HR Accommodation Passes.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Worker Accommodation Pass Builder */}
        <div className="lg:col-span-6 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <UserCheck className="w-5 h-5 text-blue-400" />
            Generate Worker Accommodation Pass
          </h2>

          <form onSubmit={handleGeneratePass} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Employee / Worker Full Name</label>
              <input
                type="text"
                required
                value={workerName}
                onChange={(e) => setWorkerName(e.target.value)}
                placeholder="e.g. Rahul Verma"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Company / Plant Name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Job Designation</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Select Allocated Verified Room</label>
              <select
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-blue-500"
              >
                {properties.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.title} - ₹{p.rent}/mo ({p.location})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Generate Worker Pass with QR
            </button>
          </form>

          {/* Generated Pass Result Box */}
          {generatedPass && (
            <div className="p-6 rounded-2xl bg-slate-950 border-2 border-blue-500/40 space-y-4 printable-area">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    VERIFIED WORKER PASS
                  </span>
                  <h3 className="font-extrabold text-white text-base mt-1">{generatedPass.workerName}</h3>
                  <p className="text-xs text-slate-400">{generatedPass.designation} • {generatedPass.companyName}</p>
                </div>
                <div className="w-20 h-20 bg-white p-1 rounded-xl">
                  <img src={generatedPass.qrCodeUrl} alt="QR" className="w-full h-full" />
                </div>
              </div>

              <div className="text-xs space-y-1.5 text-slate-300">
                <div><span className="text-slate-500">Allocated Room:</span> <strong className="text-white">{generatedPass.propertyTitle}</strong></div>
                <div><span className="text-slate-500">Owner Contact:</span> {generatedPass.ownerName} ({generatedPass.ownerPhone})</div>
                <div><span className="text-slate-500">Monthly Rent:</span> ₹{generatedPass.rentAmount} | <span className="text-slate-500">Pass ID:</span> {generatedPass.id}</div>
              </div>

              <button
                onClick={() => window.print()}
                className="no-print w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-blue-400" />
                Print Worker Pass
              </button>
            </div>
          )}

        </div>

        {/* Right Column: Industrial Gate Room Finder */}
        <div className="lg:col-span-6 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-400" />
              Rooms Nearby Industrial Zones
            </h2>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-1.5 focus:outline-none"
            >
              <option value="Khed Shivapur Industrial Estate">Khed Shivapur Industrial Estate</option>
              <option value="Shirwal MIDC">Shirwal MIDC</option>
              <option value="Ranje">Ranje Village</option>
            </select>
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {filtered.map(prop => (
              <div key={prop.id} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {prop.category}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-1">{prop.title}</h4>
                    <p className="text-xs text-slate-400">📍 {prop.landmark} ({prop.distanceKm} km from plant)</p>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-emerald-400 text-sm">₹{prop.rent}/mo</div>
                    <div className="text-[10px] text-slate-400">{prop.waterSupply}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
