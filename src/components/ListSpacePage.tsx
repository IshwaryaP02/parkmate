import { ChangeEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CHENNAI_AREAS, DEMO_IMAGES } from '../data/mockData';
import {
  ParkingListing,
  ParkingStructure,
  PropertyType,
  VehicleType,
} from '../types/parking';
import { formatInr, formatTime12h, TIME_SLOTS } from '../utils/pricing';
import { ChennaiMap } from './ChennaiMap';
import { SafeImage } from './SafeImage';

interface ListSpacePageProps {
  initialHourlyRate?: number;
  hostName: string;
  onPublishListing: (listing: ParkingListing) => void;
  onCancel: () => void;
}

const STEPS = [
  { id: 1, label: 'Location' },
  { id: 2, label: 'Parking Details' },
  { id: 3, label: 'Availability' },
  { id: 4, label: 'Pricing' },
  { id: 5, label: 'Photos' },
  { id: 6, label: 'Access & Rules' },
  { id: 7, label: 'Preview & Publish' },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const AREA_COORDS: Record<string, { x: number; y: number }> = {
  Poonamallee: { x: 16, y: 47 },
  Porur: { x: 34, y: 54 },
  Koyambedu: { x: 38, y: 38 },
  Guindy: { x: 56, y: 69 },
  'Anna Nagar': { x: 47, y: 27 },
  'T. Nagar': { x: 64, y: 50 },
  Velachery: { x: 68, y: 82 },
};

const SAMPLE_PHOTOS = [
  { label: 'Covered Apartment Stilt', src: DEMO_IMAGES.porurCovered },
  { label: 'Villa Carport Driveway', src: DEMO_IMAGES.annaNagarHouse },
  { label: 'Corporate EV Basement', src: DEMO_IMAGES.guindyOffice },
  { label: 'Commercial Canopy Lot', src: DEMO_IMAGES.tNagarCommercial },
];

export function ListSpacePage({
  initialHourlyRate,
  hostName,
  onPublishListing,
  onCancel,
}: ListSpacePageProps) {
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Location
  const [title, setTitle] = useState('Covered Residential Parking Bay near Porur');
  const [area, setArea] = useState('Porur');
  const [address, setAddress] = useState(
    'Bay 14, Prestige Bella Vista, Mount Poonamallee Rd, Porur, Chennai'
  );
  const [landmark, setLandmark] = useState('400m from Porur Flyover');
  const [coords, setCoords] = useState<{ x: number; y: number }>(
    AREA_COORDS.Porur
  );

  // Step 2: Parking details
  const [propertyType, setPropertyType] = useState<PropertyType>('Apartment');
  const [structure, setStructure] = useState<ParkingStructure>('Covered');
  const [vehicles, setVehicles] = useState<VehicleType[]>(['Car', 'Bike']);
  const [lengthM, setLengthM] = useState('4.8');
  const [widthM, setWidthM] = useState('2.5');
  const [clearance, setClearance] = useState('2.3m ceiling height');
  const [hasEvCharging, setHasEvCharging] = useState(false);
  const [hasCctv, setHasCctv] = useState(true);
  const [hasSecurityGuard, setHasSecurityGuard] = useState(true);

  // Step 3: Availability
  const [availableDays, setAvailableDays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('18:30');
  const [recurring, setRecurring] = useState(true);
  const [blockedDateInput, setBlockedDateInput] = useState('');
  const [blockedDates, setBlockedDates] = useState<string[]>(['2026-12-25']);

  // Step 4: Pricing
  const [hourlyPrice, setHourlyPrice] = useState(initialHourlyRate || 30);
  const [dailyPrice, setDailyPrice] = useState((initialHourlyRate || 30) * 7);
  const [minHours, setMinHours] = useState(2);
  const [instantBooking, setInstantBooking] = useState(true);

  // Step 5: Photos
  const [photos, setPhotos] = useState<string[]>([DEMO_IMAGES.porurCovered]);

  // Step 6: Access & permissions
  const [gateAccess, setGateAccess] = useState(
    'Security Guard & Visitor Pass'
  );
  const [accessInstructions, setAccessInstructions] = useState(
    'Enter through Main Gate A, share your booking ID with the security desk, and proceed to Stilt Level 0, Bay 14.'
  );
  const [securityNotes, setSecurityNotes] = useState(
    '24×7 CCTV monitored stilt entry with boom barrier.'
  );
  const [permissionConfirmed, setPermissionConfirmed] = useState(true);

  const toggleVehicle = (v: VehicleType) => {
    setVehicles((prev) =>
      prev.includes(v) ? prev.filter((item) => item !== v) : [...prev, v]
    );
  };

  const toggleDay = (day: string) => {
    setAvailableDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAddBlockedDate = () => {
    if (!blockedDateInput || blockedDates.includes(blockedDateInput)) return;
    setBlockedDates((prev) => [...prev, blockedDateInput].sort());
    setBlockedDateInput('');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const validateAndNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!title.trim() || !address.trim()) {
        setErrorMsg('Please enter a listing title and street address.');
        return;
      }
    }
    if (step === 2 && vehicles.length === 0) {
      setErrorMsg('Select at least one compatible vehicle type.');
      return;
    }
    if (step === 3 && availableDays.length === 0) {
      setErrorMsg('Select at least one available day of the week.');
      return;
    }
    if (step === 4 && (hourlyPrice < 10 || dailyPrice < hourlyPrice)) {
      setErrorMsg('Enter a valid hourly rate (minimum ₹10) and daily cap.');
      return;
    }
    if (step === 5 && photos.length === 0) {
      setErrorMsg('Add at least one photo of your parking bay.');
      return;
    }
    if (step === 6) {
      if (!accessInstructions.trim()) {
        setErrorMsg('Please provide entry and parking instructions for drivers.');
        return;
      }
      if (!permissionConfirmed) {
        setErrorMsg(
          'Please confirm you have permission from your apartment association or property owner.'
        );
        return;
      }
    }
    setStep((s) => Math.min(7, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublish = () => {
    const initials = hostName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newListing: ParkingListing = {
      id: `user-${Date.now()}`,
      title: title.trim(),
      area,
      address: address.trim(),
      landmark: landmark.trim() || `Near ${area} Hub`,
      distanceKm: 0.5,
      hourlyPrice,
      dailyPrice,
      minHours,
      structure,
      propertyType,
      vehicles,
      dimensions: `${lengthM}m × ${widthM}m`,
      clearance: structure === 'Open' ? 'Open sky · No height limit' : clearance,
      hasCctv,
      hasEvCharging,
      instantBooking,
      hasSecurityGuard,
      availabilityLabel: `Available · ${formatTime12h(startTime)} – ${formatTime12h(endTime)}`,
      availableDays,
      availableStart: startTime,
      availableEnd: endTime,
      rating: 5.0,
      reviewCount: 0,
      images: photos.length > 0 ? photos : [DEMO_IMAGES.porurCovered],
      coordinates: coords,
      gateAccess,
      accessInstructions: `${accessInstructions.trim()} ${securityNotes.trim()}`.trim(),
      cancellationPolicy:
        'Free cancellation up to 1 hour before arrival.',
      host: {
        name: hostName,
        role: `${propertyType} Host`,
        since: 'New Demo Host',
        responseTime: 'Typically responds in 10 mins',
        listingsCount: 1,
        initials: initials || 'PM',
      },
      reviews: [],
      isUserListed: true,
      active: true,
      monthlyViews: 12,
      monthlyBookings: 0,
    };

    onPublishListing(newListing);
  };

  const estOwnerPerHour = Math.round(hourlyPrice * 0.85);

  return (
    <div className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-6 pb-20">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[#5A6068] mb-1">
            Step {step} of {STEPS.length} · List Your Parking Space
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#17191C]">
            {STEPS[step - 1].label}
          </h1>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer text-sm font-medium text-[#5A6068] hover:text-[#17191C]"
        >
          Exit Wizard
        </button>
      </div>

      {/* Horizontal Progress Bar */}
      <div className="mb-8">
        <div className="grid grid-cols-7 gap-1.5 mb-2.5">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) setStep(s.id);
              }}
              aria-label={`Step ${s.id}: ${s.label}`}
              className={`h-1.5 rounded-full transition-colors ${
                s.id <= step ? 'bg-[#17191C]' : 'bg-[#E2E2DA]'
              } ${s.id < step ? 'cursor-pointer' : 'cursor-default'}`}
            />
          ))}
        </div>
        <div className="hidden md:flex justify-between text-xs text-[#5A6068]">
          {STEPS.map((s) => (
            <span
              key={s.id}
              className={
                s.id === step ? 'font-semibold text-[#17191C]' : ''
              }
            >
              0{s.id}. {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* Wizard Card */}
      <div className="bg-white border border-[#E2E2DA] rounded-xl p-6 sm:p-8">
        {/* STEP 1: LOCATION */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <label
                  htmlFor="list-title"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Listing headline
                </label>
                <input
                  id="list-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Covered Stilt Bay near Porur Junction"
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="list-area"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Chennai neighborhood / area
                </label>
                <select
                  id="list-area"
                  value={area}
                  onChange={(e) => {
                    const nextArea = e.target.value;
                    setArea(nextArea);
                    if (AREA_COORDS[nextArea]) {
                      setCoords(AREA_COORDS[nextArea]);
                    }
                  }}
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                >
                  {CHENNAI_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="list-address"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Full parking address
                </label>
                <textarea
                  id="list-address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Apartment / House number, street name, Chennai"
                  className="w-full p-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="list-landmark"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Nearest landmark
                </label>
                <input
                  id="list-landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. 300m from DLF IT Park Gate 2"
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2.5">
              <p className="text-xs font-semibold text-[#17191C]">
                Pin exact location on Chennai map
              </p>
              <ChennaiMap
                listings={[]}
                pickerMode
                pickedCoords={coords}
                onPickCoords={setCoords}
                compact
              />
              <p className="text-xs text-[#5A6068] font-mono tabular-nums">
                Selected map coordinates: ({coords.x}%, {coords.y}%) · {area}, Chennai
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: PARKING DETAILS */}
        {step === 2 && (
          <div className="space-y-7 max-w-2xl">
            <div>
              <span className="block text-xs font-semibold text-[#17191C] mb-2">
                Property type
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    'Apartment',
                    'Independent House',
                    'Office Building',
                    'Commercial Complex',
                  ] as PropertyType[]
                ).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPropertyType(pt)}
                    className={`cursor-pointer p-3 text-xs font-semibold rounded-lg border text-left transition-colors ${
                      propertyType === pt
                        ? 'bg-[#17191C] text-[#F8F8F5] border-[#17191C]'
                        : 'bg-[#F8F8F5] text-[#17191C] border-[#E2E2DA] hover:border-[#17191C]'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <span className="block text-xs font-semibold text-[#17191C] mb-2">
                  Covered or open?
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Covered', 'Open'] as ParkingStructure[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStructure(st)}
                      className={`cursor-pointer py-2.5 px-3 text-sm font-semibold rounded-lg border transition-colors ${
                        structure === st
                          ? 'bg-[#17191C] text-[#F8F8F5] border-[#17191C]'
                          : 'bg-[#F8F8F5] text-[#17191C] border-[#E2E2DA] hover:border-[#17191C]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#17191C] mb-2">
                  Compatible vehicles
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Car', 'SUV', 'Bike'] as VehicleType[]).map((v) => {
                    const active = vehicles.includes(v);
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => toggleVehicle(v)}
                        className={`cursor-pointer py-2.5 px-2 text-sm font-semibold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#C7F36B] text-[#17191C] border-[#17191C]'
                            : 'bg-[#F8F8F5] text-[#4F555D] border-[#E2E2DA] hover:border-[#17191C]'
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="dim-len"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Bay length (meters)
                </label>
                <input
                  id="dim-len"
                  type="text"
                  value={lengthM}
                  onChange={(e) => setLengthM(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm font-mono bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="dim-wid"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Bay width (meters)
                </label>
                <input
                  id="dim-wid"
                  type="text"
                  value={widthM}
                  onChange={(e) => setWidthM(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm font-mono bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="dim-clr"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Height clearance
                </label>
                <input
                  id="dim-clr"
                  type="text"
                  value={clearance}
                  onChange={(e) => setClearance(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <span className="block text-xs font-semibold text-[#17191C]">
                Amenities &amp; Security
              </span>
              <div className="flex flex-wrap gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={hasEvCharging}
                    onChange={(e) => setHasEvCharging(e.target.checked)}
                    className="accent-[#17191C] w-4 h-4"
                  />
                  EV Charging Socket
                </label>
                <label className="cursor-pointer inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={hasCctv}
                    onChange={(e) => setHasCctv(e.target.checked)}
                    className="accent-[#17191C] w-4 h-4"
                  />
                  CCTV Coverage
                </label>
                <label className="cursor-pointer inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={hasSecurityGuard}
                    onChange={(e) => setHasSecurityGuard(e.target.checked)}
                    className="accent-[#17191C] w-4 h-4"
                  />
                  Security Guard on Duty
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: AVAILABILITY */}
        {step === 3 && (
          <div className="space-y-7 max-w-2xl">
            <div>
              <span className="block text-xs font-semibold text-[#17191C] mb-2">
                Available days of the week
              </span>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((d) => {
                  const selected = availableDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`cursor-pointer px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#17191C] text-[#F8F8F5] border-[#17191C]'
                          : 'bg-[#F8F8F5] text-[#4F555D] border-[#E2E2DA] hover:border-[#17191C]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="avail-start"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Daily start time
                </label>
                <select
                  id="avail-start"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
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
                  htmlFor="avail-end"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Daily end time
                </label>
                <select
                  id="avail-end"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                >
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {formatTime12h(t)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="cursor-pointer flex items-center justify-between p-4 bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg">
              <div>
                <p className="text-sm font-semibold text-[#17191C]">
                  Recurring weekly schedule
                </p>
                <p className="text-xs text-[#5A6068]">
                  Automatically repeat these hours every week until paused.
                </p>
              </div>
              <input
                type="checkbox"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
                className="accent-[#17191C] w-5 h-5"
              />
            </label>

            <div>
              <label
                htmlFor="blocked-date"
                className="block text-xs font-semibold text-[#17191C] mb-1.5"
              >
                Blocked dates (holidays or personal use)
              </label>
              <div className="flex gap-2">
                <input
                  id="blocked-date"
                  type="date"
                  value={blockedDateInput}
                  onChange={(e) => setBlockedDateInput(e.target.value)}
                  className="h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleAddBlockedDate}
                  className="cursor-pointer px-4 h-11 bg-[#17191C] text-[#F8F8F5] text-xs font-semibold rounded-lg hover:bg-[#2B2F36] inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Block Date
                </button>
              </div>

              {blockedDates.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {blockedDates.map((bd) => (
                    <div
                      key={bd}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F1F1EC] border border-[#E2E2DA] rounded-md text-xs font-mono tabular-nums"
                    >
                      <span>{bd}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setBlockedDates((prev) =>
                            prev.filter((d) => d !== bd)
                          )
                        }
                        aria-label={`Remove blocked date ${bd}`}
                        className="cursor-pointer text-[#5A6068] hover:text-[#17191C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: PRICING */}
        {step === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <label
                  htmlFor="price-hourly"
                  className="block text-xs font-semibold text-[#17191C] mb-1.5"
                >
                  Hourly parking rate (INR)
                </label>
                <input
                  id="price-hourly"
                  type="number"
                  min={10}
                  max={250}
                  value={hourlyPrice}
                  onChange={(e) => setHourlyPrice(Number(e.target.value))}
                  className="w-full h-12 px-4 font-mono text-lg font-semibold bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                />
                <p className="mt-1.5 text-xs text-[#5A6068]">
                  Typical Chennai benchmark in {area}: ₹25 – ₹45/hour.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="price-daily"
                    className="block text-xs font-semibold text-[#17191C] mb-1.5"
                  >
                    Daily cap price (8+ hours, INR)
                  </label>
                  <input
                    id="price-daily"
                    type="number"
                    min={50}
                    max={1500}
                    value={dailyPrice}
                    onChange={(e) => setDailyPrice(Number(e.target.value))}
                    className="w-full h-11 px-3.5 font-mono text-base font-semibold bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="min-duration"
                    className="block text-xs font-semibold text-[#17191C] mb-1.5"
                  >
                    Minimum booking duration
                  </label>
                  <select
                    id="min-duration"
                    value={minHours}
                    onChange={(e) => setMinHours(Number(e.target.value))}
                    className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
                  >
                    <option value={1}>1 hour minimum</option>
                    <option value={2}>2 hours minimum</option>
                    <option value={3}>3 hours minimum</option>
                    <option value={4}>4 hours minimum</option>
                  </select>
                </div>
              </div>

              <label className="cursor-pointer flex items-center justify-between p-4 bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg">
                <div>
                  <p className="text-sm font-semibold text-[#17191C]">
                    Enable Instant Booking
                  </p>
                  <p className="text-xs text-[#5A6068]">
                    Allow drivers to confirm automatically during your open hours.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={instantBooking}
                  onChange={(e) => setInstantBooking(e.target.checked)}
                  className="accent-[#17191C] w-5 h-5"
                />
              </label>
            </div>

            <div className="lg:col-span-5 bg-[#17191C] text-[#F8F8F5] rounded-xl p-6 space-y-4">
              <p className="text-xs font-medium text-[#C7F36B]">
                Owner Payout Preview (Illustrative)
              </p>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#B3B8C0]">Driver pays / hour</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatInr(hourlyPrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B3B8C0]">Platform commission (15%)</span>
                  <span className="font-mono text-[#B3B8C0] tabular-nums">
                    − {formatInr(hourlyPrice - estOwnerPerHour)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#2E333B] flex justify-between items-baseline">
                  <span className="font-semibold text-white">
                    You earn / booked hour
                  </span>
                  <span className="font-mono text-xl font-bold text-[#C7F36B] tabular-nums">
                    {formatInr(estOwnerPerHour)}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#9EA4AE] leading-relaxed">
                At 60% occupancy across your {availableDays.length} selected days/week, illustrative monthly earnings are approximately{' '}
                <strong className="text-white font-mono">
                  {formatInr(estOwnerPerHour * 8 * availableDays.length * 4 * 0.6)}
                </strong>
                .
              </p>
            </div>
          </div>
        )}

        {/* STEP 5: PHOTOS */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#17191C]">
                  Upload photos of your parking bay
                </h2>
                <p className="text-sm text-[#5A6068]">
                  Show the entrance gate, bay markings, and overhead cover so drivers recognize the spot immediately.
                </p>
              </div>
              <label className="cursor-pointer px-4 py-2.5 bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] text-xs font-semibold rounded-lg inline-flex items-center gap-2 self-start whitespace-nowrap">
                <ImagePlus className="h-4 w-4" />
                <span>Upload from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Uploaded Previews */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {photos.map((src, idx) => (
                <div
                  key={`${idx}-${src.slice(0, 24)}`}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#ECECE5] border border-[#E2E2DA]"
                >
                  <SafeImage
                    src={src}
                    alt={`Uploaded bay preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-[#17191C]/85 text-[#C7F36B] text-[11px] font-medium rounded">
                      Cover Photo
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove photo"
                    className="cursor-pointer absolute top-2.5 right-2.5 p-1.5 bg-[#17191C]/85 text-white hover:bg-[#B42318] rounded-md transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick-add sample Chennai photos for effortless prototype testing */}
            <div className="pt-5 border-t border-[#EFEFE9]">
              <p className="text-xs font-semibold text-[#5A6068] mb-3">
                Or add a sample Chennai parking photo for testing:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {SAMPLE_PHOTOS.map((sample) => {
                  const added = photos.includes(sample.src);
                  return (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => {
                        if (!added) setPhotos((prev) => [...prev, sample.src]);
                      }}
                      disabled={added}
                      className={`text-left rounded-lg overflow-hidden border transition-all ${
                        added
                          ? 'opacity-50 border-[#17191C] cursor-default'
                          : 'cursor-pointer border-[#E2E2DA] hover:border-[#17191C]'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-[#ECECE5]">
                        <SafeImage
                          src={sample.src}
                          alt={sample.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="p-2 text-[11px] font-medium text-[#17191C] truncate">
                        {added ? `Added · ${sample.label}` : `+ ${sample.label}`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: ACCESS & PERMISSIONS */}
        {step === 6 && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <label
                htmlFor="gate-method"
                className="block text-xs font-semibold text-[#17191C] mb-1.5"
              >
                Gate access method
              </label>
              <select
                id="gate-method"
                value={gateAccess}
                onChange={(e) => setGateAccess(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
              >
                <option value="Security Guard & Visitor Pass">
                  Security Guard &amp; Visitor Pass (e.g. MyGate / NoBrokerHood)
                </option>
                <option value="Keypad / Digital PIN Gate">
                  Keypad / Digital PIN Gate
                </option>
                <option value="Host-Assisted Entry">Host-Assisted Entry</option>
                <option value="Open Compound Driveway">
                  Open Compound Driveway
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="entry-instructions"
                className="block text-xs font-semibold text-[#17191C] mb-1.5"
              >
                Step-by-step entry instructions (revealed after booking)
              </label>
              <textarea
                id="entry-instructions"
                rows={4}
                value={accessInstructions}
                onChange={(e) => setAccessInstructions(e.target.value)}
                className="w-full p-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="sec-notes"
                className="block text-xs font-semibold text-[#17191C] mb-1.5"
              >
                Security arrangements
              </label>
              <input
                id="sec-notes"
                type="text"
                value={securityNotes}
                onChange={(e) => setSecurityNotes(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg focus:bg-white focus:border-[#17191C] focus:outline-none"
              />
            </div>

            <label className="cursor-pointer flex items-start gap-3 p-4 bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg">
              <input
                type="checkbox"
                checked={permissionConfirmed}
                onChange={(e) => setPermissionConfirmed(e.target.checked)}
                className="accent-[#17191C] w-4 h-4 mt-0.5 shrink-0"
              />
              <span className="text-xs text-[#3D434A] leading-relaxed">
                I confirm that I am authorized to list this parking space and have the required resident association or property owner permission for daytime guest parking.
              </span>
            </label>
          </div>
        )}

        {/* STEP 7: PREVIEW & PUBLISH */}
        {step === 7 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#5A6068] mb-3">
                Marketplace Listing Preview
              </p>
              <div className="bg-white border border-[#DEDED6] rounded-xl overflow-hidden">
                <div className="aspect-[4/3] bg-[#ECECE5] relative">
                  <SafeImage
                    src={photos[0] || DEMO_IMAGES.porurCovered}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 bg-[#17191C]/88 text-[#C7F36B] px-2.5 py-1 rounded text-xs font-medium">
                    Your Demo Listing · {area}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#17191C]">
                      {title}
                    </h3>
                    <span className="font-mono text-base font-bold text-[#17191C] tabular-nums shrink-0">
                      {formatInr(hourlyPrice)}/hr
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#5A6068]">
                    {structure} · {hasCctv ? 'CCTV · ' : ''}
                    {hasEvCharging ? 'EV Ready · ' : ''}
                    {vehicles.join(', ')}
                  </p>
                  <p className="mt-2 text-xs text-[#5A6068]">
                    {formatTime12h(startTime)} – {formatTime12h(endTime)} ·{' '}
                    {availableDays.join(', ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#17191C]">
                Confirm details before publishing locally
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F8F8F5] border border-[#E5E5DE] rounded-xl p-5">
                <div>
                  <p className="text-xs text-[#5A6068]">Address</p>
                  <p className="mt-0.5 font-medium text-[#17191C]">{address}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6068]">Property &amp; Dimensions</p>
                  <p className="mt-0.5 font-medium text-[#17191C]">
                    {propertyType} · {lengthM}m × {widthM}m ({structure})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6068]">Pricing</p>
                  <p className="mt-0.5 font-mono font-semibold text-[#17191C] tabular-nums">
                    {formatInr(hourlyPrice)}/hr · {formatInr(dailyPrice)}/day cap
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6068]">Gate Access</p>
                  <p className="mt-0.5 font-medium text-[#17191C]">
                    {gateAccess}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#5A6068] leading-relaxed">
                Publishing saves this space to your browser&apos;s local storage so it appears immediately in the Find Parking Chennai marketplace and your Owner Dashboard.
              </p>
            </div>
          </div>
        )}

        {/* Error feedback */}
        {errorMsg && (
          <p className="mt-6 text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-lg px-4 py-2.5">
            {errorMsg}
          </p>
        )}

        {/* Footer Wizard Controls */}
        <div className="mt-8 pt-6 border-t border-[#EFEFE9] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              if (step === 1) {
                onCancel();
              } else {
                setStep((s) => s - 1);
              }
            }}
            className="cursor-pointer px-4 py-2.5 text-sm font-semibold text-[#17191C] bg-[#F1F1EC] hover:bg-[#E5E5DE] rounded-lg inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{step === 1 ? 'Cancel' : 'Previous'}</span>
          </button>

          {step < 7 ? (
            <button
              type="button"
              onClick={validateAndNext}
              className="cursor-pointer px-6 py-2.5 text-sm font-semibold bg-[#17191C] hover:bg-[#2B2F36] text-[#F8F8F5] rounded-lg inline-flex items-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              className="cursor-pointer px-6 py-3 text-sm font-semibold bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] rounded-lg inline-flex items-center gap-2"
            >
              <Check className="h-4 w-4" />
              <span>Publish Space Locally</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
