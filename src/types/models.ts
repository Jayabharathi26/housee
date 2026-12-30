export type UserRole = 'tenant' | 'owner';

export type PropertyType =
  | 'Apartment'
  | 'Independent House'
  | 'Villa'
  | 'Studio'
  | 'PG';

export type FurnishingStatus =
  | 'Fully Furnished'
  | 'Semi Furnished'
  | 'Unfurnished';

export type PreferredTenantType =
  | 'Family'
  | 'Bachelors'
  | 'Working Professionals'
  | 'Students'
  | 'Anyone';

export type ListingStatus = 'active' | 'draft' | 'rented' | 'inactive';

export type AvailabilityStatus = 'Available Now' | 'Available Soon';

export type EnquiryStatus =
  | 'pending'
  | 'responded'
  | 'visit_requested'
  | 'visit_confirmed'
  | 'accepted'
  | 'rejected'
  | 'closed';

export type VisitStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'rescheduled'
  | 'completed'
  | 'cancelled';

export type NotificationType =
  | 'enquiry_submitted'
  | 'owner_response'
  | 'visit_requested'
  | 'visit_confirmed'
  | 'visit_rejected'
  | 'visit_rescheduled'
  | 'new_message'
  | 'listing_status'
  | 'recommendation';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string; // Demo local auth only — production uses hashed backend auth
  role: UserRole;
  profileImage?: string;
  preferredLocation?: string;
  address?: string;
  isVerified?: boolean;
  createdAt: string;
}

export interface NearbyFacility {
  category: 'School' | 'Hospital' | 'Transit' | 'Shopping';
  name: string;
  distance: string;
}

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  houseRules?: string;
  additionalInfo?: string;
  contactPreference?: 'Phone & Chat' | 'Chat Only' | 'Phone Only';
  propertyType: PropertyType;
  bhk: number; // 0 for Studio, 1..5+ for BHK
  bathrooms: number;
  area: number; // sq.ft.
  floor: number;
  totalFloors: number;
  country: string;
  state: string;
  city: string;
  locality: string;
  address: string;
  pincode: string;
  landmark?: string;
  rent: number;
  deposit: number;
  maintenance: number;
  minRentalPeriodMonths?: number;
  furnishing: FurnishingStatus;
  amenities: string[];
  images: string[]; // asset keys (e.g. 'chennai-apt') or local/picked URIs
  coverImage: string;
  availabilityDate: string;
  availabilityStatus: AvailabilityStatus;
  preferredTenantType: PreferredTenantType;
  gatedCommunity?: boolean;
  petFriendly?: boolean;
  familyPreferred?: boolean;
  bachelorFriendly?: boolean;
  listingStatus: ListingStatus;
  popularity: number;
  nearbyFacilities?: NearbyFacility[];
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  propertyId: string;
  tenantId: string;
  ownerId: string;
  tenantName: string;
  tenantPhone: string;
  tenantEmail: string;
  message: string;
  ownerResponse?: string;
  moveInDate: string;
  occupants: number;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Visit {
  id: string;
  propertyId: string;
  tenantId: string;
  ownerId: string;
  requestedDate: string; // YYYY-MM-DD
  requestedTime: string; // e.g., '10:00 AM'
  confirmedDate?: string;
  confirmedTime?: string;
  status: VisitStatus;
  message?: string;
  ownerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  propertyId: string;
  content: string;
  timestamp: string;
  readStatus: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  relatedId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  tenantId: string;
  propertyId: string;
  createdAt: string;
}

export type SortOption =
  | 'recommended'
  | 'price_asc'
  | 'price_desc'
  | 'recent'
  | 'popularity';

export interface PropertyFilters {
  query: string;
  city: string;
  locality: string;
  minRent: number;
  maxRent: number;
  propertyTypes: PropertyType[];
  bhkList: number[]; // 0=Studio, 1..4, 5=5+
  furnishingList: FurnishingStatus[];
  availability: AvailabilityStatus[];
  amenities: string[];
  familyPreferred: boolean;
  bachelorFriendly: boolean;
  gatedCommunity: boolean;
  sortBy: SortOption;
}

export interface NotificationPreferences {
  enquiries: boolean;
  visits: boolean;
  messages: boolean;
  recommendations: boolean;
  pushEnabled: boolean;
}

export interface AppSettings {
  language: 'English' | 'Tamil' | 'Hindi' | 'Telugu' | 'Kannada';
  locationPermission: boolean;
  notifications: NotificationPreferences;
  rememberLogin: boolean;
}

export interface AppState {
  hasCompletedOnboarding: boolean;
  selectedRole: UserRole | null;
  currentUserId: string | null;
  users: User[];
  properties: Property[];
  enquiries: Enquiry[];
  visits: Visit[];
  messages: Message[];
  notifications: NotificationItem[];
  wishlist: WishlistItem[];
  recentSearches: string[];
  selectedCity: string;
  settings: AppSettings;
}

export const ALL_AMENITIES = [
  'Parking',
  'Lift',
  'Security',
  'Power Backup',
  'Water Supply',
  'Balcony',
  'Gym',
  'Swimming Pool',
  'Air Conditioning',
  'Internet',
  'Modular Kitchen',
  'Gated Community',
  'Pet Friendly',
] as const;

export const PROPERTY_TYPES: PropertyType[] = [
  'Apartment',
  'Independent House',
  'Villa',
  'Studio',
  'PG',
];

export const INDIAN_CITIES = [
  'All Cities',
  'Chennai',
  'Coimbatore',
  'Bengaluru',
  'Hyderabad',
  'Mumbai',
] as const;

export const CITY_LOCALITIES: Record<string, string[]> = {
  Chennai: ['Adyar', 'Velachery', 'ECR', 'OMR', 'Anna Nagar', 'T. Nagar'],
  Coimbatore: ['RS Puram', 'Peelamedu', 'Gandhipuram', 'Saibaba Colony', 'Race Course'],
  Bengaluru: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout', 'Jayanagar'],
  Hyderabad: ['Gachibowli', 'Jubilee Hills', 'Banjara Hills', 'HITEC City', 'Madhapur'],
  Mumbai: ['Bandra West', 'Powai', 'Andheri West', 'Lower Parel', 'Juhu'],
};

export const VISIT_TIME_SLOTS = [
  '09:30 AM',
  '11:00 AM',
  '12:30 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
];
