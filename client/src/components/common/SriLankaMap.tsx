import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { TrainingInstitution } from '../../types';

interface SriLankaMapProps {
  institutions: TrainingInstitution[];
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
}

// Exact equirectangular bounds of /naita-assets/images/sri-lanka-relief-map.jpg (1200x1838)
const MAP_BOUNDS = {
  north: 10.2,
  south: 5.5,
  west: 79.2,
  east: 82.3,
};

const DISTRICT_COORDS: { name: string; lat: number; lng: number; missingOffice?: boolean }[] = [
  { name: 'Jaffna', lat: 9.6615, lng: 80.0255 },
  { name: 'Kilinochchi', lat: 9.3803, lng: 80.377 },
  { name: 'Mullaitivu', lat: 9.2671, lng: 80.8142 },
  { name: 'Mannar', lat: 8.981, lng: 79.9044, missingOffice: true },
  { name: 'Vavuniya', lat: 8.7542, lng: 80.4982 },
  { name: 'Trincomalee', lat: 8.5874, lng: 81.2152 },
  { name: 'Anuradhapura', lat: 8.3114, lng: 80.4037 },
  { name: 'Puttalam', lat: 8.0362, lng: 79.8283 },
  { name: 'Polonnaruwa', lat: 7.9403, lng: 81.0188 },
  { name: 'Batticaloa', lat: 7.717, lng: 81.7 },
  { name: 'Kurunegala', lat: 7.4863, lng: 80.3623 },
  { name: 'Matale', lat: 7.4675, lng: 80.6234 },
  { name: 'Ampara', lat: 7.2975, lng: 81.682 },
  { name: 'Kandy', lat: 7.2906, lng: 80.6337 },
  { name: 'Kegalle', lat: 7.2513, lng: 80.3464 },
  { name: 'Gampaha', lat: 7.084, lng: 80.0098 },
  { name: 'Badulla', lat: 6.9934, lng: 81.055 },
  { name: 'Nuwara Eliya', lat: 6.9497, lng: 80.7891 },
  { name: 'Colombo', lat: 6.9271, lng: 79.8612 },
  { name: 'Monaragala', lat: 6.8728, lng: 81.3507 },
  { name: 'Ratnapura', lat: 6.6828, lng: 80.3992 },
  { name: 'Kalutara', lat: 6.5854, lng: 79.9607 },
  { name: 'Hambantota', lat: 6.1241, lng: 81.1185 },
  { name: 'Galle', lat: 6.0535, lng: 80.221 },
  { name: 'Matara', lat: 5.9549, lng: 80.555 },
];

function latLngToPercent(lat: number, lng: number) {
  const left = ((lng - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * 100;
  const top = ((MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * 100;
  return { left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` };
}

export const SriLankaMap: React.FC<SriLankaMapProps> = ({
  institutions,
  selectedDistrict,
  onSelectDistrict,
}) => {
  const [zoom, setZoom] = useState(1);
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="bg-white border border-naita-border rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-extrabold text-naita-ink">Sri Lanka Geographic Network Map</h3>
          <p className="text-xs text-naita-muted">Click any district pin on the relief map to filter centres</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out map"
            className="p-1.5 rounded-lg border border-naita-border hover:border-naita-maroon text-naita-ink"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in map"
            className="p-1.5 rounded-lg border border-naita-border hover:border-naita-maroon text-naita-ink"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          {(zoom !== 1 || (selectedDistrict && selectedDistrict !== 'All')) && (
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                onSelectDistrict('All');
              }}
              aria-label="Reset map"
              className="p-1.5 rounded-lg border border-naita-border hover:border-naita-maroon text-naita-maroon"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Real Geographical Sri Lanka Relief Image with Interactive Markers */}
      <div className="relative overflow-auto rounded-xl border border-naita-border bg-[#A7D3EC] max-h-[500px]">
        <div
          className="relative w-full transition-transform duration-300 origin-center"
          style={{ transform: `scale(${zoom})` }}
        >
          <img
            src="/naita-assets/images/sri-lanka-relief-map.jpg"
            alt="Geographical Relief Map of Sri Lanka"
            className="w-full h-auto block select-none"
          />

          {DISTRICT_COORDS.map((dp) => {
            const pos = latLngToPercent(dp.lat, dp.lng);
            const distInsts = institutions.filter(
              (i) => i.district.toLowerCase() === dp.name.toLowerCase()
            );
            const hasNational = distInsts.some((i) =>
              i.institution_type.toLowerCase().includes('national')
            );
            const isSelected = selectedDistrict.toLowerCase() === dp.name.toLowerCase();
            const isHovered = hovered === dp.name;

            const pinColor = dp.missingOffice
              ? 'bg-gray-600'
              : hasNational
              ? 'bg-naita-gold text-naita-ink'
              : isSelected
              ? 'bg-[#0068A8]'
              : 'bg-naita-maroon';

            return (
              <div
                key={dp.name}
                style={{ left: pos.left, top: pos.top }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              >
                {isSelected && (
                  <span className="absolute inset-0 -m-1.5 rounded-full bg-naita-gold/60 animate-ping pointer-events-none" />
                )}
                <button
                  type="button"
                  onClick={() => onSelectDistrict(isSelected ? 'All' : dp.name)}
                  onMouseEnter={() => setHovered(dp.name)}
                  onMouseLeave={() => setHovered(null)}
                  aria-label={`${dp.name} District (${distInsts.length} centres)`}
                  className={`relative rounded-full border-2 border-white shadow-md transition-transform duration-200 hover:scale-125 ${pinColor} ${
                    hasNational || isSelected ? 'w-4 h-4' : 'w-3 h-3'
                  }`}
                />

                {(isHovered || isSelected) && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2.5 py-1 rounded-lg bg-stone-900/95 text-white text-[10px] whitespace-nowrap shadow-xl pointer-events-none z-30">
                    <span className="font-bold">{dp.name}</span>
                    <span className="text-stone-300 ml-1">
                      • {dp.missingOffice ? 'Pending verification' : `${distInsts.length} centre(s)`}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-naita-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-naita-gold border border-stone-500 inline-block" />
          Head Office & National Institutes (Colombo)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-naita-maroon border border-white inline-block" />
          District Offices (24 Published)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-gray-600 border border-white inline-block" />
          Pending Verification (Mannar)
        </span>
      </div>
    </div>
  );
};
