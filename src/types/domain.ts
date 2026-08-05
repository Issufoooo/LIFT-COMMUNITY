export type UserRole = "participant" | "staff" | "admin" | "super_admin";

export interface Organization {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  primaryColor?: string;
}

export interface Profile {
  id: string;
  organizationId: string;
  name: string;
  phone?: string;
  city?: string;
  avatarUrl?: string;
  stravaAthleteId?: string;
  points: number;
  xp: number;
  level: number;
  role: UserRole;
}

export type EventStatus = "draft" | "published" | "hidden" | "cancelled" | "completed";

export interface LiftEvent {
  id: string;
  organizationId: string;
  title: string;
  slug: string;
  description?: string;
  coverImageUrl?: string;
  locationName?: string;
  locationLat?: number;
  locationLng?: number;
  eventDate: string;
  capacity?: number;
  registeredCount?: number;
  priceEvent: number;
  priceEventTshirt?: number;
  status: EventStatus;
}

export type TicketType = "event" | "event_tshirt";
export type TshirtSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type PaymentStatus = "pending" | "paid" | "cancelled" | "expired" | "refunded";

export interface EventRegistration {
  id: string;
  organizationId: string;
  eventId: string;
  userId: string;
  ticketType: TicketType;
  tshirtSize?: TshirtSize;
  amount: number;
  paymentStatus: PaymentStatus;
  qrCode: string;
  checkedInAt?: string;
}

export interface Product {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string;
  category?: string;
}

export type DebitoPayMethod = "mpesa" | "emola";

export interface DebitoPayChargeRequest {
  organizationId: string;
  amount: number;
  method: DebitoPayMethod;
  phone: string;
  reference: string; // ID interno (order_id ou registration_id) para reconciliação
  description: string;
}

export interface DebitoPayChargeResponse {
  success: boolean;
  transactionId?: string;
  status: "pending" | "paid" | "failed";
  message?: string;
}
