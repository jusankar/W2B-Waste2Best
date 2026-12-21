import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bell, CheckCircle2, Search } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { SellerComparisonCard } from '../components/marketplace/SellerComparisonCard';
import { UnlockPaymentModal } from '../components/payment/UnlockPaymentModal';
import { useMarketplace } from '../hooks/useMarketplace';
import { findMatchingOffersForPart } from '../services/inventoryService';
import { MatchingSellerOffer } from '../types';
import { formatINR } from '../utils/formatters';

export const SellerResultsPage: React.FC = () => {
  const { selectedPartQuery, listings, unlocks, buyer, navigate } = useMarketplace();
  const [cityFilter, setCityFilter] = useState<string>('');
  const [unlockModalOffer, setUnlockModalOffer] = useState<MatchingSellerOffer | null>(null);
  const [checkedLater, setCheckedLater] = useState(false);

  const matchingOffers = useMemo(() => {
    if (!selectedPartQuery) return [];
    const base = findMatchingOffersForPart({
      listings,
      unlocks,
      buyerId: buyer?.id,
      partName: selectedPartQuery.partName,
      buyerItemName: selectedPartQuery.itemName,
      buyerBrand: selectedPartQuery.brand,
      buyerModel: selectedPartQuery.model,
      buyerCategory: selectedPartQuery.category,
    });
    if (!cityFilter) return base;
    return base.filter((o) =>
      o.listing.sellerSnapshot.city.toLowerCase().includes(cityFilter.toLowerCase())
    );
  }, [selectedPartQuery, listings, unlocks, buyer?.id, cityFilter]);

  const availableCities = useMemo(() => {
    if (!selectedPartQuery) return [];
    const base = findMatchingOffersForPart({
      listings,
      unlocks,
      buyerId: buyer?.id,
      partName: selectedPartQuery.partName,
      buyerItemName: selectedPartQuery.itemName,
      buyerBrand: selectedPartQuery.brand,
      buyerModel: selectedPartQuery.model,
      buyerCategory: selectedPartQuery.category,
    });
    return Array.from(new Set(base.map((o) => o.listing.sellerSnapshot.city))).sort();
  }, [selectedPartQuery, listings, unlocks, buyer?.id]);

  if (!selectedPartQuery) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <EmptyState
          icon={Search}
          tone="buyer"
          title="Select a spare part first"
          description="Scan your product or select a component from the Find Parts table to compare matching sellers."
          actionLabel="Go to Find Parts"
          onAction={() => navigate('find-parts', 'buyer')}
        />
      </div>
    );
  }

  const lowestPrice =
    matchingOffers.length > 0
      ? Math.min(...matchingOffers.map((o) => o.part.quotePrice))
      : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('find-parts', 'buyer')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Parts Table
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Sellers with {selectedPartQuery.partName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {selectedPartQuery.itemName ? `For ${selectedPartQuery.brand || ''} ${selectedPartQuery.itemName}` : 'Matching working inventory'}
            {' · '}
            <span className="font-semibold text-amber-800">
              {matchingOffers.length} Available
            </span>
            {lowestPrice !== null ? ` · Starting at ${formatINR(lowestPrice)}` : ''}
          </p>
        </div>

        {availableCities.length > 1 && (
          <div className="shrink-0">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
            >
              <option value="">All Cities ({availableCities.length})</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {matchingOffers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            No matching spare parts are currently available.
          </h2>
          <p className="text-sm text-slate-600">
            No sellers currently have a working {selectedPartQuery.partName} listed
            {cityFilter ? ` in ${cityFilter}` : ''}. You can check again later as new items are posted.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCheckedLater(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 text-xs font-semibold cursor-pointer"
            >
              {checkedLater ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Saved — Check Again Later
                </>
              ) : (
                <>
                  <Bell className="w-4 h-4" />
                  Check Again Later
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('find-parts', 'buyer')}
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
            >
              Back to Parts Table
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {matchingOffers.map((offer) => (
            <SellerComparisonCard
              key={`${offer.listing.id}_${offer.part.id}`}
              offer={offer}
              onUnlockClick={(o) => setUnlockModalOffer(o)}
            />
          ))}
        </div>
      )}

      <UnlockPaymentModal
        offer={unlockModalOffer}
        onClose={() => setUnlockModalOffer(null)}
      />
    </div>
  );
};
