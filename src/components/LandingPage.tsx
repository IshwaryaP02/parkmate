import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Car,
  Clock,
  MapPin,
  Search,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CHENNAI_AREAS, DEMO_IMAGES } from '../data/mockData';
import {
  ParkingListing,
  SearchCriteria,
  VehicleType,
} from '../types/parking';
import { formatInr, TIME_SLOTS, formatTime12h } from '../utils/pricing';
import { EarningsCalculator } from './EarningsCalculator';
import { SafeImage } from './SafeImage';

interface LandingPageProps {
  listings: ParkingListing[];
  searchCriteria: SearchCriteria;
  onSearchSubmit: (criteria: SearchCriteria) => void;
  onSelectListing: (listing: ParkingListing) => void;
  onStartListing: (suggestedRate?: number) => void;
  onOpenPartnerModal: () => void;
  onOpenDashboard: () => void;
}

const DRIVER_STEPS = [
  {
    num: '01',
    title: 'Search nearby parking',
    body: 'Enter a Chennai neighborhood, IT corridor, or metro station along with your arrival window and vehicle size.',
  },
  {
    num: '02',
    title: 'Compare available spaces',
    body: 'Review covered stilt bays, EV-ready basements, transparent hourly rates, dimensions, and CCTV security details.',
  },
  {
    num: '03',
    title: 'Book your preferred slot',
    body: 'Lock in your bay ahead of arrival with transparent INR pricing and clear cancellation terms.',
  },
  {
    num: '04',
    title: 'Get access instructions and park',
    body: 'Receive gate instructions, bay number, and entry pass details immediately after booking confirmation.',
  },
];

const OWNER_STEPS = [
  {
    num: '01',
    title: 'Register your parking space',
    body: 'Share your address, bay photos, vehicle compatibility, and gate access method in under five minutes.',
  },
  {
    num: '02',
    title: 'Set availability and pricing',
    body: 'Choose weekday office hours, weekend slots, or custom blocked dates with full control over hourly and daily rates.',
  },
  {
    num: '03',
    title: 'Receive booking requests',
    body: 'Accept instant bookings or approve verified driver requests with vehicle details shared upfront.',
  },
  {
    num: '04',
    title: 'Earn from unused parking hours',
    body: 'Turn daytime vacancies while you commute into recurring monthly income managed from your owner dashboard.',
  },
];

const COMMERCIAL_TYPES = [
  {
    title: 'Apartment Associations',
    detail: 'Monetize daytime resident bays with visitor pass integration and association revenue sharing.',
  },
  {
    title: 'Office Buildings & IT Parks',
    detail: 'Fill hybrid-workday vacancies and weekend basement capacity across Guindy, Porur, and OMR.',
  },
  {
    title: 'Commercial Property Owners',
    detail: 'Convert idle weekday or evening lots into predictable hourly yield without hardware lock-in.',
  },
  {
    title: 'Hotels & Shopping Complexes',
    detail: 'Open underutilized mid-week and morning bays to local commuters with automated time windows.',
  },
];

const TRUST_FEATURES = [
  {
    title: 'Verified parking owners',
    description:
      'Designed with multi-step host identity and property address checks before public activation.',
  },
  {
    title: 'Secure booking confirmation',
    description:
      'Time-stamped booking passes with bay allocation and vehicle plate registration built into checkout.',
  },
  {
    title: 'Transparent pricing',
    description:
      'Upfront INR hourly rates, daily caps, and itemized platform fees shown prior to confirmation.',
  },
  {
    title: 'Vehicle compatibility',
    description:
      'Exact bay dimensions, ceiling clearance, and Car, SUV, or Two-Wheeler filtering on every listing.',
  },
  {
    title: 'Clear access instructions',
    description:
      'Step-by-step gate directions, security cabin protocols, and bay numbers revealed after booking.',
  },
  {
    title: 'Reviews and ratings',
    description:
      'Two-way community feedback architecture to surface reliable hosts and respectful drivers.',
  },
  {
    title: 'Dedicated support assistance',
    description:
      'Planned rapid resolution workflows for entry coordination, overstay handling, and schedule changes.',
  },
];

