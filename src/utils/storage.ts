import { Buyer, ContactUnlock, Listing, Payment, Seller } from '../types';
import { DEMO_LISTINGS } from '../data/demoListings';

const STORAGE_KEYS = {
  VERSION: 'w2b_store_version',
  LISTINGS: 'w2b_listings',
  SELLER: 'w2b_seller_profile',
  BUYER: 'w2b_buyer_profile',
  UNLOCKS: 'w2b_contact_unlocks',
  PAYMENTS: 'w2b_payments',
} as const;

const CURRENT_STORE_VERSION = '1.0';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function initializeStore(): void {
  if (typeof window === 'undefined') return;
  const version = localStorage.getItem(STORAGE_KEYS.VERSION);
  const existingListings = localStorage.getItem(STORAGE_KEYS.LISTINGS);

  if (!version || !existingListings) {
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_STORE_VERSION);
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(DEMO_LISTINGS));
    if (!localStorage.getItem(STORAGE_KEYS.UNLOCKS)) {
      localStorage.setItem(STORAGE_KEYS.UNLOCKS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
    }
  }
}

export function loadListings(): Listing[] {
  initializeStore();
  return safeParse<Listing[]>(localStorage.getItem(STORAGE_KEYS.LISTINGS), DEMO_LISTINGS);
}

export function saveListings(listings: Listing[]): void {
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
}

export function loadSellerProfile(): Seller | null {
  return safeParse<Seller | null>(localStorage.getItem(STORAGE_KEYS.SELLER), null);
}

export function saveSellerProfile(seller: Seller | null): void {
  if (!seller) {
    localStorage.removeItem(STORAGE_KEYS.SELLER);
  } else {
    localStorage.setItem(STORAGE_KEYS.SELLER, JSON.stringify(seller));
  }
}

export function loadBuyerProfile(): Buyer | null {
  return safeParse<Buyer | null>(localStorage.getItem(STORAGE_KEYS.BUYER), null);
}

export function saveBuyerProfile(buyer: Buyer | null): void {
  if (!buyer) {
    localStorage.removeItem(STORAGE_KEYS.BUYER);
  } else {
    localStorage.setItem(STORAGE_KEYS.BUYER, JSON.stringify(buyer));
  }
}

export function loadUnlocks(): ContactUnlock[] {
  return safeParse<ContactUnlock[]>(localStorage.getItem(STORAGE_KEYS.UNLOCKS), []);
}

export function saveUnlocks(unlocks: ContactUnlock[]): void {
  localStorage.setItem(STORAGE_KEYS.UNLOCKS, JSON.stringify(unlocks));
}

export function loadPayments(): Payment[] {
  return safeParse<Payment[]>(localStorage.getItem(STORAGE_KEYS.PAYMENTS), []);
}

export function savePayments(payments: Payment[]): void {
  localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
}

export function resetAllDemoData(): {
  listings: Listing[];
  unlocks: ContactUnlock[];
  payments: Payment[];
} {
  localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_STORE_VERSION);
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(DEMO_LISTINGS));
  localStorage.setItem(STORAGE_KEYS.UNLOCKS, JSON.stringify([]));
  localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
  return {
    listings: DEMO_LISTINGS,
    unlocks: [],
    payments: [],
  };
}
