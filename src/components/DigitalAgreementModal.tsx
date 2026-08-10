import React, { useState } from 'react';
import { X, FileText, Printer, CheckCircle2, Shield, Calendar, User, DollarSign } from 'lucide-react';
import { Property } from '../types';

interface DigitalAgreementModalProps {
  property: Property | null;
  onClose: () => void;
}

export const DigitalAgreementModal: React.FC<DigitalAgreementModalProps> = ({
  property,
  onClose
}) => {
  if (!property) return null;

  const [activeTab, setActiveTab] = useState<'agreement' | 'receipt'>('agreement');

  // Agreement Form State
  const [tenantName, setTenantName] = useState('Rahul Verma');
  const [tenantAadhaar, setTenantAadhaar] = useState('1234 5678 9012');
  const [tenantPhone, setTenantPhone] = useState('+91 9988776655');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  // Rent Receipt State
  const [receiptMonth, setReceiptMonth] = useState('August 2026');
  const [receiptAmount, setReceiptAmount] = useState(property.rent);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8">
        
        {/* Modal Top Bar (No Print) */}
        <div className="no-print flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('agreement')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'agreement' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              📜 11-Month Rental Agreement
            </button>
            <button
              onClick={() => setActiveTab('receipt')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'receipt' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              🧾 Instant Rent Receipt Slip
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE AGREEMENT / RECEIPT CONTENT */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
          
          {activeTab === 'agreement' ? (
            
            /* 11-Month Rent Agreement */
            <div className="printable-area p-8 bg-white text-slate-900 font-sans border border-slate-300 rounded-2xl space-y-6 text-sm">
              
              <div className="text-center border-b-2 border-slate-900 pb-4">
                <h1 className="text-2xl font-black uppercase text-slate-900 tracking-wider">
                  LEAVE AND LICENSE RENTAL AGREEMENT
                </h1>
                <p className="text-xs font-bold text-slate-600 mt-1">
                  (Duration: 11 Months • Ranje Gaon / Khed Shivapur Jurisdiction)
                </p>
              </div>

              {/* Editable Form Inputs in No-Print */}
              <div className="no-print p-4 rounded-xl bg-slate-100 border border-slate-300 space-y-3 text-xs">
                <div className="font-bold text-slate-800">Fill Tenant Details for Document:</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600">Tenant Name</label>
                    <input type="text" value={tenantName} onChange={(e) => setTenantName(e.target.value)} className="w-full border p-1 rounded" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600">Aadhaar Number</label>
                    <input type="text" value={tenantAadhaar} onChange={(e) => setTenantAadhaar(e.target.value)} className="w-full border p-1 rounded" />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600">Agreement Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full border p-1 rounded" />
                  </div>
                </div>
              </div>

              {/* Agreement Clauses Text */}
              <div className="space-y-4 leading-relaxed text-xs sm:text-sm">
                
                <p>
                  This Leave & License Agreement is executed on <strong>{startDate}</strong> at Ranje Gaon, Taluka Haveli/Bhor, District Pune between:
                </p>

                <div className="p-3 bg-slate-50 border rounded-lg space-y-1">
                  <div><strong>LICENSOR (Owner):</strong> {property.ownerName} ({property.ownerPhone})</div>
                  <div><strong>ADDRESS:</strong> {property.landmark}, {property.location}</div>
                </div>

                <div className="p-3 bg-slate-50 border rounded-lg space-y-1">
                  <div><strong>LICENSEE (Tenant):</strong> {tenantName}</div>
                  <div><strong>AADHAAR NO:</strong> {tenantAadhaar} | <strong>PHONE:</strong> {tenantPhone}</div>
                </div>

                <h3 className="font-bold text-slate-900 border-b pb-1 text-sm">TERMS & CONDITIONS:</h3>

                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    <strong>RENT AMOUNT:</strong> The Licensee agrees to pay monthly rent of <strong>₹{property.rent.toLocaleString()}</strong> on or before 5th of every calendar month.
                  </li>
                  <li>
                    <strong>SECURITY DEPOSIT:</strong> The Licensee has deposited <strong>₹{property.deposit.toLocaleString()}</strong> as refundable security deposit with the Owner.
                  </li>
                  <li>
                    <strong>WATER & ELECTRICITY:</strong> Water supply is provided as <em>{property.waterSupply}</em>. Electricity bill shall be paid extra per meter reading.
                  </li>
                  <li>
                    <strong>PROPERTY USE:</strong> The premises ({property.category}) shall be used strictly for residential/authorized storage purpose only.
                  </li>
                  <li>
                    <strong>NOTICE PERIOD:</strong> Either party can terminate this agreement by giving 1 month advance notice.
                  </li>
                </ol>

              </div>

              {/* Signature Block */}
              <div className="grid grid-cols-2 gap-8 pt-12 text-center text-xs font-bold border-t">
                <div>
                  <div className="h-12"></div>
                  <div>_______________________</div>
                  <div>OWNER SIGNATURE</div>
                  <div>({property.ownerName})</div>
                </div>
                <div>
                  <div className="h-12"></div>
                  <div>_______________________</div>
                  <div>TENANT SIGNATURE</div>
                  <div>({tenantName})</div>
                </div>
              </div>

            </div>

          ) : (

            /* Instant Rent Receipt */
            <div className="printable-area p-8 bg-white text-slate-900 font-sans border-2 border-emerald-600 rounded-2xl space-y-6">
              
              <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-4">
                <div>
                  <h1 className="text-2xl font-black text-emerald-800">OFFICIAL RENT RECEIPT</h1>
                  <p className="text-xs font-bold text-slate-500">Receipt No: RCT-{Math.floor(100000 + Math.random() * 900000)}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-500">Date</div>
                  <div className="text-sm font-extrabold text-slate-900">{new Date().toLocaleDateString('en-IN')}</div>
                </div>
              </div>

              {/* Receipt Inputs in No-Print */}
              <div className="no-print p-4 rounded-xl bg-slate-100 border space-y-2 text-xs">
                <div className="font-bold">Receipt Details:</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600">Month Paid For</label>
                    <input type="text" value={receiptMonth} onChange={(e) => setReceiptMonth(e.target.value)} className="w-full border p-1 rounded" />
                  </div>
                  <div>
                    <label className="block text-slate-600">Amount Received (₹)</label>
                    <input type="number" value={receiptAmount} onChange={(e) => setReceiptAmount(Number(e.target.value))} className="w-full border p-1 rounded" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-3 text-sm">
                <div>Received with thanks from <strong>{tenantName}</strong> the sum of <strong>₹{receiptAmount.toLocaleString()}</strong> towards rent for the month of <strong>{receiptMonth}</strong> for property <strong>{property.title}</strong> in {property.location}.</div>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs font-bold">
                <div>Payment Status: <span className="text-emerald-700 font-extrabold">PAID VIA UPI / CASH</span></div>
                <div>
                  <div className="h-10"></div>
                  <div>_______________________</div>
                  <div>OWNER SIGNATURE / STAMP</div>
                  <div>({property.ownerName})</div>
                </div>
              </div>

            </div>

          )}

        </div>

      </div>

    </div>
  );
};
