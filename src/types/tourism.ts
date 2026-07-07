/**
 * Type definitions for Egypt Tourism Booking Platform
 */

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}

export type TripType = 'public' | 'private';

export interface Trip {
  id: string;
  title: string;
  type: TripType;
  description: string;
  startLocation: string;
  destination: string;
  duration: string; // e.g., "3 Days / 2 Nights"
  pricePerSeat: number; // for public trips
  totalSeats?: number;  // for public trips
  availableSeats?: number; // for public trips
  images: string[];
  itinerary: string[]; // steps of the trip
  dates?: string[]; // available travel dates
  isFeatured?: boolean;
  category?: 'historical' | 'relaxation' | 'adventure';
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
export type PaymentMethod = 'vodafone_cash' | 'paymob_wallet';

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  tripId: string; // "custom" for private trips
  tripTitle: string;
  tripType: TripType;
  bookingDate: string;
  travelDate: string;
  seatsBooked: number;
  totalPrice: number;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentReceiptUrl?: string; // local simulation or base64
  paymentReceiptUploadedAt?: string;
  vehicleType?: string; // for private custom trips
  startLocation?: string; // for private custom trips
  destination?: string; // for private custom trips
  routeDistanceKm?: number; // for private custom trips
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  tripId: string;
  tripTitle: string;
  rating: number; // 1 to 5
  comment: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  tags?: string[]; // e.g. ["Culture", "Must See", "Friendly Guide"]
  date: string;
}

export interface VehicleType {
  id: string;
  name: string;
  capacity: number;
  pricePerKm: number; // in EGP
  basePrice: number;  // base start fee in EGP
  description: string;
  image: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  bookingId: string;
  tripTitle: string;
  newStatus: BookingStatus;
  read: boolean;
  createdAt: string;
}

