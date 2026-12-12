import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  Calendar,
  Car,
  Check,
  Clock,
  IndianRupee,
  Inbox,
  LayoutGrid,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  BookingRecord,
  OwnerBookingRequest,
  ParkingListing,
  UserProfile,
  VehicleType,
} from '../types/parking';
import { formatInr, formatTime12h } from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface DashboardPageProps {
  user: UserProfile;
  listings: ParkingListing[];
  bookings: BookingRecord[];
  savedIds: string[];
  ownerRequests: OwnerBookingRequest[];
  initialRole?: 'driver' | 'owner';
  onSelectListing: (listing: ParkingListing) => void;
  onStartListing: () => void;
  onCancelBooking: (bookingId: string) => void;
  onToggleSave: (listingId: string) => void;
  onRespondRequest: (requestId: string, decision: 'Accepted' | 'Declined') => void;
  onToggleListingActive: (listingId: string) => void;
  onUpdateListingRate: (listingId: string, newRate: number) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

type DriverTab = 'upcoming' | 'past' | 'saved' | 'profile';
type OwnerTab = 'overview' | 'listings' | 'requests' | 'pricing';

export function DashboardPage({
  user,
  listings,
  bookings,
  savedIds,
  ownerRequests,
  initialRole = 'driver',
  onSelectListing,
  onStartListing,
  onCancelBooking,
  onToggleSave,
  onRespondRequest,
  onToggleListingActive,
  onUpdateListingRate,
  onUpdateProfile,
}: DashboardPageProps) {
  const [role, setRole] = useState<'driver' | 'owner'>(initialRole);
  const [driverTab, setDriverTab] = useState<DriverTab>('upcoming');
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('overview');
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);

  // Profile local edit state
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profilePhone, setProfilePhone] = useState(user.phone);
  const [newVehLabel, setNewVehLabel] = useState('');
  const [newVehPlate, setNewVehPlate] = useState('');
  const [newVehType, setNewVehType] = useState<VehicleType>('Car');

  const upcomingBookings = bookings.filter((b) => b.status === 'Upcoming');
  const pastBookings = bookings.filter((b) => b.status !== 'Upcoming');
  const savedListings = listings.filter((l) => savedIds.includes(l.id));

  // Owner managed listings: user's created spaces + 2 sample managed demo bays
  const ownerListings = listings.filter(
    (l) =>
      l.isUserListed ||
      l.id === 'chn-porur-01' ||
      l.id === 'chn-velachery-07'
  );

  const acceptedRequests = ownerRequests.filter((r) => r.status === 'Accepted');
  const pendingRequests = ownerRequests.filter((r) => r.status === 'Pending');
  const totalDemoOwnerEarnings =
    4820 + acceptedRequests.reduce((sum, r) => sum + r.payout, 0);

  const handleSaveProfile = () => {
    onUpdateProfile({
      ...user,
      name: profileName.trim() || user.name,
      email: profileEmail.trim() || user.email,
      phone: profilePhone.trim() || user.phone,
    });
  };

  const handleAddVehicle = () => {
    if (!newVehLabel.trim() || !newVehPlate.trim()) return;
    onUpdateProfile({
      ...user,
      vehicles: [
        ...user.vehicles,
        {
          id: `veh-${Date.now()}`,
          label: newVehLabel.trim(),
          plate: newVehPlate.trim().toUpperCase(),
          type: newVehType,
        },
      ],
    });
    setNewVehLabel('');
    setNewVehPlate('');
  };

  const handleRemoveVehicle = (id: string) => {
    onUpdateProfile({
      ...user,
      vehicles: user.vehicles.filter((v) => v.id !== id),
    });
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-7 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-[#E2E2DA] rounded-xl p-5 space-y-6">
          <div>
            <p className="text-xs text-[#5A6068]">Demo Account</p>
            <h1 className="font-display text-lg font-bold text-[#17191C] mt-0.5">
              {user.name}
            </h1>
            <p className="text-xs text-[#5A6068]">{user.city}, India</p>
          </div>

          {/* Driver / Owner Workspace Switcher */}
          <div className="grid grid-cols-2 p-1 bg-[#F1F1EC] rounded-lg border border-[#E5E5DE]">
            <button
              type="button"
              onClick={() => setRole('driver')}
              className={`cursor-pointer py-2 text-xs font-semibold rounded-md transition-colors ${
                role === 'driver'
                  ? 'bg-[#17191C] text-[#F8F8F5]'
                  : 'text-[#4F555D] hover:text-[#17191C]'
              }`}
            >
              Driver
            </button>
            <button
              type="button"
              onClick={() => setRole('owner')}
              className={`cursor-pointer py-2 text-xs font-semibold rounded-md transition-colors ${
                role === 'owner'
                  ? 'bg-[#17191C] text-[#F8F8F5]'
                  : 'text-[#4F555D] hover:text-[#17191C]'
              }`}
            >
              Space Owner
            </button>
          </div>

          {/* Role-Specific Navigation */}
          <nav className="space-y-1">
            {role === 'driver' ? (
              <>
                <button
                  type="button"
                  onClick={() => setDriverTab('upcoming')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    driverTab === 'upcoming'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Calendar className="h-4 w-4" />
                    Upcoming Bookings
                  </span>
                  <span className="font-mono text-xs tabular-nums">
                    {upcomingBookings.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDriverTab('past')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    driverTab === 'past'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Clock className="h-4 w-4" />
                    Past Bookings
                  </span>
                  <span className="font-mono text-xs tabular-nums">
                    {pastBookings.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDriverTab('saved')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    driverTab === 'saved'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Bookmark className="h-4 w-4" />
                    Saved Spaces
                  </span>
                  <span className="font-mono text-xs tabular-nums">
                    {savedListings.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDriverTab('profile')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    driverTab === 'profile'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Settings className="h-4 w-4" />
                    Profile &amp; Vehicles
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setOwnerTab('overview')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    ownerTab === 'overview'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <BarChart3 className="h-4 w-4" />
                    Overview &amp; Earnings
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOwnerTab('listings')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    ownerTab === 'listings'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LayoutGrid className="h-4 w-4" />
                    My Listings
                  </span>
                  <span className="font-mono text-xs tabular-nums">
                    {ownerListings.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOwnerTab('requests')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    ownerTab === 'requests'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Inbox className="h-4 w-4" />
                    Booking Requests
                  </span>
                  <span className="font-mono text-xs tabular-nums">
                    {pendingRequests.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOwnerTab('pricing')}
                  className={`cursor-pointer w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    ownerTab === 'pricing'
                      ? 'bg-[#F1F1EC] text-[#17191C] font-semibold'
                      : 'text-[#4F555D] hover:bg-[#F8F8F5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <IndianRupee className="h-4 w-4" />
                    Pricing &amp; Availability
                  </span>
                </button>
              </>
            )}
          </nav>

          <div className="pt-4 border-t border-[#EFEFE9]">
            <button
              type="button"
              onClick={onStartListing}
              className="cursor-pointer w-full py-2.5 px-3.5 bg-[#C7F36B] hover:bg-[#B8E857] text-[#17191C] text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>List a Parking Space</span>
            </button>
          </div>
        </aside>

        {/* Main Content Panel */}
        <section className="lg:col-span-9 space-y-6">
          {/* DRIVER MODE */}
          {role === 'driver' && (
            <>
              {driverTab === 'upcoming' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#17191C]">
                      Upcoming Bookings
                    </h2>
                    <p className="text-sm text-[#5A6068] mt-0.5">
                      Access codes and gate directions for your reserved Chennai parking slots.
                    </p>
                  </div>

                  {upcomingBookings.length === 0 ? (
                    <div className="bg-white border border-[#E5E5DE] rounded-xl p-10 text-center">
                      <Calendar className="h-7 w-7 text-[#5A6068] mx-auto mb-3" />
                      <p className="font-display font-semibold text-[#17191C]">
                        No upcoming parking reservations
                      </p>
                      <p className="text-sm text-[#5A6068] mt-1">
                        Book any space from the Find Parking marketplace and it will appear here immediately.
                      </p>
                    </div>
                  ) : (
                    upcomingBookings.map((b) => {
                      const expanded = expandedBookingId === b.id;
                      return (
                        <div
                          key={b.id}
                          className="bg-white border border-[#E5E5DE] rounded-xl p-5 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row gap-4 justify-between">
                            <div className="flex gap-4">
                              <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#ECECE5] shrink-0">
                                <SafeImage
                                  src={b.image}
                                  alt={b.listingTitle}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="text-xs font-mono text-[#5A6068] tabular-nums">
                                  {b.id} · {b.status} · {b.area}
                                </p>
                                <h3 className="font-display text-base font-semibold text-[#17191C] mt-0.5">
                                  {b.listingTitle}
                                </h3>
                                <p className="text-xs text-[#4F555D] mt-1 tabular-nums">
                                  {b.date} · {formatTime12h(b.startTime)} –{' '}
                                  {formatTime12h(b.endTime)} ({b.hours} hrs) ·{' '}
                                  {b.vehicleType} ({b.vehiclePlate})
                                </p>
                              </div>
                            </div>

                            <div className="sm:text-right flex sm:flex-col justify-between items-center sm:items-end shrink-0">
                              <p className="font-mono text-lg font-bold text-[#17191C] tabular-nums">
                                {formatInr(b.totalAmount)}
                              </p>
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedBookingId(expanded ? null : b.id)
                                  }
                                  className="cursor-pointer text-xs font-semibold text-[#17191C] underline underline-offset-4"
                                >
                                  {expanded ? 'Hide Pass' : 'Access Pass'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onCancelBooking(b.id)}
                                  className="cursor-pointer text-xs font-medium text-[#B42318] hover:underline"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>

                          {expanded && (
                            <div className="pt-4 border-t border-[#EFEFE9] bg-[#F8F8F5] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                              <div>
                                <p className="text-[#5A6068]">Gate Pass Code</p>
                                <p className="mt-1 font-mono text-sm font-bold text-[#17191C]">
                                  {b.accessCode}
                                </p>
                              </div>
                              <div className="sm:col-span-2">
                                <p className="text-[#5A6068]">
                                  Entry Instructions ({b.gateAccess})
                                </p>
                                <p className="mt-1 text-[#17191C] leading-relaxed">
                                  {b.accessInstructions}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {driverTab === 'past' && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-[#17191C]">
                    Past &amp; Cancelled Bookings
                  </h2>
                  {pastBookings.length === 0 ? (
                    <p className="text-sm text-[#5A6068]">
                      No past bookings recorded yet.
                    </p>
                  ) : (
                    pastBookings.map((b) => (
                      <div
                        key={b.id}
                        className="bg-white border border-[#E5E5DE] rounded-xl p-5 flex flex-col sm:flex-row justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs font-mono text-[#5A6068] tabular-nums">
                            {b.id} · {b.status}
                          </p>
                          <h3 className="font-display text-base font-semibold text-[#17191C] mt-0.5">
                            {b.listingTitle}
                          </h3>
                          <p className="text-xs text-[#5A6068] mt-1 tabular-nums">
                            {b.date} · {formatTime12h(b.startTime)} –{' '}
                            {formatTime12h(b.endTime)} · {b.vehiclePlate}
                          </p>
                        </div>
                        <div className="sm:text-right">
                          <p className="font-mono text-base font-bold text-[#17191C] tabular-nums">
                            {formatInr(b.totalAmount)}
                          </p>
                          <p className="text-xs text-[#5A6068]">
                            {b.paymentMethod}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {driverTab === 'saved' && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-[#17191C]">
                    Saved Parking Spaces
                  </h2>
                  {savedListings.length === 0 ? (
                    <div className="bg-white border border-[#E5E5DE] rounded-xl p-10 text-center">
                      <Bookmark className="h-7 w-7 text-[#5A6068] mx-auto mb-3" />
                      <p className="font-display font-semibold text-[#17191C]">
                        No saved spaces yet
                      </p>
                      <p className="text-sm text-[#5A6068] mt-1">
                        Bookmark spaces while browsing Chennai listings for quick re-booking.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {savedListings.map((l) => (
                        <div
                          key={l.id}
                          className="bg-white border border-[#E5E5DE] rounded-xl overflow-hidden flex flex-col"
                        >
                          <div className="aspect-[16/10] bg-[#ECECE5]">
                            <SafeImage
                              src={l.images[0]}
                              alt={l.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <p className="text-xs text-[#5A6068]">
                                {l.area} · {l.structure} · {formatInr(l.hourlyPrice)}/hr
                              </p>
                              <h3 className="font-display text-base font-semibold text-[#17191C] mt-0.5">
                                {l.title}
                              </h3>
                            </div>
                            <div className="mt-4 pt-3 border-t border-[#F0F0EA] flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() => onToggleSave(l.id)}
                                className="cursor-pointer text-xs text-[#5A6068] hover:text-[#17191C]"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectListing(l)}
                                className="cursor-pointer text-xs font-semibold text-[#17191C] inline-flex items-center gap-1"
                              >
                                View Space <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {driverTab === 'profile' && (
                <div className="space-y-6">
                  <div className="bg-white border border-[#E5E5DE] rounded-xl p-6 space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#17191C]">
                      Profile Settings
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#5A6068] mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full h-10 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#5A6068] mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          className="w-full h-10 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#5A6068] mb-1">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          className="w-full h-10 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg tabular-nums"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      className="cursor-pointer px-4 py-2.5 bg-[#17191C] text-[#F8F8F5] text-xs font-semibold rounded-lg hover:bg-[#2B2F36]"
                    >
                      Save Profile Changes
                    </button>
                  </div>

                  <div className="bg-white border border-[#E5E5DE] rounded-xl p-6 space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#17191C]">
                      My Vehicles
                    </h2>
                    <div className="space-y-2.5">
                      {user.vehicles.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between p-3.5 bg-[#F8F8F5] border border-[#E5E5DE] rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <Car className="h-4 w-4 text-[#17191C]" />
                            <div>
                              <p className="text-sm font-semibold text-[#17191C]">
                                {v.label} · {v.type}
                              </p>
                              <p className="text-xs font-mono text-[#5A6068]">
                                {v.plate}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveVehicle(v.id)}
                            aria-label={`Remove ${v.label}`}
                            className="cursor-pointer p-1.5 text-[#5A6068] hover:text-[#B42318]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-[#EFEFE9] grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                      <input
                        type="text"
                        placeholder="Model (e.g. Honda City)"
                        value={newVehLabel}
                        onChange={(e) => setNewVehLabel(e.target.value)}
                        className="h-10 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="TN 07 AB 1234"
                        value={newVehPlate}
                        onChange={(e) => setNewVehPlate(e.target.value)}
                        className="h-10 px-3 text-sm font-mono uppercase bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                      />
                      <select
                        value={newVehType}
                        onChange={(e) =>
                          setNewVehType(e.target.value as VehicleType)
                        }
                        className="h-10 px-3 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg"
                      >
                        <option value="Car">Car</option>
                        <option value="SUV">SUV</option>
                        <option value="Bike">Bike</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleAddVehicle}
                        className="cursor-pointer h-10 px-4 bg-[#17191C] text-[#F8F8F5] text-xs font-semibold rounded-lg hover:bg-[#2B2F36]"
                      >
                        Add Vehicle
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* OWNER MODE */}
          {role === 'owner' && (
            <>
              {ownerTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs text-[#5A6068]">
                      Owner Console · Illustrative Demo Metrics
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#17191C]">
                      Earnings &amp; Space Performance
                    </h2>
                  </div>

                  {/* 4 KPI Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#17191C] text-[#F8F8F5] rounded-xl p-5">
                      <p className="text-xs text-[#9EA4AE]">
                        Demo Monthly Earnings
                      </p>
                      <p className="mt-2 font-mono text-2xl font-bold text-[#C7F36B] tabular-nums">
                        {formatInr(totalDemoOwnerEarnings)}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E5E5DE] rounded-xl p-5">
                      <p className="text-xs text-[#5A6068]">Active Spaces</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-[#17191C] tabular-nums">
                        {ownerListings.filter((l) => l.active !== false).length}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E5E5DE] rounded-xl p-5">
                      <p className="text-xs text-[#5A6068]">Pending Requests</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-[#17191C] tabular-nums">
                        {pendingRequests.length}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E5E5DE] rounded-xl p-5">
                      <p className="text-xs text-[#5A6068]">Avg. Occupancy</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-[#17191C] tabular-nums">
                        68%
                      </p>
                    </div>
                  </div>

                  {/* Per-Listing Performance */}
                  <div className="bg-white border border-[#E5E5DE] rounded-xl p-6 space-y-5">
                    <h3 className="font-display text-base font-bold text-[#17191C]">
                      Listing Performance Breakdown (Demo)
                    </h3>
                    <div className="space-y-4">
                      {ownerListings.map((l) => {
                        const views = l.monthlyViews || 40;
                        const bks = l.monthlyBookings || 2;
                        const utilPct = Math.min(92, Math.max(18, bks * 3));
                        return (
                          <div
                            key={l.id}
                            className="pb-4 border-b border-[#F0F0EA] last:border-b-0 last:pb-0"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                              <span className="font-semibold text-[#17191C]">
                                {l.title}
                              </span>
                              <span className="font-mono text-xs text-[#5A6068] tabular-nums">
                                {views} views · {bks} bookings · {formatInr(l.hourlyPrice)}/hr
                              </span>
                            </div>
                            <div className="mt-2 h-2 bg-[#F1F1EC] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#17191C] rounded-full"
                                style={{ width: `${utilPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {ownerTab === 'listings' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold text-[#17191C]">
                      Your Parking Listings
                    </h2>
                    <button
                      type="button"
                      onClick={onStartListing}
                      className="cursor-pointer px-4 py-2 bg-[#17191C] text-[#F8F8F5] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Space
                    </button>
                  </div>

                  {ownerListings.map((l) => (
                    <div
                      key={l.id}
                      className="bg-white border border-[#E5E5DE] rounded-xl p-5 flex flex-col sm:flex-row justify-between gap-4"
                    >
                      <div className="flex gap-4">
                        <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#ECECE5] shrink-0">
                          <SafeImage
                            src={l.images[0]}
                            alt={l.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="text-xs text-[#5A6068]">
                            {l.area} · {l.structure} ·{' '}
                            <span
                              className={
                                l.active !== false
                                  ? 'text-[#17191C] font-semibold'
                                  : 'text-[#8C9199]'
                              }
                            >
                              {l.active !== false ? 'Active' : 'Paused'}
                            </span>
                          </p>
                          <h3 className="font-display text-base font-semibold text-[#17191C] mt-0.5">
                            {l.title}
                          </h3>
                          <p className="text-xs text-[#5A6068] mt-1">
                            {l.availabilityLabel} · {formatInr(l.hourlyPrice)}/hr
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleListingActive(l.id)}
                          className={`cursor-pointer px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                            l.active !== false
                              ? 'bg-[#F8F8F5] text-[#17191C] border-[#E2E2DA] hover:border-[#17191C]'
                              : 'bg-[#C7F36B] text-[#17191C] border-[#17191C]'
                          }`}
                        >
                          {l.active !== false ? 'Pause Listing' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectListing(l)}
                          className="cursor-pointer text-xs font-semibold text-[#17191C] underline underline-offset-4"
                        >
                          Preview Space
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {ownerTab === 'requests' && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-[#17191C]">
                    Incoming Booking Requests
                  </h2>
                  {ownerRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white border border-[#E5E5DE] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs font-mono text-[#5A6068] tabular-nums">
                          {req.id} · {req.status}
                        </p>
                        <h3 className="font-display text-base font-semibold text-[#17191C] mt-0.5">
                          {req.driverName} · {req.vehicleType} ({req.vehiclePlate})
                        </h3>
                        <p className="text-xs text-[#4F555D] mt-1">
                          {req.listingTitle}
                        </p>
                        <p className="text-xs text-[#5A6068] mt-0.5 tabular-nums">
                          {req.date} · {req.timeRange} ({req.hours} hrs) · Est. payout{' '}
                          <strong className="font-mono text-[#17191C]">
                            {formatInr(req.payout)}
                          </strong>
                        </p>
                      </div>

                      {req.status === 'Pending' ? (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onRespondRequest(req.id, 'Declined')}
                            className="cursor-pointer px-3.5 py-2 text-xs font-semibold text-[#4F555D] bg-[#F1F1EC] hover:bg-[#E5E5DE] rounded-lg inline-flex items-center gap-1"
                          >
                            <X className="h-3.5 w-3.5" />
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => onRespondRequest(req.id, 'Accepted')}
                            className="cursor-pointer px-4 py-2 text-xs font-semibold text-[#17191C] bg-[#C7F36B] hover:bg-[#B8E857] rounded-lg inline-flex items-center gap-1"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-[#17191C] shrink-0">
                          {req.status}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {ownerTab === 'pricing' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#17191C]">
                      Pricing &amp; Availability Management
                    </h2>
                    <p className="text-sm text-[#5A6068] mt-0.5">
                      Adjust hourly rates live — changes immediately reflect in the Find Parking marketplace.
                    </p>
                  </div>

                  {ownerListings.map((l) => (
                    <div
                      key={l.id}
                      className="bg-white border border-[#E5E5DE] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#17191C]">
                          {l.title}
                        </h3>
                        <p className="text-xs text-[#5A6068] mt-0.5">
                          Schedule: {l.availableDays.join(', ')} ·{' '}
                          {formatTime12h(l.availableStart)} –{' '}
                          {formatTime12h(l.availableEnd)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <label
                          htmlFor={`rate-${l.id}`}
                          className="text-xs text-[#5A6068]"
                        >
                          Hourly ₹
                        </label>
                        <input
                          id={`rate-${l.id}`}
                          type="number"
                          min={10}
                          max={200}
                          step={5}
                          value={l.hourlyPrice}
                          onChange={(e) =>
                            onUpdateListingRate(
                              l.id,
                              Math.max(10, Number(e.target.value))
                            )
                          }
                          className="w-24 h-10 px-3 font-mono text-sm font-semibold bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg tabular-nums"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
