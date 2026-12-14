export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  total_pages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
};

export type City = {
  _id?: string;
  name: string;
  title?: string;
  country?: string;
  description?: string;
  city_img_url?: string;
  image_url?: string;
};

export type Bookability = "bookable" | "comingSoon" | "notBookable";
export type PartnerType = "direct_partner" | "affiliate_link" | "organic";

export type Attraction = {
  id: string;
  city_id?: string;
  city_name?: string;
  name: string;
  description?: string;
  short_description?: string;
  image_url?: string;
  places_photo_url?: string;
  url?: string | null;
  affiliate_url?: string | null;
  duration_hours?: number | null;
  price?: number | string | null;
  currency?: string | null;
  price_per_person?: boolean | null;
  country?: string;
  area?: string;
  type?: string;
  category?: string;
  tags?: string;
  kids_friendly?: boolean;
  is_active?: boolean;
  price_tier?: string;
  partner_type?: PartnerType;
  bookability?: Bookability;
  operating_days?: string[];
  opening_hours?: Record<string, string> | null;
  closed_dates?: string[];
};

export type ExperienceType = { id: number; name: string };

export type User = {
  id?: number;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  email_verified?: boolean;
  created_at?: string;
};

export type GenerationStatus = "completed" | "partial" | "pending" | "failed";

export type ItineraryStop = {
  id: number;
  itinerary_id: number;
  experience_id: string;
  order_index: number;
  suggested_date?: string | null;
  suggested_time?: string | null;
  attraction: Attraction;
};

export type Itinerary = {
  id: number;
  name: string;
  destination?: string;
  city_name?: string;
  arrival_date?: string;
  arrival_time?: string;
  departure_date?: string;
  departure_time?: string;
  number_of_travelers?: number;
  traveling_with_kids?: string;
  budget?: string;
  special_requests?: string | null;
  dietary_restrictions?: string | null;
  email?: string;
  total_cost?: string | number;
  currency?: string;
  status?: string;
  generation_status?: GenerationStatus;
  generation_error?: string | null;
  generation_info?: {
    unmatched_special_requests?: string[];
    matched_special_requests?: string[];
    dietary_note?: string | null;
    message?: string | null;
  };
  experience_types?: ExperienceType[];
  attraction_types?: ExperienceType[];
  attraction_count?: number;
  attractions?: ItineraryStop[];
  created_at?: string;
};

export type BookingCustomerStatus =
  | "pending"
  | "payment_processing"
  | "failed"
  | "cancelled"
  | "awaiting_vendor"
  | "confirmed"
  | "completed"
  | "declined"
  | "expired";

export type Booking = {
  id: number;
  itinerary_id?: number | null;
  experience_id: string;
  booking_reference: string;
  status: "pending" | "payment_processing" | "paid" | "failed" | "cancelled";
  customer_status: BookingCustomerStatus;
  vendor_status?: string;
  amount_cents: number;
  currency: string;
  travelers_count: number;
  scheduled_date?: string;
  scheduled_time?: string;
  metadata?: { venue_name?: string; city?: string; price_per_person?: boolean; price_tier?: string };
  created_at?: string;
  payment_attempts?: { id: number; status: string; attempt_number?: number; created_at?: string }[];
};

export type PricePreview = {
  amount?: number;
  amount_cents?: number;
  currency?: string;
  can_book?: boolean;
  bookability?: Bookability;
  reason?: string;
  message?: string;
};

export type PaymentIntentResponse = {
  client_secret: string;
  payment_intent_id: string;
  publishable_key?: string;
  payment_attempt_id?: number;
  attempt_number?: number;
};
