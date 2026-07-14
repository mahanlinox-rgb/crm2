import React, { useEffect, useRef } from 'react';
import { Property } from '../types';
import { MapPin, Navigation } from 'lucide-react';
import { toPersianNum } from '../utils/persianCalendar';

interface Props {
  properties: Property[];
  theme: 'dark' | 'light';
  selectedPropertyId?: string;
  center?: [number, number];
  zoom?: number;
}

// Qaemshahr center coordinates
const QAEMSHAHR_CENTER: [number, number] = [36.4632, 52.8605];

// Neighborhood approximate coordinates
const NEIGHBORHOOD_COORDS: Record<string, [number, number]> = {
  'طالقانی': [36.465, 52.858],
  'کپوچال': [36.458, 52.865],
  'چناربن': [36.468, 52.852],
  'سیبستان': [36.460, 52.870],
  'قصبه': [36.450, 52.855],
  'کتیبه': [36.470, 52.862],
  'میان محله': [36.455, 52.850],
  'کمربندی': [36.448, 52.858],
  'کارخانه': [36.445, 52.875],
  'شهید بهشتی': [36.466, 52.860],
  'حسن‌آباد': [36.440, 52.845],
  'کلگرمحله': [36.462, 52.848],
  'وریجی': [36.475, 52.868],
  'راهبند': [36.458, 52.878],
  'امام علی': [36.463, 52.855],
};

function getCoordsForNeighborhood(hood: string): [number, number] {
  for (const [key, coords] of Object.entries(NEIGHBORHOOD_COORDS)) {
    if (hood.includes(key) || key.includes(hood)) return coords;
  }
  // Offset randomly to spread markers
  return [QAEMSHAHR_CENTER[0] + (Math.random() - 0.5) * 0.02, QAEMSHAHR_CENTER[1] + (Math.random() - 0.5) * 0.02];
}

export default function PropertyMap({ properties, theme, selectedPropertyId, center = QAEMSHAHR_CENTER, zoom = 14 }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const L = (window as any).L;
    if (!L) {
      // Load Leaflet dynamically
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
      
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => initMap();
      document.body.appendChild(script);
    } else {
      initMap();
    }

    function initMap() {
      const L2 = (window as any).L;
      if (!L2 || !mapRef.current) return;

      mapInstance.current = L2.map(mapRef.current, {
        center,
        zoom,
        zoomControl: true,
      });

      L2.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19,
      }).addTo(mapInstance.current);

      updateMarkers();
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapInstance.current) updateMarkers();
  }, [properties, selectedPropertyId]);

  function updateMarkers() {
    const L2 = (window as any).L;
    if (!L2 || !mapInstance.current) return;

    // Clear old markers
    markersRef.current.forEach(m => mapInstance.current.removeLayer(m));
    markersRef.current = [];

    properties.forEach(prop => {
      const coords = getCoordsForNeighborhood(prop.neighborhood);
      const isSelected = prop.id === selectedPropertyId;
      
      const marker = L2.circleMarker(coords, {
        radius: isSelected ? 12 : 8,
        color: isSelected ? '#f59e0b' : prop.dealType === 'SALE' ? '#3b82f6' : '#0d9488',
        fillColor: isSelected ? '#f59e0b' : prop.dealType === 'SALE' ? '#3b82f6' : '#0d9488',
        fillOpacity: 0.8,
        weight: isSelected ? 3 : 1,
      }).addTo(mapInstance.current);

      marker.bindPopup(`
        <div dir="rtl" style="font-family:sans-serif;min-width:180px">
          <b style="display:block;margin-bottom:4px;font-size:13px">${prop.title}</b>
          <span style="display:block;font-size:11px;color:#64748b">📍 ${prop.neighborhood}</span>
          <span style="display:block;font-size:11px;color:#64748b">📐 ${prop.area}m² | ${prop.bedrooms} خواب</span>
          <span style="display:block;font-size:12px;margin-top:4px;color:#1e40af;font-weight:bold">${prop.price ? Math.round(prop.price/1000000).toLocaleString('fa-IR') + ' میلیون' : Math.round((prop.deposit||0)/1000000).toLocaleString('fa-IR') + ' میلیون'}</span>
          <span style="display:block;font-size:10px;margin-top:4px;color:#94a3b8">📞 ${prop.ownerPhone}</span>
        </div>
      `);

      markersRef.current.push(marker);
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <MapPin size={16} className="text-amber-500" />
        <span className={`text-xs font-bold ${theme === 'dark' ? 'text-gray-400' : 'text-slate-500'}`}>
          نمایش ${properties.length} ملک روی نقشه | قائمشهر
        </span>
      </div>
      <div ref={mapRef} className="w-full h-[500px] rounded-2xl border overflow-hidden z-0" style={{ zIndex: 0 }} />
    </div>
  );
}
