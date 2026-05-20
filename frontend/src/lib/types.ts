export type Role = 'admin' | 'agent' | 'user';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  isVerified: boolean;
  agentProfile?: AgentProfile;
  createdAt: string;
  updatedAt: string;
}

export interface AgentProfile {
  licenseNumber?: string;
  agencyName?: string;
  bio?: string;
  avatarUrl?: string;
  totalListings?: number;
  closedDeals?: number;
  rating?: number;
  isPublic?: boolean;
}

export interface AgentLiveStats {
  totalListings: number;
  activeListings: number;
  closedDeals: number;
  rating: number;
}

export interface Review {
  _id: string;
  reviewer: { _id: string; fullName: string; agentProfile?: { avatarUrl?: string } };
  agent: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export type PropertyType =
  | 'apartment'
  | 'house'
  | 'office'
  | 'land'
  | 'commercial'
  | 'warehouse';

export type ListingType = 'sale' | 'rent';

export type PropertyStatus =
  | 'draft'
  | 'pending'
  | 'active'
  | 'reserved'
  | 'sold'
  | 'rented'
  | 'rejected'
  | 'archived';

export interface PropertyLocation {
  city: string;
  district?: string;
  khoroo?: string;
  address?: string;
  coordinates?: [number, number];
}

export interface PropertyImage {
  url: string;
  caption?: string;
  isCover?: boolean;
  order?: number;
}

export interface Property {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  propertyType: PropertyType;
  listingType: ListingType;
  status: PropertyStatus;
  price: number;
  currency: string;
  area?: number;
  rooms?: number;
  bathrooms?: number;
  floor?: number;
  totalFloors?: number;
  yearBuilt?: number;
  floorMaterial?: string;
  balcony?: boolean;
  garage?: boolean;
  windowType?: string;
  doorType?: string;
  paymentTerms?: string;
  windowCount?: number;
  constructionStatus?: string;
  hasElevator?: boolean;
  amenities: string[];
  location: PropertyLocation;
  images: PropertyImage[];
  agent: User | string;
  isFeatured: boolean;
  viewCount: number;
  inquiryCount: number;
  favoriteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export type LeadStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'viewing'
  | 'negotiation'
  | 'closed_won'
  | 'closed_lost';

export interface Lead {
  _id: string;
  fullName: string;
  email?: string;
  phone?: string;
  stage: LeadStage;
  agent: string;
  property?: Property | string;
  budget?: number;
  preference?: string;
  source?: string;
  nextFollowUpAt?: string;
  notes: { text: string; createdAt: string; author?: string }[];
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus = 'new' | 'open' | 'replied' | 'closed';

export interface Inquiry {
  _id: string;
  property: Property | string;
  agent: User | string;
  fullName: string;
  email?: string;
  phone?: string;
  message: string;
  status: InquiryStatus;
  response?: string;
  respondedAt?: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  body?: string;
  link?: string;
  type: string;
  read: boolean;
  createdAt: string;
}
