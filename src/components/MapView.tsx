import React, { useEffect } from 'react';
import { Property, AppLanguage } from '../types';
import L from 'leaflet';

interface MapViewProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  language: AppLanguage;
}

export const MapView: React.FC<MapViewProps> = ({
  properties,
  onSelectProperty,
  language
}) => {

  useEffect(() => {
    // Default center on Ranje Gaon / Khed Shivapur (lat: 18.2917, lng: 73.8447)
    const map = L.map('ranje-leaflet-map').setView([18.2917, 73.8447], 14);

    // Dark Leaflet Tile Layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    // Custom Green Icon for Available Rooms
    const availableIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="background-color: #22c55e; color: #020617; font-weight: 800; font-size: 11px; padding: 4px 8px; border-radius: 20px; border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.4); display: flex; align-items: center; gap: 4px;">
              🏠 Room
            </div>`,
      iconSize: [65, 30],
      iconAnchor: [32, 15]
    });

    // Add Markers for properties
    properties.forEach((prop) => {
      if (prop.latitude && prop.longitude) {
        const marker = L.marker([prop.latitude, prop.longitude], { icon: availableIcon }).addTo(map);

        const popupContent = document.createElement('div');
        popupContent.className = 'p-1 text-slate-100 max-w-[220px]';
        popupContent.innerHTML = `
          <div style="font-weight: 700; font-size: 13px; color: #22c55e; margin-bottom: 2px;">₹${prop.rent.toLocaleString()} /mo</div>
          <div style="font-weight: 600; font-size: 12px; line-height: 1.3; color: white; margin-bottom: 4px;">${prop.title}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">📍 ${prop.location}</div>
          <button id="map-btn-${prop.id}" style="background-color: #22c55e; color: #020617; font-weight: 700; font-size: 11px; width: 100%; padding: 5px; border-radius: 8px; border: none; cursor: pointer;">
            View Details
          </button>
        `;

        marker.bindPopup(popupContent);

        marker.on('popupopen', () => {
          const btn = document.getElementById(`map-btn-${prop.id}`);
          if (btn) {
            btn.onclick = () => {
              onSelectProperty(prop);
            };
          }
        });
      }
    });

    // Cleanup map on unmount
    return () => {
      map.remove();
    };
  }, [properties]);

  return (
    <div className="w-full h-[550px] relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl glass-panel p-2">
      <div id="ranje-leaflet-map" className="w-full h-full rounded-2xl" />
      <div className="absolute top-4 right-4 z-[400] bg-slate-950/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 text-xs font-semibold text-emerald-400 flex items-center gap-2 shadow-lg">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
        Interactive Map: Ranje Gaon & Khed Shivapur
      </div>
    </div>
  );
};
