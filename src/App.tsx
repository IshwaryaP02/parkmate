import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookingFlowPage } from './components/BookingFlowPage';
import { DashboardPage } from './components/DashboardPage';
import { FindParkingPage } from './components/FindParkingPage';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { ListSpacePage } from './components/ListSpacePage';
import { PartnerModal, SignInModal, ToastStack } from './components/Modals';
import { Navbar } from './components/Navbar';
import { ParkingDetailsPage } from './components/ParkingDetailsPage';
import {
  INITIAL_BOOKINGS,
  INITIAL_LISTINGS,
  INITIAL_OWNER_REQUESTS,
  INITIAL_USER_PROFILE,
} from './data/mockData';
import {
  AppView,
  BookingDraft,
  BookingRecord,
  OwnerBookingRequest,
  ParkingListing,
  SearchCriteria,
  ToastItem,
  UserProfile,
} from './types/parking';

const STORAGE_KEYS = {
  listings: 'parkmate_listings_v1',
  bookings: 'parkmate_bookings_v1',
  saved: 'parkmate_saved_v1',
  requests: 'parkmate_requests_v1',
  profile: 'parkmate_profile_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [dashboardRole, setDashboardRole] = useState<'driver' | 'owner'>('driver');

  const [listings, setListings] = useState<ParkingListing[]>(() =>
    readStorage(STORAGE_KEYS.listings, INITIAL_LISTINGS)
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readStorage(STORAGE_KEYS.bookings, INITIAL_BOOKINGS)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.saved, ['chn-porur-01', 'chn-annanagar-04'])
  );
  const [ownerRequests, setOwnerRequests] = useState<OwnerBookingRequest[]>(() =>
    readStorage(STORAGE_KEYS.requests, INITIAL_OWNER_REQUESTS)
  );
  const [user, setUser] = useState<UserProfile>(() =>
    readStorage(STORAGE_KEYS.profile, INITIAL_USER_PROFILE)
  );

  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({
    location: '',
    date: '2026-12-15',
    startTime: '10:00',
    endTime: '15:00',
    vehicle: 'All',
  });

  const [selectedListingId, setSelectedListingId] = useState<string>(
    INITIAL_LISTINGS[0].id
  );
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [suggestedListRate, setSuggestedListRate] = useState<number | undefined>(
    undefined
  );

  const [signInOpen, setSignInOpen] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Persist key state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
    } catch {
      // Ignore quota errors on large uploaded images
    }
  }, [listings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {}
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.requests,
        JSON.stringify(ownerRequests)
      );
    } catch {}
  }, [ownerRequests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(user));
    } catch {}
  }, [user]);

  const pushToast = (message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const navigate = (nextView: AppView, anchor?: string) => {
    setView(nextView);
    if (anchor) {
      window.setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 90);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchFromLanding = (criteria: SearchCriteria) => {
    setSearchCriteria(criteria);
    navigate('find');
  };

  const handleSelectListing = (listing: ParkingListing) => {
    setSelectedListingId(listing.id);
    navigate('details');
  };

  const handleToggleSave = (listingId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(listingId);
      pushToast(
        exists ? 'Removed from saved spaces.' : 'Saved space to your Driver Dashboard.'
      );
      return exists ? prev.filter((id) => id !== listingId) : [...prev, listingId];
    });
  };

  const handleProceedToBooking = (draft: BookingDraft) => {
    setBookingDraft(draft);
    navigate('booking');
  };

  const handleConfirmBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
    pushToast(`Booking ${record.id} confirmed locally.`);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
    );
    pushToast(`Booking ${bookingId} cancelled.`);
  };

  const handleStartListing = (suggestedRate?: number) => {
    setSuggestedListRate(suggestedRate);
    navigate('list');
  };

  const handlePublishListing = (newListing: ParkingListing) => {
    setListings((prev) => [newListing, ...prev]);
    setUser((prev) => ({ ...prev, signedIn: true }));
    setDashboardRole('owner');
    pushToast(`"${newListing.title}" published locally to Chennai marketplace.`);
    navigate('dashboard');
  };

  const handleRespondRequest = (
    requestId: string,
    decision: 'Accepted' | 'Declined'
  ) => {
    setOwnerRequests((prev) =>
      prev.map((req) =>
        req.id === requestId ? { ...req, status: decision } : req
      )
    );
    pushToast(`Booking request ${requestId} ${decision.toLowerCase()}.`);
  };

  const handleToggleListingActive = (listingId: string) => {
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId ? { ...l, active: l.active === false } : l
      )
    );
    pushToast('Listing visibility updated.');
  };

  const handleUpdateListingRate = (listingId: string, newRate: number) => {
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId
          ? { ...l, hourlyPrice: newRate, dailyPrice: newRate * 7 }
          : l
      )
    );
  };

  const handleSignIn = (name: string, email: string) => {
    setUser((prev) => ({ ...prev, name, email, signedIn: true }));
    setSignInOpen(false);
    pushToast(`Signed in as ${name} (Demo account).`);
    navigate('dashboard');
  };

  const selectedListing =
    listings.find((l) => l.id === selectedListingId) || listings[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F5] text-[#17191C]">
      <Navbar
        activeView={view}
        user={user}
        onNavigate={navigate}
        onOpenSignIn={() => setSignInOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === 'landing' && (
              <LandingPage
                listings={listings}
                searchCriteria={searchCriteria}
                onSearchSubmit={handleSearchFromLanding}
                onSelectListing={handleSelectListing}
                onStartListing={handleStartListing}
                onOpenPartnerModal={() => setPartnerOpen(true)}
                onOpenDashboard={() => {
                  setDashboardRole('driver');
                  navigate('dashboard');
                }}
              />
            )}

            {view === 'find' && (
              <FindParkingPage
                listings={listings}
                searchCriteria={searchCriteria}
                savedIds={savedIds}
                onUpdateSearch={setSearchCriteria}
                onSelectListing={handleSelectListing}
                onToggleSave={handleToggleSave}
              />
            )}

            {view === 'details' && selectedListing && (
              <ParkingDetailsPage
                listing={selectedListing}
                searchCriteria={searchCriteria}
                savedVehicles={user.vehicles}
                isSaved={savedIds.includes(selectedListing.id)}
                onBack={() => navigate('find')}
                onToggleSave={handleToggleSave}
                onProceedToBooking={handleProceedToBooking}
              />
            )}

            {view === 'booking' && bookingDraft && (
              <BookingFlowPage
                draft={bookingDraft}
                onBackToDetails={() => navigate('details')}
                onConfirmBooking={handleConfirmBooking}
                onGoToDashboard={() => {
                  setDashboardRole('driver');
                  navigate('dashboard');
                }}
                onBackToFind={() => navigate('find')}
              />
            )}

            {view === 'list' && (
              <ListSpacePage
                initialHourlyRate={suggestedListRate}
                hostName={user.name}
                onPublishListing={handlePublishListing}
                onCancel={() => navigate('landing')}
              />
            )}

            {view === 'dashboard' && (
              <DashboardPage
                user={user}
                listings={listings}
                bookings={bookings}
                savedIds={savedIds}
                ownerRequests={ownerRequests}
                initialRole={dashboardRole}
                onSelectListing={handleSelectListing}
                onStartListing={() => handleStartListing()}
                onCancelBooking={handleCancelBooking}
                onToggleSave={handleToggleSave}
                onRespondRequest={handleRespondRequest}
                onToggleListingActive={handleToggleListingActive}
                onUpdateListingRate={handleUpdateListingRate}
                onUpdateProfile={(updated) => {
                  setUser(updated);
                  pushToast('Profile settings saved locally.');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        onNavigate={navigate}
        onOpenPartnerModal={() => setPartnerOpen(true)}
      />

      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignIn={handleSignIn}
      />

      <PartnerModal
        open={partnerOpen}
        onClose={() => setPartnerOpen(false)}
        onSubmitPartner={(org) =>
          pushToast(`Partnership inquiry logged for ${org}.`)
        }
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </div>
  );
}
