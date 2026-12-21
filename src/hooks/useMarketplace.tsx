import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppMode,
  AppPage,
  Buyer,
  ContactUnlock,
  DetectedItemResult,
  Listing,
  Part,
  Payment,
  Seller,
} from '../types';
import {
  loadBuyerProfile,
  loadListings,
  loadPayments,
  loadSellerProfile,
  loadUnlocks,
  resetAllDemoData,
  saveBuyerProfile,
  saveListings,
  savePayments,
  saveSellerProfile,
  saveUnlocks,
} from '../utils/storage';
import { fetchAiStatus } from '../services/geminiService';
import { processDemoContactUnlock } from '../services/paymentService';
import { createId } from '../utils/formatters';

interface SelectedPartSearchContext {
  partName: string;
  itemName?: string;
  brand?: string;
  model?: string;
  category?: string;
}

interface MarketplaceContextValue {
  mode: AppMode;
  page: AppPage;
  navigate: (page: AppPage, nextMode?: AppMode) => void;
  setMode: (mode: AppMode) => void;

  aiConfigured: boolean;
  aiModel: string;

  seller: Seller | null;
  buyer: Buyer | null;
  listings: Listing[];
  unlocks: ContactUnlock[];
  payments: Payment[];

  registerSeller: (data: Omit<Seller, 'id' | 'registeredAt'>) => Seller;
  registerBuyer: (data: Omit<Buyer, 'id' | 'registeredAt'>) => Buyer;

  addListing: (listing: Omit<Listing, 'id' | 'createdAt' | 'updatedAt' | 'source'>) => Listing;
  updateListing: (listingId: string, updater: (prev: Listing) => Listing) => void;
  togglePartAvailability: (listingId: string, partId: string) => void;
  deleteListing: (listingId: string) => void;

  unlockSellerContact: (params: {
    listing: Listing;
    part: Part;
    method: 'DEMO_UPI' | 'DEMO_CARD';
  }) => { payment: Payment; unlock: ContactUnlock };

  isPartUnlocked: (listingId: string, partId: string) => boolean;

  buyerDetectedItem: (DetectedItemResult & { imageUrl?: string }) | null;
  setBuyerDetectedItem: (item: (DetectedItemResult & { imageUrl?: string }) | null) => void;

  selectedPartQuery: SelectedPartSearchContext | null;
  openPartSellers: (ctx: SelectedPartSearchContext) => void;

  resetDemoStore: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppMode>('neutral');
  const [page, setPage] = useState<AppPage>('home');
  const [aiConfigured, setAiConfigured] = useState<boolean>(false);
  const [aiModel, setAiModel] = useState<string>('gemini-helium');

  const [seller, setSeller] = useState<Seller | null>(() => loadSellerProfile());
  const [buyer, setBuyer] = useState<Buyer | null>(() => loadBuyerProfile());
  const [listings, setListings] = useState<Listing[]>(() => loadListings());
  const [unlocks, setUnlocks] = useState<ContactUnlock[]>(() => loadUnlocks());
  const [payments, setPayments] = useState<Payment[]>(() => loadPayments());

  const [buyerDetectedItem, setBuyerDetectedItem] = useState<
    (DetectedItemResult & { imageUrl?: string }) | null
  >(null);
  const [selectedPartQuery, setSelectedPartQuery] = useState<SelectedPartSearchContext | null>(null);

  useEffect(() => {
    fetchAiStatus().then((status) => {
      setAiConfigured(status.aiConfigured);
      setAiModel(status.model);
    });
  }, []);

