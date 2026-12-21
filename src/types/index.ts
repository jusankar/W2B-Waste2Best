export type AppMode = 'neutral' | 'seller' | 'buyer';

export type AppPage =
  | 'home'
  | 'seller-register'
  | 'seller-dashboard'
  | 'add-item'
  | 'seller-listings'
  | 'buyer-register'
  | 'buyer-dashboard'
  | 'find-parts'
  | 'seller-results'
  | 'activity'
  | 'profile';

export type WorkingCondition = 'Yes' | 'No' | 'Unknown';

export interface UserLocation {
  address: string;
  neighborhood?: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface Seller extends UserLocation {
  id: string;
  fullName: string;
  mobile: string; // +91 XXXXX XXXXX
  registeredAt: string;
}

export interface Buyer extends UserLocation {
  id: string;
  fullName: string;
  mobile: string;
  registeredAt: string;
}

export interface Item {
  id: string;
  category: string;
  itemName: string;
  brand: string;
  model: string;
  manufacturingYear: number | null;
  description: string;
  imageUrl: string;
  imageType?: 'photo' | 'illustration';
  illustrationKey?: string;
}

export interface Part {
  id: string;
  name: string;
  workingCondition: WorkingCondition;
  availableToSell: boolean;
  estimatedPrice: number;
  quotePrice: number;
  specificationNote?: string;
}

export interface Listing {
  id: string;
  sellerId: string;
  sellerSnapshot: {
    fullName: string;
    mobile: string;
    address: string;
    neighborhood: string;
    city: string;
    state: string;
    pinCode: string;
  };
  item: Item;
  parts: Part[];
  createdAt: string;
  updatedAt: string;
  source: 'demo' | 'user';
}

export interface Payment {
  id: string;
  buyerId: string;
  listingId: string;
  partId: string;
  partName: string;
  partQuotePrice: number;
  unlockFee: number;
  currency: 'INR';
  method: 'DEMO_UPI' | 'DEMO_CARD';
  status: 'SUCCESS';
  isDemoPayment: true;
  createdAt: string;
}

export interface ContactUnlock {
  id: string;
  buyerId: string;
  listingId: string;
  partId: string;
  sellerId: string;
  paymentId: string;
  unlockedAt: string;
}

export interface DetectedPartSuggestion {
  name: string;
  estimatedPriceInr: number;
  specificationNote?: string;
}

export interface DetectedItemResult {
  category: string;
  itemName: string;
  brand: string;
  model: string;
  manufacturingYear: number | null;
  confidenceNote: string;
  source: 'gemini' | 'demo';
  modelUsed?: string;
  parts: DetectedPartSuggestion[];
}

export interface SamplePreset {
  id: string;
  category: string;
  itemName: string;
  brand: string;
  model: string;
  manufacturingYear: number;
  description: string;
  imageUrl: string;
  illustrationKey: string;
  parts: DetectedPartSuggestion[];
}

export interface CategoryDefinition {
  id: string;
  name: string;
  tagline: string;
  imageUrl: string;
  sampleItems: Array<{
    name: string;
    parts: string[];
  }>;
}

export type CompatibilityStatus = 'exact' | 'brand-match' | 'needs-verification';

export interface MatchingSellerOffer {
  listing: Listing;
  part: Part;
  compatibility: CompatibilityStatus;
  compatibilityLabel: string;
  unlockFee: number;
  isUnlocked: boolean;
  unlockRecord?: ContactUnlock;
}

export interface SearchFilters {
  query: string;
  category: string;
  brand: string;
  location: string;
  maxPrice: number | null;
  minYear: number | null;
  onlyAvailable: boolean;
}
