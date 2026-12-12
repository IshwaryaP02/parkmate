export type VehicleType = 'Car' | 'Bike' | 'SUV';

export type ParkingStructure = 'Covered' | 'Open';

export type PropertyType =
  | 'Apartment'
  | 'Independent House'
  | 'Office Building'
  | 'Commercial Complex';

export type AppView =
  | 'landing'
  | 'find'
  | 'details'
  | 'booking'
  | 'list'
  | 'dashboard';

export interface HostProfile {
  name: string;
  role: string;
  since: string;
  responseTime: string;
  listingsCount: number;
  initials: string;
}

export interface ParkingReview {
  id: string;
  author: string;
  vehicle: string;
  date: string;
  rating: number;
  comment: string;
}

export interface ParkingListing {
  id: string;
  title: string;
  area: string;
  address: string;
  landmark: string;
  distanceKm: number;
  hourlyPrice: number;
  dailyPrice: number;
  minHours: number;
  structure: ParkingStructure;
  propertyType: PropertyType;
  vehicles: VehicleType[];
  dimensions: string;
  clearance: string;
  hasCctv: boolean;
  hasEvCharging: boolean;
  instantBooking: boolean;
  hasSecurityGuard: boolean;
  availabilityLabel: string;
  availableDays: string[];
  availableStart: string;
  availableEnd: string;
  rating: number;
  reviewCount: number;
  images: string[];
  coordinates: { x: number; y: number }; // 0-100 relative Chennai map grid
  gateAccess: string;
  accessInstructions: string;
  cancellationPolicy: string;
  host: HostProfile;
  reviews: ParkingReview[];
  isUserListed?: boolean;
  active?: boolean;
  monthlyViews?: number;
  monthlyBookings?: number;
}

export interface SearchCriteria {
  location: string;
  date: string;
  startTime: string;
  endTime: string;
  vehicle: VehicleType | 'All';
}

export interface SavedVehicle {
  id: string;
  label: string;
  plate: string;
  type: VehicleType;
}

export interface BookingRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  area: string;
  address: string;
  image: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  vehicleType: VehicleType;
  vehiclePlate: string;
  hourlyRate: number;
  subtotal: number;
  platformFee: number;
  gst: number;
  totalAmount: number;
  paymentMethod: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  accessCode: string;
  accessInstructions: string;
  gateAccess: string;
  createdAt: string;
}

export interface OwnerBookingRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  driverName: string;
  vehicleType: VehicleType;
  vehiclePlate: string;
  date: string;
  timeRange: string;
  hours: number;
  payout: number;
  status: 'Pending' | 'Accepted' | 'Declined';
}

export interface BookingDraft {
  listing: ParkingListing;
  date: string;
  startTime: string;
  endTime: string;
  vehicleType: VehicleType;
  vehiclePlate: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  signedIn: boolean;
  vehicles: SavedVehicle[];
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'default' | 'success';
}
