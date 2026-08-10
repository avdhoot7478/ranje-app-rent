import React from 'react';
import { X, Printer, QrCode, Phone, MapPin, CheckCircle, Home } from 'lucide-react';
import { Property } from '../types';

interface PrintableQRPosterProps {
  property: Property | null;
  onClose: () => void;
}

export const PrintableQRPoster: React.FC<PrintableQRPosterProps> = ({
  property,
  onClose
}) => {
  if (!property) return null;

  const handlePrint = () => {
    window.print();
  };

  const whatsappMessage = encodeURIComponent(
    `Hello! I scanned the QR code on your gate poster for "${property.title}" in ${property.location}. Is it available?`
  );
  const qrTargetUrl = `https://wa.me/${property.ownerPhone.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8">
        
        {/* Header bar (no-print) */}
        <div className="no-print flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Printer className="w-4 h-4 text-emerald-400" />
            Printable Gate Notice Poster Generator
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Print Poster / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE POSTER CONTAINER */}
        <div className="printable-area p-8 bg-white text-slate-950 font-sans space-y-6 border-8 border-emerald-600 rounded-2xl m-4">
          
          {/* Poster Top Banner */}
          <div className="text-center border-b-4 border-emerald-600 pb-4">
            <div className="inline-block bg-emerald-600 text-white font-extrabold text-xs px-4 py-1 rounded-full uppercase tracking-wider mb-2">
              RoomNearMe Ranje-Shivapur Portal
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 uppercase">
              भाड्याने देणे आहे / ROOM FOR RENT
            </h1>
            <p className="text-lg font-bold text-emerald-700 mt-1">
              {property.category} • {property.location}
            </p>
          </div>

          {/* Pricing Highlight Box */}
          <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-4 text-center">
            <div className="text-sm font-bold text-emerald-900 uppercase">मासिक भाडे / Monthly Rent</div>
            <div className="text-5xl font-black text-emerald-600 my-1">
              ₹{property.rent.toLocaleString()} <span className="text-lg font-bold text-slate-600">/महिना</span>
            </div>
            <div className="text-sm font-semibold text-slate-700">
              डिपॉझिट (Deposit): ₹{property.deposit.toLocaleString()}
            </div>
          </div>

          {/* Specs & QR Code Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            
            {/* Left Specs */}
            <div className="space-y-3 text-sm font-semibold text-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>पत्ता: {property.landmark}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>पाणी सोय: {property.waterSupply}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>जवळची कंपनी: {property.nearestCompany}</span>
              </div>
              {property.nightShiftFriendly && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>नाईट शिफ्ट कामगारांसाठी उत्तम सोय</span>
                </div>
              )}
              {property.cotBasisAvailable && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>कॉट बेसिस उपलब्ध (₹{property.cotRentPerMonth}/कॉट)</span>
                </div>
              )}
            </div>

            {/* Right QR Box */}
            <div className="border-4 border-dashed border-slate-300 rounded-2xl p-4 text-center bg-slate-50 space-y-2">
              <div className="w-36 h-36 mx-auto bg-white p-2 border border-slate-300 rounded-xl shadow-inner flex items-center justify-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrTargetUrl)}`}
                  alt="Room QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="text-xs font-bold text-slate-800">
                📲 फोनवरून कॅमेराने हा QR कोड स्कॅन करा
              </div>
              <div className="text-[11px] text-slate-500">
                (Scan QR to view photos & chat on WhatsApp)
              </div>
            </div>

          </div>

          {/* Owner Phone Footer */}
          <div className="border-t-4 border-slate-900 pt-4 text-center space-y-1">
            <div className="text-sm font-bold text-slate-600 uppercase">थेट संपर्क (Contact Owner)</div>
            <div className="text-3xl font-black text-slate-900 tracking-wider">
              📞 {property.ownerPhone}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              घरमालक: {property.ownerName}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
