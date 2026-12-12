import { useState, MouseEvent } from 'react';
import {
  ArrowRight,
  Compass,
  Minus,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { ParkingListing } from '../types/parking';
import { formatInr } from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface ChennaiMapProps {
  listings: ParkingListing[];
  hoveredId?: string | null;
  selectedId?: string | null;
  onSelectMarker?: (listing: ParkingListing) => void;
  onOpenListing?: (listing: ParkingListing) => void;
  // Picker mode for List Space Step 1
  pickerMode?: boolean;
  pickedCoords?: { x: number; y: number };
  onPickCoords?: (coords: { x: number; y: number }) => void;
  compact?: boolean;
}

const NEIGHBORHOOD_LABELS = [
  { name: 'Anna Nagar', x: 47, y: 20 },
  { name: 'Koyambedu', x: 35, y: 33 },
  { name: 'Poonamallee', x: 14, y: 42 },
  { name: 'Porur', x: 31, y: 60 },
  { name: 'T. Nagar', x: 66, y: 44 },
  { name: 'Guindy', x: 54, y: 74 },
  { name: 'Velachery', x: 69, y: 88 },
];

export function ChennaiMap({
  listings,
  hoveredId,
  selectedId,
  onSelectMarker,
  onOpenListing,
  pickerMode = false,
  pickedCoords,
  onPickCoords,
  compact = false,
}: ChennaiMapProps) {
  const [zoom, setZoom] = useState(1);
  const [activeCardId, setActiveCardId] = useState<string | null>(
    selectedId || null
  );

  const activeListing =
    listings.find((l) => l.id === (activeCardId || selectedId)) || null;

  const handleMapClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!pickerMode || !onPickCoords) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(92, Math.max(8, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    onPickCoords({ x, y });
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#E2E2DA] bg-[#ECECE4] select-none ${
        compact ? 'h-[260px]' : 'h-[520px] lg:h-[calc(100vh-148px)]'
      } ${pickerMode ? 'cursor-crosshair' : ''}`}
      onClick={handleMapClick}
    >
      {/* Scalable stylized architectural Chennai road grid */}
      <div
        className="absolute inset-0 transition-transform duration-200 ease-out origin-center"
        style={{ transform: `scale(${zoom})` }}
      >
        <svg
          viewBox="0 0 1000 800"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Base city land */}
          <rect width="1000" height="800" fill="#EAEAE2" />

          {/* Bay of Bengal subtle coastline on far east */}
          <path
            d="M 885 0 C 875 180, 865 360, 880 540 C 890 660, 910 740, 930 800 L 1000 800 L 1000 0 Z"
            fill="#DCE4E8"
          />
          <path
            d="M 885 0 C 875 180, 865 360, 880 540 C 890 660, 910 740, 930 800"
            stroke="#C7D3DA"
            strokeWidth="2"
            fill="none"
          />

          {/* Adyar River & Cooum subtle waterways */}
          <path
            d="M 0 580 C 180 560, 380 590, 560 560 C 700 540, 800 570, 880 565"
            stroke="#D2DDE2"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 100 320 C 310 340, 520 355, 875 370"
            stroke="#D6E0E4"
            strokeWidth="7"
            fill="none"
          />

          {/* Green pockets (Guindy National Park & Anna Nagar Tower Park) */}
          <path
            d="M 590 540 L 710 530 L 735 620 L 630 635 Z"
            fill="#DFE6D5"
          />
          <rect x="440" y="190" width="70" height="42" rx="8" fill="#DFE6D5" />
          <rect x="260" y="450" width="52" height="36" rx="8" fill="#DFE6D5" />

          {/* Secondary street grid */}
          <g stroke="#DFDFD6" strokeWidth="1.5">
            <line x1="0" y1="140" x2="880" y2="140" />
            <line x1="0" y1="260" x2="875" y2="260" />
            <line x1="0" y1="420" x2="875" y2="420" />
            <line x1="0" y1="670" x2="890" y2="670" />
            <line x1="160" y1="0" x2="160" y2="800" />
            <line x1="340" y1="0" x2="340" y2="800" />
            <line x1="520" y1="0" x2="520" y2="800" />
            <line x1="720" y1="0" x2="720" y2="800" />
          </g>

          {/* Major Chennai Arterial Corridors */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Poonamallee High Road */}
            <path
              d="M 40 375 C 210 365, 360 310, 540 285 L 860 275"
              stroke="#FFFFFF"
              strokeWidth="9"
            />
            <path
              d="M 40 375 C 210 365, 360 310, 540 285 L 860 275"
              stroke="#D8D8CE"
              strokeWidth="1.5"
            />
            {/* Mount Poonamallee Rd -> Guindy -> Anna Salai */}
            <path
              d="M 120 410 L 340 445 L 555 550 L 650 400 L 790 250"
              stroke="#FFFFFF"
              strokeWidth="10"
            />
            {/* 100 Feet Inner Ring Road (Koyambedu -> Guindy -> Velachery) */}
            <path
              d="M 430 80 L 395 310 L 470 475 L 560 555 L 680 680 L 740 780"
              stroke="#FFFFFF"
              strokeWidth="9"
            />
            {/* Chennai Bypass */}
            <path
              d="M 190 40 C 170 220, 210 420, 310 660 L 380 790"
              stroke="#F4F4EE"
              strokeWidth="7"
            />
          </g>
        </svg>

        {/* Subtle Neighborhood Area Typography */}
        {NEIGHBORHOOD_LABELS.map((n) => (
          <div
            key={n.name}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none text-[11px] font-display font-semibold tracking-wide text-[#6A7078]/85 whitespace-nowrap"
          >
            {n.name}
          </div>
        ))}

        {/* Listings Price Markers */}
        {!pickerMode &&
          listings.map((listing) => {
            const isHovered = hoveredId === listing.id;
            const isSelected =
              selectedId === listing.id || activeCardId === listing.id;
            const highlighted = isHovered || isSelected;

            return (
              <button
                key={listing.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCardId(listing.id);
                  onSelectMarker?.(listing);
                }}
                style={{
                  left: `${listing.coordinates.x}%`,
                  top: `${listing.coordinates.y}%`,
                }}
                aria-label={`${listing.title}, ${formatInr(listing.hourlyPrice)} per hour`}
                className={`cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md font-mono text-xs font-semibold tabular-nums transition-all duration-150 shadow-sm border ${
                  highlighted
                    ? 'z-30 bg-[#C7F36B] text-[#17191C] border-[#17191C] scale-110 shadow-md'
                    : 'z-10 bg-[#17191C] text-[#F8F8F5] border-[#17191C] hover:bg-[#2B2F36] hover:scale-105'
                }`}
              >
                {formatInr(listing.hourlyPrice)}/hr
              </button>
            );
          })}

        {/* Picker Mode Pin */}
        {pickerMode && pickedCoords && (
          <div
            style={{ left: `${pickedCoords.x}%`, top: `${pickedCoords.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="px-2.5 py-1 bg-[#17191C] text-[#C7F36B] rounded-md text-xs font-semibold shadow-md border border-[#C7F36B] whitespace-nowrap">
              Your Space Pin
            </div>
          </div>
        )}
      </div>

      {/* Top-Left Map Context Label */}
      <div className="absolute top-3.5 left-3.5 z-20 bg-[#F8F8F5]/95 backdrop-blur-xs border border-[#DEDED6] rounded-lg px-3 py-1.5 text-xs font-medium text-[#17191C] pointer-events-none">
        {pickerMode
          ? 'Click anywhere on Chennai map to drop your parking pin'
          : `Chennai Metro Area · ${listings.length} demo spaces shown`}
      </div>

      {/* Top-Right Zoom Controls */}
      <div
        className="absolute top-3.5 right-3.5 z-20 flex flex-col bg-[#F8F8F5] border border-[#DEDED6] rounded-lg overflow-hidden shadow-xs"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
          aria-label="Zoom in map"
          className="cursor-pointer p-2 text-[#17191C] hover:bg-[#EAEAE3] border-b border-[#E5E5DE] transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))}
          aria-label="Zoom out map"
          className="cursor-pointer p-2 text-[#17191C] hover:bg-[#EAEAE3] border-b border-[#E5E5DE] transition-colors"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          aria-label="Reset map view"
          className="cursor-pointer p-2 text-[#17191C] hover:bg-[#EAEAE3] transition-colors"
        >
          <Compass className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom Selected Listing Preview Popover */}
      {!pickerMode && !compact && activeListing && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-4 left-4 right-4 z-30 bg-white border border-[#DEDED6] rounded-xl p-3.5 shadow-[0_12px_32px_rgba(23,25,28,0.14)] flex items-center gap-3.5"
        >
          <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#ECECE5] shrink-0">
            <SafeImage
              src={activeListing.images[0]}
              alt={activeListing.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-display text-sm font-semibold text-[#17191C] truncate">
                {activeListing.title}
              </h4>
              <button
                type="button"
                onClick={() => setActiveCardId(null)}
                aria-label="Dismiss map preview"
                className="cursor-pointer p-1 -mr-1 -mt-1 text-[#5A6068] hover:text-[#17191C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#5A6068] mt-0.5 truncate">
              {activeListing.area} · {activeListing.structure} ·{' '}
              {activeListing.vehicles.join(', ')}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-semibold text-[#17191C] tabular-nums">
                  {formatInr(activeListing.hourlyPrice)}/hr
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#17191C] tabular-nums">
                  <Star className="h-3 w-3 fill-[#17191C]" />
                  {activeListing.rating.toFixed(1)}
                </span>
              </div>
              {onOpenListing && (
                <button
                  type="button"
                  onClick={() => onOpenListing(activeListing)}
                  className="cursor-pointer px-3 py-1.5 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-xs font-semibold rounded-md inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
