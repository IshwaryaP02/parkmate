import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Clock,
  List,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { CHENNAI_AREAS } from '../data/mockData';
import {
  ParkingListing,
  ParkingStructure,
  SearchCriteria,
  VehicleType,
} from '../types/parking';
import {
  calculateDurationHours,
  formatInr,
  formatTime12h,
  TIME_SLOTS,
} from '../utils/pricing';
import { ChennaiMap } from './ChennaiMap';
import { SafeImage } from './SafeImage';

interface FindParkingPageProps {
  listings: ParkingListing[];
  searchCriteria: SearchCriteria;
  savedIds: string[];
  onUpdateSearch: (criteria: SearchCriteria) => void;
  onSelectListing: (listing: ParkingListing) => void;
  onToggleSave: (listingId: string) => void;
}

type SortOption = 'recommended' | 'price-asc' | 'distance' | 'rating';

export function FindParkingPage({
  listings,
  searchCriteria,
  savedIds,
  onUpdateSearch,
  onSelectListing,
  onToggleSave,
}: FindParkingPageProps) {
  const [locationQuery, setLocationQuery] = useState(searchCriteria.location);
  const [date, setDate] = useState(searchCriteria.date);
  const [startTime, setStartTime] = useState(searchCriteria.startTime);
  const [endTime, setEndTime] = useState(searchCriteria.endTime);
  const [vehicleFilter, setVehicleFilter] = useState<VehicleType | 'All'>(
    searchCriteria.vehicle
  );
  const [structureFilter, setStructureFilter] = useState<
    ParkingStructure | 'All'
  >('All');
  const [cctvOnly, setCctvOnly] = useState(false);
  const [evOnly, setEvOnly] = useState(false);
  const [instantOnly, setInstantOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(80);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);
  const [mobileMode, setMobileMode] = useState<'list' | 'map'>('list');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sync external search changes
  useEffect(() => {
    setLocationQuery(searchCriteria.location);
    setDate(searchCriteria.date);
    setStartTime(searchCriteria.startTime);
    setEndTime(searchCriteria.endTime);
    setVehicleFilter(searchCriteria.vehicle);
  }, [searchCriteria]);

  const triggerBriefSkeleton = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 220);
  };

  const hours = calculateDurationHours(startTime, endTime);

  const filteredListings = useMemo(() => {
    const cleanQuery = locationQuery
      .toLowerCase()
      .replace(', chennai', '')
      .replace('chennai', '')
      .trim();

    const base = listings.filter((item) => {
      if (item.active === false) return false;
      if (cleanQuery) {
        const haystack =
          `${item.title} ${item.area} ${item.address} ${item.landmark}`.toLowerCase();
        if (!haystack.includes(cleanQuery)) return false;
      }
      if (
        vehicleFilter !== 'All' &&
        !item.vehicles.includes(vehicleFilter)
      ) {
        return false;
      }
      if (structureFilter !== 'All' && item.structure !== structureFilter) {
        return false;
      }
      if (cctvOnly && !item.hasCctv) return false;
      if (evOnly && !item.hasEvCharging) return false;
      if (instantOnly && !item.instantBooking) return false;
      if (item.hourlyPrice > maxPrice) return false;
      return true;
    });

    const sorted = [...base];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.hourlyPrice - b.hourlyPrice);
    } else if (sortBy === 'distance') {
      sorted.sort((a, b) => a.distanceKm - b.distanceKm);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [
    listings,
    locationQuery,
    vehicleFilter,
    structureFilter,
    cctvOnly,
    evOnly,
    instantOnly,
    maxPrice,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(locationQuery.trim()) ||
    vehicleFilter !== 'All' ||
    structureFilter !== 'All' ||
    cctvOnly ||
    evOnly ||
    instantOnly ||
    maxPrice < 80;

  const resetFilters = () => {
    setLocationQuery('');
    setVehicleFilter('All');
    setStructureFilter('All');
    setCctvOnly(false);
    setEvOnly(false);
    setInstantOnly(false);
    setMaxPrice(80);
    setSortBy('recommended');
    onUpdateSearch({
      location: '',
      date,
      startTime,
      endTime,
      vehicle: 'All',
    });
    triggerBriefSkeleton();
  };

  const applyTimeOrLocation = (nextLoc?: string) => {
    const loc = nextLoc !== undefined ? nextLoc : locationQuery;
    onUpdateSearch({
      location: loc,
      date,
      startTime,
      endTime,
      vehicle: vehicleFilter,
    });
    triggerBriefSkeleton();
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-6 pb-16">
      {/* Top Search Bar */}
      <div className="bg-white border border-[#E2E2DA] rounded-xl p-3.5 sm:p-4 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 relative">
            <Search className="h-4 w-4 text-[#5A6068] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              list="mp-chennai-areas"
              value={locationQuery}
              onChange={(e) => {
                setLocationQuery(e.target.value);
                onUpdateSearch({
                  location: e.target.value,
                  date,
                  startTime,
                  endTime,
                  vehicle: vehicleFilter,
                });
              }}
              placeholder="Search area or landmark (e.g. Porur, Guindy, T. Nagar)"
              aria-label="Search Chennai area or landmark"
              className="w-full h-10 pl-10 pr-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
            />
            <datalist id="mp-chennai-areas">
              {CHENNAI_AREAS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>

          <div className="md:col-span-2 relative">
            <Calendar className="h-4 w-4 text-[#5A6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                onUpdateSearch({
                  location: locationQuery,
                  date: e.target.value,
                  startTime,
                  endTime,
                  vehicle: vehicleFilter,
                });
              }}
              aria-label="Parking date"
              className="w-full h-10 pl-9 pr-2 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
            />
          </div>

          <div className="md:col-span-3 grid grid-cols-2 gap-2">
            <select
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                onUpdateSearch({
                  location: locationQuery,
                  date,
                  startTime: e.target.value,
                  endTime,
                  vehicle: vehicleFilter,
                });
              }}
              aria-label="Start time"
              className="h-10 px-2.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
            >
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {formatTime12h(t)}
                </option>
              ))}
            </select>
            <select
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                onUpdateSearch({
                  location: locationQuery,
                  date,
                  startTime,
                  endTime: e.target.value,
                  vehicle: vehicleFilter,
                });
              }}
              aria-label="End time"
              className="h-10 px-2.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
            >
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {formatTime12h(t)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowFiltersMobile((prev) => !prev)}
              className="lg:hidden cursor-pointer h-10 px-3 text-xs font-semibold bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg inline-flex items-center gap-1.5 text-[#17191C]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <div className="lg:hidden inline-flex p-1 bg-[#EAEAE3] rounded-lg">
              <button
                type="button"
                onClick={() => setMobileMode('list')}
                className={`cursor-pointer px-2.5 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1 ${
                  mobileMode === 'list'
                    ? 'bg-[#17191C] text-[#F8F8F5]'
                    : 'text-[#4F555D]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setMobileMode('map')}
                className={`cursor-pointer px-2.5 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1 ${
                  mobileMode === 'map'
                    ? 'bg-[#17191C] text-[#F8F8F5]'
                    : 'text-[#4F555D]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Map
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort results"
              className="h-10 px-3 text-xs font-medium bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg text-[#17191C] focus:border-[#17191C] focus:outline-none"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="distance">Nearest Hub</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Interactive Filter Controls Bar */}
        <div
          className={`${
            showFiltersMobile ? 'block' : 'hidden lg:flex'
          } mt-3.5 pt-3.5 border-t border-[#EFEFE9] flex-wrap items-center justify-between gap-3`}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Vehicle Type Segmented Buttons */}
            <div className="inline-flex p-0.5 bg-[#F1F1EC] rounded-lg border border-[#E5E5DE]">
              {(['All', 'Car', 'Bike', 'SUV'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVehicleFilter(v)}
                  className={`cursor-pointer px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    vehicleFilter === v
                      ? 'bg-[#17191C] text-[#F8F8F5]'
                      : 'text-[#4F555D] hover:text-[#17191C]'
                  }`}
                >
                  {v === 'All' ? 'All Vehicles' : v}
                </button>
              ))}
            </div>

            {/* Covered / Open */}
            <div className="inline-flex p-0.5 bg-[#F1F1EC] rounded-lg border border-[#E5E5DE]">
              {(['All', 'Covered', 'Open'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStructureFilter(s)}
                  className={`cursor-pointer px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    structureFilter === s
                      ? 'bg-[#17191C] text-[#F8F8F5]'
                      : 'text-[#4F555D] hover:text-[#17191C]'
                  }`}
                >
                  {s === 'All' ? 'Any Cover' : s}
                </button>
              ))}
            </div>

            {/* Feature Filter Buttons */}
            <button
              type="button"
              onClick={() => setCctvOnly((p) => !p)}
              className={`cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                cctvOnly
                  ? 'bg-[#C7F36B] text-[#17191C] border-[#17191C]'
                  : 'bg-white text-[#4F555D] border-[#E2E2DA] hover:border-[#17191C]'
              }`}
            >
              CCTV
            </button>
            <button
              type="button"
              onClick={() => setEvOnly((p) => !p)}
              className={`cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                evOnly
                  ? 'bg-[#C7F36B] text-[#17191C] border-[#17191C]'
                  : 'bg-white text-[#4F555D] border-[#E2E2DA] hover:border-[#17191C]'
              }`}
            >
              EV Charging
            </button>
            <button
              type="button"
              onClick={() => setInstantOnly((p) => !p)}
              className={`cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                instantOnly
                  ? 'bg-[#C7F36B] text-[#17191C] border-[#17191C]'
                  : 'bg-white text-[#4F555D] border-[#E2E2DA] hover:border-[#17191C]'
              }`}
            >
              Instant Booking
            </button>
          </div>

          {/* Max Hourly Price + Reset */}
          <div className="flex items-center gap-4 mt-3 lg:mt-0">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="filter-max-price"
                className="text-xs font-medium text-[#5A6068] whitespace-nowrap"
              >
                Max rate:
              </label>
              <input
                id="filter-max-price"
                type="range"
                min={20}
                max={80}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="pm-range w-24 sm:w-28"
              />
              <span className="font-mono text-xs font-semibold text-[#17191C] tabular-nums w-12">
                {formatInr(maxPrice)}/hr
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer text-xs font-semibold text-[#17191C] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Left Listings | Right Interactive Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Results Header + Cards */}
        <div
          className={`lg:col-span-7 ${
            mobileMode === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#17191C] tracking-tight">
                {locationQuery.trim()
                  ? `Parking near ${locationQuery.replace(', Chennai', '')}`
                  : 'Available demo spaces in Chennai'}
              </h1>
              <p className="text-xs text-[#5A6068] mt-0.5 tabular-nums">
                {filteredListings.length} demonstration{' '}
                {filteredListings.length === 1 ? 'listing' : 'listings'} ·{' '}
                {hours} hr session ({formatTime12h(startTime)} –{' '}
                {formatTime12h(endTime)}) · Demo inventory only
              </p>
            </div>

            {/* Area Quick Filter Links */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {['Porur', 'Poonamallee', 'Guindy', 'Anna Nagar', 'T. Nagar'].map(
                (area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      const next =
                        locationQuery.toLowerCase() === area.toLowerCase()
                          ? ''
                          : area;
                      setLocationQuery(next);
                      applyTimeOrLocation(next);
                    }}
                    className={`cursor-pointer px-2 py-1 rounded-md transition-colors ${
                      locationQuery.toLowerCase().includes(area.toLowerCase())
                        ? 'bg-[#17191C] text-[#F8F8F5] font-medium'
                        : 'text-[#5A6068] hover:text-[#17191C] hover:bg-[#EAEAE3]'
                    }`}
                  >
                    {area}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Loading Skeleton State */}
          {isRefreshing ? (
            <div className="space-y-4">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="bg-white border border-[#E5E5DE] rounded-xl p-4 flex flex-col sm:flex-row gap-4 animate-pulse"
                >
                  <div className="w-full sm:w-52 h-36 bg-[#EAEAE3] rounded-lg shrink-0" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-5 bg-[#EAEAE3] rounded w-3/4" />
                    <div className="h-3.5 bg-[#EAEAE3] rounded w-1/2" />
                    <div className="h-3.5 bg-[#EAEAE3] rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            /* Empty State */
            <div className="bg-white border border-[#E5E5DE] rounded-xl p-10 text-center">
              <MapPin className="h-8 w-8 text-[#5A6068] mx-auto mb-3" strokeWidth={1.5} />
              <h2 className="font-display text-lg font-semibold text-[#17191C]">
                No demo parking spaces match those filters
              </h2>
              <p className="mt-2 text-sm text-[#5A6068] max-w-md mx-auto">
                Try broadening your location search across Chennai hubs (Porur, Poonamallee, Guindy, Anna Nagar, T. Nagar, Velachery) or raising the hourly rate cap.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer mt-5 px-4 py-2.5 bg-[#17191C] text-[#F8F8F5] text-sm font-semibold rounded-lg hover:bg-[#2B2F36] transition-colors"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            /* Listing Cards Stack */
            <div className="space-y-4">
              {filteredListings.map((listing) => {
                const isSaved = savedIds.includes(listing.id);
                const estSessionCost = listing.hourlyPrice * hours;

                return (
                  <article
                    key={listing.id}
                    onMouseEnter={() => setHoveredId(listing.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => onSelectListing(listing)}
                    className={`group cursor-pointer bg-white border rounded-xl overflow-hidden transition-all duration-150 flex flex-col sm:flex-row ${
                      selectedMapId === listing.id || hoveredId === listing.id
                        ? 'border-[#17191C]'
                        : 'border-[#E5E5DE] hover:border-[#17191C]/40'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative sm:w-56 md:w-60 aspect-[4/3] sm:aspect-auto bg-[#ECECE5] shrink-0 overflow-hidden">
                      <SafeImage
                        src={listing.images[0]}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(listing.id);
                        }}
                        aria-label={
                          isSaved ? 'Remove from saved spaces' : 'Save parking space'
                        }
                        className={`cursor-pointer absolute top-3 right-3 p-2 rounded-lg transition-colors ${
                          isSaved
                            ? 'bg-[#C7F36B] text-[#17191C]'
                            : 'bg-[#17191C]/75 text-white hover:bg-[#17191C]'
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${isSaved ? 'fill-[#17191C]' : ''}`}
                        />
                      </button>
                      <div className="absolute bottom-2.5 left-2.5 bg-[#17191C]/85 text-[#F8F8F5] px-2 py-0.5 rounded text-[11px] font-medium">
                        {listing.isUserListed ? 'Your Demo Listing' : `Demo · ${listing.area}`}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs text-[#5A6068] truncate">
                              {listing.propertyType} · {listing.distanceKm} km from{' '}
                              {listing.area} hub
                            </p>
                            <h2 className="mt-0.5 font-display text-[17px] font-semibold text-[#17191C] leading-snug group-hover:underline underline-offset-2">
                              {listing.title}
                            </h2>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-lg font-bold text-[#17191C] tabular-nums">
                              {formatInr(listing.hourlyPrice)}
                              <span className="text-xs font-normal text-[#5A6068]">
                                /hr
                              </span>
                            </div>
                            <div className="font-mono text-[11px] text-[#5A6068] tabular-nums">
                              {formatInr(estSessionCost)} est. ({hours}h)
                            </div>
                          </div>
                        </div>

                        {/* Unboxed clean metadata */}
                        <p className="mt-2.5 text-xs text-[#4F555D]">
                          {listing.structure} ·{' '}
                          {listing.hasCctv ? 'CCTV · ' : ''}
                          {listing.hasEvCharging ? 'EV Charger · ' : ''}
                          {listing.instantBooking
                            ? 'Instant Booking · '
                            : 'Host Approval · '}
                          {listing.vehicles.join(', ')}
                        </p>

                        <p className="mt-1.5 text-xs text-[#5A6068] truncate">
                          {listing.landmark}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#F0F0EA] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 text-xs text-[#3D434A] min-w-0">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#17191C] tabular-nums shrink-0">
                            <Star className="h-3.5 w-3.5 fill-[#17191C]" />
                            {listing.rating.toFixed(1)}
                            <span className="font-normal text-[#5A6068]">
                              ({listing.reviewCount})
                            </span>
                          </span>
                          <span className="text-[#D4D4CC]">|</span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <Clock className="h-3.5 w-3.5 text-[#5A6068] shrink-0" />
                            <span className="truncate">
                              {listing.availabilityLabel}
                            </span>
                          </span>
                        </div>

                        <span className="text-xs font-semibold text-[#17191C] inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Panel: Sticky Interactive Map */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-[84px] ${
            mobileMode === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <ChennaiMap
            listings={filteredListings}
            hoveredId={hoveredId}
            selectedId={selectedMapId}
            onSelectMarker={(listing) => setSelectedMapId(listing.id)}
            onOpenListing={(listing) => onSelectListing(listing)}
          />
        </div>
      </div>
    </div>
  );
}
