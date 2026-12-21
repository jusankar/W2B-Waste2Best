import React, { useMemo, useState } from 'react';
import { Info, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { ItemMedia } from '../components/common/ItemMedia';
import { EmptyState } from '../components/common/EmptyState';
import { ItemScanner } from '../components/scanner/ItemScanner';
import { PartsAvailabilityTable } from '../components/buyer/PartsAvailabilityTable';
import { SellerComparisonCard } from '../components/marketplace/SellerComparisonCard';
import { UnlockPaymentModal } from '../components/payment/UnlockPaymentModal';
import { useMarketplace } from '../hooks/useMarketplace';
import {
  getUniqueMarketplaceMetadata,
  searchMarketplaceOffers,
} from '../services/inventoryService';
import { DetectedItemResult, MatchingSellerOffer, SearchFilters } from '../types';

export const SearchPartsPage: React.FC = () => {
  const {
    buyer,
    listings,
    unlocks,
    navigate,
    buyerDetectedItem,
    setBuyerDetectedItem,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'scan' | 'catalog'>('scan');
  const [unlockModalOffer, setUnlockModalOffer] = useState<MatchingSellerOffer | null>(null);

  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    brand: '',
    location: '',
    maxPrice: null,
    minYear: null,
    onlyAvailable: true,
  });

  const metadata = useMemo(() => getUniqueMarketplaceMetadata(listings), [listings]);

  const catalogOffers = useMemo(
    () =>
      searchMarketplaceOffers({
        listings,
        unlocks,
        buyerId: buyer?.id,
        filters,
      }),
    [listings, unlocks, buyer?.id, filters]
  );

  const handleDetectedForBuyer = (
    result: DetectedItemResult & { imageUrl: string; illustrationKey?: string }
  ) => {
    setBuyerDetectedItem({
      ...result,
      imageUrl: result.imageUrl,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Workspace Mode Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-700">
            I WANT · Buyer Discovery &amp; Compatibility
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Find Compatible Spare Parts
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Scan your broken product to check live seller inventory or search the catalog directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center p-1 bg-blue-100/80 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('scan')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'scan'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-blue-800 hover:text-blue-950'
              }`}
            >
              Scan My Item
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'catalog'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-blue-800 hover:text-blue-950'
              }`}
            >
              Manual Search &amp; Filters ({catalogOffers.length})
            </button>
          </div>
        </div>
      </div>

      {/* Buyer Profile Prompt Bar */}
      {!buyer ? (
        <div className="bg-white border border-blue-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-700">
            You can browse live demo inventory right away. Register as a buyer to save your contact unlocks across visits.
          </span>
          <button
            type="button"
            onClick={() => navigate('buyer-register', 'buyer')}
            className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Register Buyer Profile
          </button>
        </div>
      ) : (
        <div className="bg-white border border-blue-200 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-semibold text-blue-800">Buyer: </span>
            <span className="font-medium text-slate-900">{buyer.fullName}</span>
            <span className="text-slate-500">
              {' '}· {buyer.city}, {buyer.state} ({buyer.pinCode})
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Edit Buyer Profile
          </button>
        </div>
      )}

      {activeTab === 'scan' ? (
        <div className="space-y-6">
          {!buyerDetectedItem ? (
            <ItemScanner
              role="buyer"
              ctaLabel="Find Available Spare Parts"
              onDetected={handleDetectedForBuyer}
            />
          ) : (
            <div className="space-y-6">
              {/* Step 3: Detected Item Header Card (Editable) */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {buyerDetectedItem.source === 'gemini'
                        ? 'Identified via Gemini AI — select the component you need below'
                        : 'Demo Mode Identification — select the component you need below'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBuyerDetectedItem(null)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Scan Another Product
                  </button>
                </div>

                {buyerDetectedItem.confidenceNote && (
                  <div className="flex items-start gap-2 rounded-lg bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 text-xs text-blue-900">
                    <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>{buyerDetectedItem.confidenceNote}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-3">
                    <ItemMedia
                      imageUrl={buyerDetectedItem.imageUrl}
                      category={buyerDetectedItem.category}
                      alt={buyerDetectedItem.itemName}
                      className="w-full aspect-[4/3] rounded-xl border border-slate-200"
                    />
                  </div>

                  <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Category
                      </label>
                      <input
                        type="text"
                        value={buyerDetectedItem.category}
                        onChange={(e) =>
                          setBuyerDetectedItem({
                            ...buyerDetectedItem,
                            category: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Item Name
                      </label>
                      <input
                        type="text"
                        value={buyerDetectedItem.itemName}
                        onChange={(e) =>
                          setBuyerDetectedItem({
                            ...buyerDetectedItem,
                            itemName: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={buyerDetectedItem.brand}
                        onChange={(e) =>
                          setBuyerDetectedItem({
                            ...buyerDetectedItem,
                            brand: e.target.value,
                          })
                        }
                        placeholder="e.g., Kent"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Model &amp; Year
                      </label>
                      <input
                        type="text"
                        value={buyerDetectedItem.model}
                        onChange={(e) =>
                          setBuyerDetectedItem({
                            ...buyerDetectedItem,
                            model: e.target.value,
                          })
                        }
                        placeholder="e.g., Grand Plus"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 4: Parts Availability Table */}
              <PartsAvailabilityTable
                detectedParts={buyerDetectedItem.parts}
                itemContext={{
                  category: buyerDetectedItem.category,
                  itemName: buyerDetectedItem.itemName,
                  brand: buyerDetectedItem.brand,
                  model: buyerDetectedItem.model,
                }}
              />
            </div>
          )}
        </div>
      ) : (
        /* Direct Manual Search & Multi-Filter Catalog */
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <SlidersHorizontal className="w-4 h-4 text-blue-700" />
              <span>Search &amp; Filter Live Inventory</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                  placeholder="Search part, brand, model (e.g., Booster Motor, Kent)..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="all">All Categories</option>
                {metadata.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={filters.brand}
                onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="">All Brands</option>
                {metadata.brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="">All Cities</option>
                {metadata.locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={0}
                step={100}
                value={filters.maxPrice ?? ''}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    maxPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Max Price (₹)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                  <span>Min Mfg. Year:</span>
                  <input
                    type="number"
                    min={2000}
                    max={2027}
                    value={filters.minYear ?? ''}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        minYear: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    placeholder="e.g., 2020"
                    className="w-24 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-mono text-slate-900"
                  />
                </label>

                <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.onlyAvailable}
                    onChange={(e) =>
                      setFilters({ ...filters, onlyAvailable: e.target.checked })
                    }
                    className="w-4 h-4 rounded accent-blue-700"
                  />
                  <span>Working &amp; Available Only</span>
                </label>
              </div>

              <button
                type="button"
                onClick={() =>
                  setFilters({
                    query: '',
                    category: 'all',
                    brand: '',
                    location: '',
                    maxPrice: null,
                    minYear: null,
                    onlyAvailable: true,
                  })
                }
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {catalogOffers.length === 0 ? (
            <EmptyState
              icon={Search}
              tone="buyer"
              title="No matching spare parts are currently available."
              description="Try clearing a brand or price filter, or check again later as new sellers list parts daily."
              actionLabel="Reset Search Filters"
              onAction={() =>
                setFilters({
                  query: '',
                  category: 'all',
                  brand: '',
                  location: '',
                  maxPrice: null,
                  minYear: null,
                  onlyAvailable: true,
                })
              }
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {catalogOffers.map((offer) => (
                <SellerComparisonCard
                  key={`${offer.listing.id}_${offer.part.id}`}
                  offer={offer}
                  onUnlockClick={(o) => setUnlockModalOffer(o)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <UnlockPaymentModal
        offer={unlockModalOffer}
        onClose={() => setUnlockModalOffer(null)}
      />
    </div>
  );
};
