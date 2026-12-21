import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  Recycle,
  Trash2,
  XCircle,
} from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { ItemMedia } from '../components/common/ItemMedia';
import { PartsEditorTable } from '../components/seller/PartsEditorTable';
import { useMarketplace } from '../hooks/useMarketplace';
import { isPartAvailableForSale } from '../services/inventoryService';
import { Listing } from '../types';
import { formatDateShort, formatINR } from '../utils/formatters';

export const SellerDashboardPage: React.FC = () => {
  const { seller, listings, navigate, togglePartAvailability, deleteListing, updateListing } =
    useMarketplace();

  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [editingListingId, setEditingListingId] = useState<string | null>(null);

  const myListings = seller
    ? listings.filter((l) => l.sellerId === seller.id || l.source === 'user')
    : listings.filter((l) => l.source === 'user');

  const activeList = scope === 'mine' ? myListings : listings;

  const totalItems = activeList.length;
  const totalAvailableParts = activeList.reduce(
    (sum, lst) => sum + lst.parts.filter(isPartAvailableForSale).length,
    0
  );
  const totalUnavailableParts = activeList.reduce(
    (sum, lst) => sum + lst.parts.filter((p) => !isPartAvailableForSale(p)).length,
    0
  );

  const editingListing: Listing | undefined = listings.find((l) => l.id === editingListingId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-emerald-700">
            I HAVE · Seller Workspace · Free Registration – No Listing Charges
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {seller ? `Welcome, ${seller.fullName}` : 'Seller Inventory & Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your spare-part listings, update part availability, or scan another item.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center p-1 bg-emerald-100/70 rounded-lg">
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'mine'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-emerald-800 hover:text-emerald-950'
              }`}
            >
              My Listings ({myListings.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'all'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-emerald-800 hover:text-emerald-950'
              }`}
            >
              All Demo + Mine ({listings.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate(seller ? 'add-item' : 'seller-register', 'seller')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Item
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-emerald-200/80 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-600">Total Items Listed</div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {totalItems}
          </div>
          <div className="mt-1 text-xs text-slate-500">Appliances, vehicles &amp; devices</div>
        </div>

        <div className="bg-white border border-emerald-200/80 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-600">Total Available Parts</div>
          <div className="mt-2 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            {totalAvailableParts}
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            Working = Yes · Visible to buyers
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-600">Parts Sold / Unavailable</div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-700 tabular-nums">
            {totalUnavailableParts}
          </div>
          <div className="mt-1 text-xs text-slate-500">Hidden from buyer search</div>
        </div>
      </div>

      {/* Inline Edit Modal / Panel */}
      {editingListing && (
        <div className="bg-white border-2 border-emerald-600 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Editing: {editingListing.item.brand} {editingListing.item.itemName}
              </h2>
              <p className="text-xs text-slate-600">
                Changes save immediately and update live buyer search availability.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingListingId(null)}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Done Editing
            </button>
          </div>

          <PartsEditorTable
            parts={editingListing.parts}
            itemMeta={{
              category: editingListing.item.category,
              itemName: editingListing.item.itemName,
              brand: editingListing.item.brand,
              model: editingListing.item.model,
              manufacturingYear: editingListing.item.manufacturingYear,
            }}
            onChange={(nextParts) =>
              updateListing(editingListing.id, (prev) => ({ ...prev, parts: nextParts }))
            }
          />
        </div>
      )}

      {/* Listings Feed */}
      {activeList.length === 0 ? (
        <EmptyState
          icon={Recycle}
          tone="seller"
          title="You haven't listed any items yet"
          description="Register for free, upload an image or pick the RO Water Purifier preset, and list working spare parts in under a minute."
          actionLabel={seller ? 'Scan & List Your First Item' : 'Register Free as Seller'}
          onAction={() => navigate(seller ? 'add-item' : 'seller-register', 'seller')}
        />
      ) : (
        <div className="space-y-4">
          {activeList.map((listing) => {
            const availCount = listing.parts.filter(isPartAvailableForSale).length;
            return (
              <div
                key={listing.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-100">
                    <ItemMedia
                      imageUrl={listing.item.imageUrl}
                      illustrationKey={listing.item.illustrationKey}
                      category={listing.item.category}
                      alt={`${listing.item.brand} ${listing.item.itemName}`}
                      className="w-full h-48 lg:h-full min-h-[180px]"
                    />
                  </div>

                  <div className="lg:col-span-9 p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500">
                          {listing.item.category}
                          {listing.item.manufacturingYear
                            ? ` · ${listing.item.manufacturingYear}`
                            : ''}
                          {' · '}Listed {formatDateShort(listing.createdAt)}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                          {listing.item.brand ? `${listing.item.brand} ` : ''}
                          {listing.item.itemName}
                          {listing.item.model ? ` (${listing.item.model})` : ''}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">
                          Seller: {listing.sellerSnapshot.fullName} · {listing.sellerSnapshot.city},{' '}
                          {listing.sellerSnapshot.state}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingListingId((curr) =>
                              curr === listing.id ? null : listing.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit Parts
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteListing(listing.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>

                    {listing.item.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {listing.item.description}
                      </p>
                    )}

                    {/* Quick Part Availability Toggle Chips */}
                    <div className="pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs text-slate-600 mb-2.5">
                        <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-emerald-700" />
                          {availCount} of {listing.parts.length} parts available to buyers
                        </span>
                        <span className="text-slate-500">Click a part to toggle availability</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                        {listing.parts.map((part) => {
                          const live = isPartAvailableForSale(part);
                          return (
                            <button
                              key={part.id}
                              type="button"
                              onClick={() => togglePartAvailability(listing.id, part.id)}
                              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                live
                                  ? 'border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-slate-900'
                                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-500'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                {live ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                )}
                                <span className="truncate font-medium">{part.name}</span>
                              </div>
                              <span className="font-mono font-semibold tabular-nums shrink-0">
                                {formatINR(part.quotePrice)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