  const navigate = useCallback((nextPage: AppPage, nextMode?: AppMode) => {
    if (nextMode) {
      setMode(nextMode);
    } else if (
      nextPage === 'seller-register' ||
      nextPage === 'seller-dashboard' ||
      nextPage === 'add-item' ||
      nextPage === 'seller-listings'
    ) {
      setMode('seller');
    } else if (
      nextPage === 'buyer-register' ||
      nextPage === 'buyer-dashboard' ||
      nextPage === 'find-parts' ||
      nextPage === 'seller-results'
    ) {
      setMode('buyer');
    } else if (nextPage === 'home') {
      setMode('neutral');
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const registerSeller = useCallback((data: Omit<Seller, 'id' | 'registeredAt'>): Seller => {
    const existing = loadSellerProfile();
    const record: Seller = {
      ...data,
      id: existing?.id || createId('sel'),
      registeredAt: existing?.registeredAt || new Date().toISOString(),
    };
    saveSellerProfile(record);
    setSeller(record);
    return record;
  }, []);

  const registerBuyer = useCallback((data: Omit<Buyer, 'id' | 'registeredAt'>): Buyer => {
    const existing = loadBuyerProfile();
    const record: Buyer = {
      ...data,
      id: existing?.id || createId('buy'),
      registeredAt: existing?.registeredAt || new Date().toISOString(),
    };
    saveBuyerProfile(record);
    setBuyer(record);
    return record;
  }, []);

  const addListing = useCallback(
    (payload: Omit<Listing, 'id' | 'createdAt' | 'updatedAt' | 'source'>): Listing => {
      const now = new Date().toISOString();
      const newListing: Listing = {
        ...payload,
        id: createId('lst'),
        createdAt: now,
        updatedAt: now,
        source: 'user',
      };
      setListings((prev) => {
        const updated = [newListing, ...prev];
        saveListings(updated);
        return updated;
      });
      return newListing;
    },
    []
  );

  const updateListing = useCallback((listingId: string, updater: (prev: Listing) => Listing) => {
    setListings((prev) => {
      const updated = prev.map((l) =>
        l.id === listingId ? { ...updater(l), updatedAt: new Date().toISOString() } : l
      );
      saveListings(updated);
      return updated;
    });
  }, []);

  const togglePartAvailability = useCallback((listingId: string, partId: string) => {
    setListings((prev) => {
      const updated = prev.map((l) => {
        if (l.id !== listingId) return l;
        return {
          ...l,
          updatedAt: new Date().toISOString(),
          parts: l.parts.map((p) => {
            if (p.id !== partId) return p;
            const nextAvailable = !p.availableToSell;
            return {
              ...p,
              availableToSell: nextAvailable,
              workingCondition:
                nextAvailable && p.workingCondition === 'No' ? 'Yes' : p.workingCondition,
            };
          }),
        };
      });
      saveListings(updated);
      return updated;
    });
  }, []);

  const deleteListing = useCallback((listingId: string) => {
    setListings((prev) => {
      const updated = prev.filter((l) => l.id !== listingId);
      saveListings(updated);
      return updated;
    });
  }, []);

  const unlockSellerContact = useCallback(
    ({
      listing,
      part,
      method,
    }: {
      listing: Listing;
      part: Part;
      method: 'DEMO_UPI' | 'DEMO_CARD';
    }) => {
      const activeBuyerId = buyer?.id || 'buy_guest';
      const existingUnlock = unlocks.find(
        (u) => u.listingId === listing.id && u.partId === part.id && u.buyerId === activeBuyerId
      );
      if (existingUnlock) {
        const existingPay = payments.find((p) => p.id === existingUnlock.paymentId);
        if (existingPay) {
          return { payment: existingPay, unlock: existingUnlock };
        }
      }

      const result = processDemoContactUnlock({
        buyerId: activeBuyerId,
        listing,
        part,
        method,
      });

      setPayments((prev) => {
        const updated = [result.payment, ...prev];
        savePayments(updated);
        return updated;
      });
      setUnlocks((prev) => {
        const updated = [result.unlock, ...prev];
        saveUnlocks(updated);
        return updated;
      });

      return result;
    },
    [buyer, payments, unlocks]
  );

  const isPartUnlocked = useCallback(
    (listingId: string, partId: string) => {
      const activeBuyerId = buyer?.id || 'buy_guest';
      return unlocks.some(
        (u) => u.listingId === listingId && u.partId === partId && u.buyerId === activeBuyerId
      );
    },
    [buyer, unlocks]
  );

  const openPartSellers = useCallback(
    (ctx: SelectedPartSearchContext) => {
      setSelectedPartQuery(ctx);
      navigate('seller-results', 'buyer');
    },
    [navigate]
  );

  const resetDemoStore = useCallback(() => {
    const fresh = resetAllDemoData();
    setListings(fresh.listings);
    setUnlocks(fresh.unlocks);
    setPayments(fresh.payments);
  }, []);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      mode,
      page,
      navigate,
      setMode,
      aiConfigured,
      aiModel,
      seller,
      buyer,
      listings,
      unlocks,
      payments,
      registerSeller,
      registerBuyer,
      addListing,
      updateListing,
      togglePartAvailability,
      deleteListing,
      unlockSellerContact,
      isPartUnlocked,
      buyerDetectedItem,
      setBuyerDetectedItem,
      selectedPartQuery,
      openPartSellers,
      resetDemoStore,
    }),
    [
      mode,
      page,
      navigate,
      aiConfigured,
      aiModel,
      seller,
      buyer,
      listings,
      unlocks,
      payments,
      registerSeller,
      registerBuyer,
      addListing,
      updateListing,
      togglePartAvailability,
      deleteListing,
      unlockSellerContact,
      isPartUnlocked,
      buyerDetectedItem,
      selectedPartQuery,
      openPartSellers,
      resetDemoStore,
    ]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
};

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