export function LandingPage({
  listings,
  searchCriteria,
  onSearchSubmit,
  onSelectListing,
  onStartListing,
  onOpenPartnerModal,
  onOpenDashboard,
}: LandingPageProps) {
  const [location, setLocation] = useState(
    searchCriteria.location || 'Poonamallee, Chennai'
  );
  const [date, setDate] = useState(searchCriteria.date);
  const [startTime, setStartTime] = useState(searchCriteria.startTime);
  const [endTime, setEndTime] = useState(searchCriteria.endTime);
  const [vehicle, setVehicle] = useState<VehicleType | 'All'>(
    searchCriteria.vehicle === 'All' ? 'Car' : searchCriteria.vehicle
  );
  const [journeyTab, setJourneyTab] = useState<'drivers' | 'owners'>('drivers');

  const featuredListings = listings.filter((l) => l.active !== false).slice(0, 6);

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit({
      location: location.trim(),
      date,
      startTime,
      endTime,
      vehicle,
    });
  };

  return (
    <div className="pb-16">
      {/* HERO SECTION */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Hero Narrative */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-[13px] font-medium text-[#5A6068] mb-4">
                Chennai Peer-to-Peer Parking Marketplace · Interactive Prototype
              </p>
              <h1
                className="font-display font-bold tracking-[-0.03em] text-[#17191C] leading-[1.06] text-balance"
                style={{ fontSize: 'clamp(2.35rem, 4.1vw, 3.65rem)' }}
              >
                Your parking spot. Someone else&apos;s perfect spot.
              </h1>
              <p className="mt-5 text-[16px] sm:text-[17px] text-[#4F555D] leading-[1.6] max-w-[46ch]">
                Discover available parking around you or turn your unused parking space into a source of income.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    onSearchSubmit({
                      location: '',
                      date,
                      startTime,
                      endTime,
                      vehicle: 'All',
                    })
                  }
                  className="cursor-pointer px-6 py-3.5 bg-[#17191C] text-[#F8F8F5] text-[15px] font-semibold rounded-lg hover:bg-[#2B2F36] transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Find a Parking Spot</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartListing()}
                  className="cursor-pointer px-6 py-3.5 bg-[#C7F36B] text-[#17191C] text-[15px] font-semibold rounded-lg hover:bg-[#B8E857] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  List Your Parking Space
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E5E5DE] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#5A6068]">
              <span>Park smarter. Earn from the space you already own.</span>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="cursor-pointer font-medium text-[#17191C] underline underline-offset-4 hover:text-[#4F555D] whitespace-nowrap shrink-0"
              >
                Open Demo Dashboard
              </button>
            </div>
          </div>

          {/* Right Split Visual Composition */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Frame 1: Owner leaving for work */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-xl overflow-hidden bg-[#ECECE5] border border-[#E2E2DA] min-h-[280px] sm:min-h-[380px] flex flex-col justify-end"
            >
              <SafeImage
                src={DEMO_IMAGES.ownerCommute}
                alt="Car owner leaving their covered apartment parking bay in Chennai for work"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17191C]/85 via-[#17191C]/20 to-transparent" />
              <div className="relative p-5 text-[#F8F8F5]">
                <p className="text-xs font-medium text-[#C7F36B] mb-1">
                  01 · Owner heads to work
                </p>
                <p className="font-display text-base font-semibold leading-snug">
                  Available today · 10 AM – 6 PM
                </p>
                <p className="mt-1 text-xs text-[#D6D9DE]">
                  Earn up to ₹3,000/month · Illustrative estimate
                </p>
              </div>
            </motion.div>

            {/* Frame 2: Driver discovering & parking */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-xl overflow-hidden bg-[#ECECE5] border border-[#E2E2DA] min-h-[280px] sm:min-h-[380px] flex flex-col justify-end"
            >
              <SafeImage
                src={DEMO_IMAGES.driverArrival}
                alt="Driver pulling into a reserved shaded residential parking bay in Chennai"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17191C]/85 via-[#17191C]/20 to-transparent" />
              <div className="relative p-5 text-[#F8F8F5]">
                <p className="text-xs font-medium text-[#C7F36B] mb-1">
                  02 · Driver books nearby
                </p>
                <p className="font-display text-base font-semibold leading-snug">
                  Bay 4 reserved · ₹30/hour
                </p>
                <p className="mt-1 text-xs text-[#D6D9DE]">
                  Covered · CCTV · Instant gate instructions
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* QUICK PARKING SEARCH BAR (Full-width row directly beneath hero split) */}
        <form
          onSubmit={handleQuickSearch}
          className="mt-8 bg-white border border-[#E2E2DA] rounded-xl p-4 sm:p-5 shadow-[0_8px_30px_rgba(23,25,28,0.04)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
            {/* Location */}
            <div className="lg:col-span-4">
              <label
                htmlFor="quick-location"
                className="block text-xs font-medium text-[#5A6068] mb-1.5"
              >
                Where do you need parking?
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-[#5A6068] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="quick-location"
                  type="text"
                  list="chennai-areas-list"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Poonamallee, Chennai"
                  className="w-full h-11 pl-10 pr-3.5 text-sm text-[#17191C] bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none transition-colors"
                />
                <datalist id="chennai-areas-list">
                  {CHENNAI_AREAS.map((area) => (
                    <option key={area} value={`${area}, Chennai`} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Date */}
            <div className="lg:col-span-2">
              <label
                htmlFor="quick-date"
                className="block text-xs font-medium text-[#5A6068] mb-1.5"
              >
                Arrival date
              </label>
              <div className="relative">
                <Calendar className="h-4 w-4 text-[#5A6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="quick-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 pl-9 pr-2.5 text-sm text-[#17191C] bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Start Time */}
            <div className="lg:col-span-1.5 sm:col-span-1 lg:col-span-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="quick-start"
                    className="block text-xs font-medium text-[#5A6068] mb-1.5"
                  >
                    Start
                  </label>
                  <select
                    id="quick-start"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full h-11 px-2 text-sm text-[#17191C] bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {formatTime12h(t)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="quick-end"
                    className="block text-xs font-medium text-[#5A6068] mb-1.5"
                  >
                    End
                  </label>
                  <select
                    id="quick-end"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full h-11 px-2 text-sm text-[#17191C] bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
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

            {/* Vehicle Type */}
            <div className="lg:col-span-2">
              <label
                htmlFor="quick-vehicle"
                className="block text-xs font-medium text-[#5A6068] mb-1.5"
              >
                Vehicle type
              </label>
              <div className="relative">
                <Car className="h-4 w-4 text-[#5A6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="quick-vehicle"
                  value={vehicle}
                  onChange={(e) =>
                    setVehicle(e.target.value as VehicleType | 'All')
                  }
                  className="w-full h-11 pl-9 pr-3 text-sm text-[#17191C] bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                >
                  <option value="All">Any vehicle</option>
                  <option value="Car">Car / Sedan / Hatch</option>
                  <option value="SUV">SUV / Crossover</option>
                  <option value="Bike">Two-Wheeler / Bike</option>
                </select>
              </div>
            </div>

            {/* Search Button */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="cursor-pointer w-full h-11 px-5 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-sm font-semibold rounded-lg transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Search className="h-4 w-4" />
                <span>Search Parking</span>
              </button>
            </div>
          </div>

          {/* Quick area shortcuts */}
          <div className="mt-3.5 pt-3 border-t border-[#EFEFE9] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5A6068]">
            <span className="font-medium text-[#17191C]">Popular Chennai hubs:</span>
            {CHENNAI_AREAS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => {
                  setLocation(`${area}, Chennai`);
                  onSearchSubmit({
                    location: area,
                    date,
                    startTime,
                    endTime,
                    vehicle: 'All',
                  });
                }}
                className="cursor-pointer hover:text-[#17191C] underline-offset-4 hover:underline transition-colors"
              >
                {area}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* FEATURED PARKING SPACES (CHENNAI DEMO LISTINGS) */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-t border-[#E5E5DE]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-[13px] font-medium text-[#5A6068] mb-2">
              Demonstration Listings · Chennai
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#17191C] text-balance">
              Featured parking spaces near key corridors.
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onSearchSubmit({
                location: '',
                date,
                startTime,
                endTime,
                vehicle: 'All',
              })
            }
            className="cursor-pointer self-start sm:self-auto text-sm font-semibold text-[#17191C] inline-flex items-center gap-1.5 hover:gap-2.5 transition-all whitespace-nowrap shrink-0"
          >
            <span>Explore all {listings.length} demo spaces</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((listing) => (
            <article
              key={listing.id}
              onClick={() => onSelectListing(listing)}
              className="group cursor-pointer bg-white border border-[#E5E5DE] rounded-xl overflow-hidden hover:border-[#17191C]/35 hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#ECECE5] overflow-hidden">
                <SafeImage
                  src={listing.images[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute bottom-3 left-3 bg-[#17191C]/88 text-[#F8F8F5] px-2.5 py-1 rounded-md text-xs font-medium backdrop-blur-xs">
                  Demo listing · {listing.area}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-[17px] font-semibold text-[#17191C] leading-snug group-hover:underline underline-offset-2">
                      {listing.title}
                    </h3>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-base font-semibold text-[#17191C] tabular-nums">
                        {formatInr(listing.hourlyPrice)}
                      </span>
                      <span className="text-xs text-[#5A6068]">/hr</span>
                    </div>
                  </div>

                  {/* Unboxed clean metadata with typographic separators */}
                  <p className="mt-2 text-xs text-[#5A6068]">
                    {listing.structure} · {listing.hasCctv ? 'CCTV · ' : ''}
                    {listing.hasEvCharging ? 'EV Ready · ' : ''}
                    {listing.vehicles.join(', ')}
                  </p>

                  <div className="mt-3 pt-3 border-t border-[#F0F0EA] flex items-center justify-between text-xs text-[#5A6068]">
                    <span className="truncate pr-2">
                      {listing.distanceKm} km from {listing.area} hub ·{' '}
                      {listing.propertyType}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#17191C] shrink-0 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#17191C] text-[#17191C]" />
                      {listing.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0F0EA] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#3D434A] truncate inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#5A6068] shrink-0" />
                    {listing.availabilityLabel}
                  </span>
                  <span className="text-xs font-semibold text-[#17191C] whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS — TWO SEPARATE JOURNEYS */}
      <section
        id="how-it-works"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-t border-[#E5E5DE]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[13px] font-medium text-[#5A6068] mb-2">
              How PARKMATE Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#17191C] text-balance">
              Built for both sides of the urban commute.
            </h2>
          </div>

          {/* Interactive Journey Switcher */}
          <div
            role="tablist"
            aria-label="Choose user journey"
            className="inline-flex p-1 bg-[#EAEAE3] rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={journeyTab === 'drivers'}
              onClick={() => setJourneyTab('drivers')}
              className={`cursor-pointer px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                journeyTab === 'drivers'
                  ? 'bg-[#17191C] text-[#F8F8F5]'
                  : 'text-[#4F555D] hover:text-[#17191C]'
              }`}
            >
              For Drivers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={journeyTab === 'owners'}
              onClick={() => setJourneyTab('owners')}
              className={`cursor-pointer px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                journeyTab === 'owners'
                  ? 'bg-[#17191C] text-[#F8F8F5]'
                  : 'text-[#4F555D] hover:text-[#17191C]'
              }`}
            >
              For Parking Owners
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(journeyTab === 'drivers' ? DRIVER_STEPS : OWNER_STEPS).map(
            (step) => (
              <div
                key={step.num}
                className="bg-white border border-[#E5E5DE] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-[#5A6068]">
                    {step.num}.
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#17191C] leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#4F555D] leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            )
          )}
        </div>

        <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
          <p className="text-sm text-[#5A6068]">
            {journeyTab === 'drivers'
              ? 'Skip circling crowded streets in Porur, T. Nagar, and Guindy.'
              : 'Keep complete control over which hours and days your bay is bookable.'}
          </p>
          <button
            type="button"
            onClick={() =>
              journeyTab === 'drivers'
                ? onSearchSubmit({
                    location: '',
                    date,
                    startTime,
                    endTime,
                    vehicle: 'All',
                  })
                : onStartListing()
            }
            className="cursor-pointer px-5 py-2.5 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>
              {journeyTab === 'drivers'
                ? 'Browse Chennai Parking'
                : 'List Your Parking Space'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* EARN WITH YOUR PARKING SPACE + LIVE CALCULATOR */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-t border-[#E5E5DE]">
        <EarningsCalculator onStartListing={(rate) => onStartListing(rate)} />
      </section>

      {/* COMMERCIAL PARKING (FOR BUSINESSES) */}
      <section
        id="for-businesses"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-t border-[#E5E5DE]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-[13px] font-medium text-[#5A6068] mb-2">
                PARKMATE for Commercial &amp; Residential Properties
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#17191C] text-balance">
                Unlock the value of unused parking capacity.
              </h2>
              <p className="mt-4 text-[15px] text-[#4F555D] leading-relaxed">
                Apartments sit 60% empty between 9 AM and 6 PM. Office complexes sit idle after 7 PM and on weekends. PARKMATE lets facility managers monetize off-peak capacity with scheduled entry windows and digital audit trails.
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={onOpenPartnerModal}
                  className="cursor-pointer px-6 py-3 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Building2 className="h-4 w-4" />
                  <span>Partner With Us</span>
                </button>
              </div>
            </div>

            <div className="mt-8 rounded-xl overflow-hidden border border-[#E5E5DE] aspect-[16/10] bg-[#ECECE5]">
              <SafeImage
                src={DEMO_IMAGES.guindyOffice}
                alt="Commercial office basement parking in Guindy Chennai"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {COMMERCIAL_TYPES.map((item, idx) => (
              <div
                key={item.title}
                className="bg-white border border-[#E5E5DE] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-medium text-[#5A6068]">
                    0{idx + 1} · Commercial Segment
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#17191C]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#4F555D] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#F0F0EA]">
                  <button
                    type="button"
                    onClick={onOpenPartnerModal}
                    className="cursor-pointer text-xs font-semibold text-[#17191C] inline-flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    <span>Request property assessment</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST AND SAFETY */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-t border-[#E5E5DE]">
        <div className="max-w-2xl mb-10">
          <p className="text-[13px] font-medium text-[#5A6068] mb-2">
            Trust &amp; Safety Architecture · Planned Platform Features
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#17191C] text-balance">
            Designed around predictability for every arrival.
          </h2>
          <p className="mt-3 text-[15px] text-[#4F555D] leading-relaxed">
            This interactive frontend demonstrates PARKMATE&apos;s core trust architecture to be implemented across host onboarding, booking confirmation, and access management.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
          {TRUST_FEATURES.map((feat, idx) => (
            <div
              key={feat.title}
              className="pt-5 border-t border-[#DCDCD4]"
            >
              <p className="font-mono text-xs text-[#5A6068] mb-2">
                0{idx + 1}
              </p>
              <h3 className="font-display text-base font-semibold text-[#17191C]">
                {feat.title}
              </h3>
              <p className="mt-2 text-sm text-[#4F555D] leading-relaxed">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-6 pb-4">
        <div className="bg-[#17191C] text-[#F8F8F5] rounded-xl px-6 sm:px-12 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#C7F36B] mb-2.5">
              PARKMATE · Your parking space has potential
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance text-white">
              Stop searching for parking. Start finding it.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onSearchSubmit({
                  location: '',
                  date,
                  startTime,
                  endTime,
                  vehicle: 'All',
                })
              }
              className="cursor-pointer px-6 py-3.5 bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] text-[15px] font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Find Parking
            </button>
            <button
              type="button"
              onClick={() => onStartListing()}
              className="cursor-pointer px-6 py-3.5 bg-transparent border border-[#3E434C] hover:border-[#F8F8F5] text-[#F8F8F5] text-[15px] font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Earn with Parking
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
