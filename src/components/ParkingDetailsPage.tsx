import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calendar,
  Car,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import {
  BookingDraft,
  ParkingListing,
  SavedVehicle,
  SearchCriteria,
  VehicleType,
} from '../types/parking';
import {
  calculateBookingPrice,
  calculateDurationHours,
  formatInr,
  formatTime12h,
  TIME_SLOTS,
} from '../utils/pricing';
import { ChennaiMap } from './ChennaiMap';
import { SafeImage } from './SafeImage';

interface ParkingDetailsPageProps {
  listing: ParkingListing;
  searchCriteria: SearchCriteria;
  savedVehicles: SavedVehicle[];
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: (listingId: string) => void;
  onProceedToBooking: (draft: BookingDraft) => void;
}

export function ParkingDetailsPage({
  listing,
  searchCriteria,
  savedVehicles,
  isSaved,
  onBack,
  onToggleSave,
  onProceedToBooking,
}: ParkingDetailsPageProps) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [date, setDate] = useState(searchCriteria.date);
  const [startTime, setStartTime] = useState(searchCriteria.startTime);
  const [endTime, setEndTime] = useState(searchCriteria.endTime);

  const defaultVehicle =
    savedVehicles.find((v) => listing.vehicles.includes(v.type)) || null;

  const [vehicleType, setVehicleType] = useState<VehicleType>(
    defaultVehicle ? defaultVehicle.type : listing.vehicles[0]
  );
  const [vehiclePlate, setVehiclePlate] = useState(
    defaultVehicle ? defaultVehicle.plate : 'TN 09 CK 4821'
  );
  const [errorMsg, setErrorMsg] = useState('');

  const hours = calculateDurationHours(startTime, endTime);
  const pricing = calculateBookingPrice(
    listing.hourlyPrice,
    listing.dailyPrice,
    hours
  );

  const handleBookClick = () => {
    if (!date) {
      setErrorMsg('Please select an arrival date.');
      return;
    }
    if (hours < listing.minHours) {
      setErrorMsg(
        `This space requires a minimum booking of ${listing.minHours} hours.`
      );
      return;
    }
    if (!vehiclePlate.trim()) {
      setErrorMsg('Please enter your vehicle registration number.');
      return;
    }
    setErrorMsg('');
    onProceedToBooking({
      listing,
      date,
      startTime,
      endTime,
      vehicleType,
      vehiclePlate: vehiclePlate.trim().toUpperCase(),
    });
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-6 pb-20">
      {/* Top Breadcrumb Bar */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-2 text-sm font-medium text-[#4F555D] hover:text-[#17191C] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Chennai parking</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(listing.id)}
          className={`cursor-pointer px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
            isSaved
              ? 'bg-[#C7F36B] text-[#17191C] border-[#17191C]'
              : 'bg-white text-[#17191C] border-[#E2E2DA] hover:border-[#17191C]'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#17191C]' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save Space'}</span>
        </button>
      </div>

      {/* Header Info */}
      <div className="mb-6">
        <p className="text-xs font-medium text-[#5A6068] mb-1.5">
          Demonstration Listing · {listing.area}, Chennai · {listing.propertyType}
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#17191C] text-balance">
          {listing.title}
        </h1>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#4F555D]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#17191C] tabular-nums">
            <Star className="h-4 w-4 fill-[#17191C]" />
            {listing.rating.toFixed(1)} ({listing.reviewCount} demo reviews)
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-[#5A6068]" />
            {listing.address}
          </span>
        </div>
      </div>

      {/* Main 2-Column Details + Sticky Booking Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Content Column */}
        <div className="lg:col-span-8 space-y-10">
          {/* Photo Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#ECECE5] border border-[#E2E2DA]">
              <SafeImage
                src={listing.images[activePhotoIdx] || listing.images[0]}
                alt={`${listing.title} — photo ${activePhotoIdx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
            {listing.images.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {listing.images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(i)}
                    className={`cursor-pointer aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                      activePhotoIdx === i
                        ? 'border-[#17191C]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${listing.title} thumbnail ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Specifications Grid */}
          <section className="pt-8 border-t border-[#E5E5DE]">
            <h2 className="font-display text-xl font-bold text-[#17191C] mb-5">
              Space Specifications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-[#5A6068]">Hourly &amp; Daily Rate</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#17191C] tabular-nums">
                  {formatInr(listing.hourlyPrice)}/hr · {formatInr(listing.dailyPrice)}/day
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Bay Dimensions</p>
                <p className="mt-1 text-base font-semibold text-[#17191C] tabular-nums">
                  {listing.dimensions}
                </p>
                <p className="text-xs text-[#5A6068]">{listing.clearance}</p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Parking Cover</p>
                <p className="mt-1 text-base font-semibold text-[#17191C]">
                  {listing.structure} Bay
                </p>
                <p className="text-xs text-[#5A6068]">{listing.propertyType}</p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Accepted Vehicles</p>
                <p className="mt-1 text-base font-semibold text-[#17191C]">
                  {listing.vehicles.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Available Schedule</p>
                <p className="mt-1 text-sm font-semibold text-[#17191C] tabular-nums">
                  {formatTime12h(listing.availableStart)} –{' '}
                  {formatTime12h(listing.availableEnd)}
                </p>
                <p className="text-xs text-[#5A6068]">
                  {listing.availableDays.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6068]">Booking Mode</p>
                <p className="mt-1 text-base font-semibold text-[#17191C]">
                  {listing.instantBooking ? 'Instant Booking' : 'Host Approval'}
                </p>
                <p className="text-xs text-[#5A6068]">
                  Min {listing.minHours} hr session
                </p>
              </div>
            </div>
          </section>

          {/* Security & Access Features */}
          <section className="pt-8 border-t border-[#E5E5DE]">
            <h2 className="font-display text-xl font-bold text-[#17191C] mb-5">
              Security &amp; Gate Access
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-[#E5E5DE] rounded-xl p-4 flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-[#17191C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#17191C]">
                    {listing.gateAccess}
                  </p>
                  <p className="text-xs text-[#5A6068] mt-1">
                    {listing.hasCctv
                      ? 'CCTV surveillance covers entry & bay.'
                      : 'Gated perimeter entry.'}{' '}
                    {listing.hasSecurityGuard
                      ? 'Dedicated security personnel on duty.'
                      : 'Host-coordinated access.'}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E5E5DE] rounded-xl p-4 flex items-start gap-3">
                {listing.hasEvCharging ? (
                  <Zap className="h-5 w-5 text-[#17191C] shrink-0 mt-0.5" />
                ) : (
                  <Car className="h-5 w-5 text-[#17191C] shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#17191C]">
                    {listing.hasEvCharging
                      ? 'EV Charging Available'
                      : 'Standard Dedicated Bay'}
                  </p>
                  <p className="text-xs text-[#5A6068] mt-1">
                    {listing.hasEvCharging
                      ? '7.4kW Type-2 AC charging socket adjacent to bay (usage billed separately at facility tariff).'
                      : 'Clean dedicated slot with generous turning radius.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-[#F1F1EC] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#17191C] mb-1">
                Access instructions preview
              </p>
              <p className="text-sm text-[#4F555D] leading-relaxed">
                {listing.accessInstructions}
              </p>
            </div>
          </section>

          {/* Location & Map Preview */}
          <section className="pt-8 border-t border-[#E5E5DE]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#17191C]">
                  Location &amp; Landmark
                </h2>
                <p className="text-sm text-[#5A6068] mt-1">
                  {listing.landmark} · {listing.distanceKm} km from {listing.area} hub
                </p>
              </div>
            </div>
            <ChennaiMap
              listings={[listing]}
              selectedId={listing.id}
              compact
            />
          </section>

          {/* Host Profile */}
          <section className="pt-8 border-t border-[#E5E5DE]">
            <h2 className="font-display text-xl font-bold text-[#17191C] mb-5">
              Hosted by {listing.host.name}
            </h2>
            <div className="bg-white border border-[#E5E5DE] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-[#17191C] text-[#C7F36B] font-display font-bold text-base flex items-center justify-center shrink-0">
                  {listing.host.initials}
                </div>
                <div>
                  <p className="font-display font-semibold text-[#17191C]">
                    {listing.host.name}
                  </p>
                  <p className="text-xs text-[#5A6068]">
                    {listing.host.role} · {listing.host.since} ·{' '}
                    {listing.host.listingsCount}{' '}
                    {listing.host.listingsCount === 1 ? 'listing' : 'listings'}
                  </p>
                </div>
              </div>
              <div className="text-xs text-[#4F555D] sm:text-right">
                <p className="font-medium text-[#17191C]">
                  {listing.host.responseTime}
                </p>
                <p className="text-[#5A6068] mt-0.5">
                  Demo host profile · Verification flow planned
                </p>
              </div>
            </div>
          </section>

          {/* Reviews */}
          <section className="pt-8 border-t border-[#E5E5DE]">
            <div className="flex items-baseline justify-between mb-5">
              <h2 className="font-display text-xl font-bold text-[#17191C]">
                Driver Reviews
              </h2>
              <span className="text-xs text-[#5A6068]">
                Illustrative sample feedback
              </span>
            </div>

            {listing.reviews.length === 0 ? (
              <p className="text-sm text-[#5A6068]">
                No reviews yet for this newly published demo space.
              </p>
            ) : (
              <div className="space-y-4">
                {listing.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white border border-[#E5E5DE] rounded-xl p-5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div>
                        <span className="text-sm font-semibold text-[#17191C]">
                          {rev.author}
                        </span>
                        <span className="text-xs text-[#5A6068] ml-2">
                          {rev.vehicle} · {rev.date}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#17191C] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#17191C]" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-sm text-[#4F555D] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Cancellation Policy */}
          <section className="pt-8 border-t border-[#E5E5DE]">
            <h2 className="font-display text-xl font-bold text-[#17191C] mb-2">
              Cancellation Policy
            </h2>
            <p className="text-sm text-[#4F555D] leading-relaxed">
              {listing.cancellationPolicy}
            </p>
          </section>
        </div>

        {/* Right Sticky Booking Widget */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[84px]">
          <div className="bg-white border border-[#DEDED6] rounded-xl p-6 shadow-[0_12px_36px_rgba(23,25,28,0.06)]">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#EFEFE9]">
              <div>
                <span className="font-mono text-2xl font-bold text-[#17191C] tabular-nums">
                  {formatInr(listing.hourlyPrice)}
                </span>
                <span className="text-sm text-[#5A6068]"> / hour</span>
              </div>
              <span className="font-mono text-xs text-[#5A6068] tabular-nums">
                {formatInr(listing.dailyPrice)}/day cap
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {/* Date */}
              <div>
                <label
                  htmlFor="book-date"
                  className="block text-xs font-medium text-[#5A6068] mb-1.5"
                >
                  Arrival date
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-[#5A6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="book-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              {/* Start / End Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="book-start"
                    className="block text-xs font-medium text-[#5A6068] mb-1.5"
                  >
                    Start time
                  </label>
                  <div className="relative">
                    <Clock className="h-3.5 w-3.5 text-[#5A6068] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="book-start"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full h-11 pl-8 pr-2 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {formatTime12h(t)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="book-end"
                    className="block text-xs font-medium text-[#5A6068] mb-1.5"
                  >
                    End time
                  </label>
                  <div className="relative">
                    <Clock className="h-3.5 w-3.5 text-[#5A6068] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="book-end"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full h-11 pl-8 pr-2 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {formatTime12h(t)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Vehicle Type Selection */}
              <div>
                <span className="block text-xs font-medium text-[#5A6068] mb-1.5">
                  Select vehicle
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Car', 'SUV', 'Bike'] as VehicleType[]).map((v) => {
                    const supported = listing.vehicles.includes(v);
                    const selected = vehicleType === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        disabled={!supported}
                        onClick={() => setVehicleType(v)}
                        className={`py-2 text-xs font-semibold rounded-lg border transition-colors ${
                          !supported
                            ? 'bg-[#F3F3EE] text-[#A0A5AC] border-[#EAEAE3] cursor-not-allowed line-through'
                            : selected
                            ? 'cursor-pointer bg-[#17191C] text-[#F8F8F5] border-[#17191C]'
                            : 'cursor-pointer bg-white text-[#17191C] border-[#E2E2DA] hover:border-[#17191C]'
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Saved Vehicle Quick Fill + Plate */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="book-plate"
                    className="text-xs font-medium text-[#5A6068]"
                  >
                    Registration plate
                  </label>
                  {savedVehicles.length > 0 && (
                    <div className="flex gap-2">
                      {savedVehicles
                        .filter((sv) => listing.vehicles.includes(sv.type))
                        .map((sv) => (
                          <button
                            key={sv.id}
                            type="button"
                            onClick={() => {
                              setVehicleType(sv.type);
                              setVehiclePlate(sv.plate);
                            }}
                            className="cursor-pointer text-[11px] font-medium text-[#17191C] underline underline-offset-2"
                          >
                            {sv.label}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
                <input
                  id="book-plate"
                  type="text"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="TN 09 CK 4821"
                  className="w-full h-11 px-3.5 font-mono text-sm uppercase bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>

              {/* Dynamic Price Breakdown */}
              <div className="pt-4 border-t border-[#EFEFE9] space-y-2.5 text-sm">
                <div className="flex justify-between text-[#4F555D]">
                  <span>
                    {formatInr(listing.hourlyPrice)} × {pricing.hours}{' '}
                    {pricing.hours === 1 ? 'hour' : 'hours'}
                    {pricing.dailyCapApplied ? ' (Daily cap)' : ''}
                  </span>
                  <span className="font-mono text-[#17191C] tabular-nums">
                    {formatInr(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4F555D]">
                  <span>PARKMATE booking fee</span>
                  <span className="font-mono text-[#17191C] tabular-nums">
                    {formatInr(pricing.platformFee)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4F555D]">
                  <span>GST on platform fee (18%)</span>
                  <span className="font-mono text-[#17191C] tabular-nums">
                    {formatInr(pricing.gst)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#EFEFE9] flex justify-between items-baseline">
                  <span className="font-semibold text-[#17191C]">Total</span>
                  <span className="font-mono text-xl font-bold text-[#17191C] tabular-nums">
                    {formatInr(pricing.total)}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                onClick={handleBookClick}
                className="cursor-pointer w-full py-3.5 px-5 bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] font-semibold text-[15px] rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>
                  {listing.instantBooking
                    ? 'Reserve Spot Now'
                    : 'Request Booking'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-[11px] text-[#5A6068] text-center flex items-center justify-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#17191C]" />
                Demo booking flow · No real payment charged
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
