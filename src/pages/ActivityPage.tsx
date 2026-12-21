import React from 'react';
import { MapPin, Phone, Receipt, Unlock } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { useMarketplace } from '../hooks/useMarketplace';
import { formatDateShort, formatINR } from '../utils/formatters';

export const ActivityPage: React.FC = () => {
  const { unlocks, payments, listings, seller, navigate } = useMarketplace();

  const myUserListings = listings.filter(
    (l) => l.source === 'user' || (seller && l.sellerId === seller.id)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          My Activity
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access your unlocked seller contacts, demo payment receipts, and published items.
        </p>
      </div>

      {/* Unlocked Contacts Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Unlocked Seller Contacts ({unlocks.length})
          </h2>
          <button
            type="button"
            onClick={() => navigate('find-parts', 'buyer')}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Find More Parts →
          </button>
        </div>

        {unlocks.length === 0 ? (
          <EmptyState
            icon={Unlock}
            tone="buyer"
            title="No unlocked contacts yet"
            description="When you unlock a seller's contact via the 1% demo fee, their full +91 number and street address stay permanently saved here."
            actionLabel="Browse Available Parts"
            onAction={() => navigate('find-parts', 'buyer')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unlocks.map((unlock) => {
              const listing = listings.find((l) => l.id === unlock.listingId);
              const part = listing?.parts.find((p) => p.id === unlock.partId);
              const payment = payments.find((p) => p.id === unlock.paymentId);

              if (!listing || !part) return null;

              return (
                <div
                  key={unlock.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        Unlocked {formatDateShort(unlock.unlockedAt)}
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                        {part.name} · {listing.item.brand} {listing.item.itemName}
                      </h3>
                    </div>
                    <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {formatINR(part.quotePrice)}
                    </div>
                  </div>

                  <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2 text-xs">
                    <div className="font-semibold text-slate-900">
                      Seller: {listing.sellerSnapshot.fullName}
                    </div>
                    <div className="flex items-center gap-2 font-mono font-bold text-emerald-800">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{listing.sellerSnapshot.mobile}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-500" />
                      <span>
                        {listing.sellerSnapshot.address}, {listing.sellerSnapshot.city},{' '}
                        {listing.sellerSnapshot.state} – {listing.sellerSnapshot.pinCode}
                      </span>
                    </div>
                  </div>

                  {payment && (
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5" />
                        DEMO PAYMENT ({payment.method.replace('DEMO_', '')})
                      </span>
                      <span className="font-mono tabular-nums">
                        Unlock Fee Paid: {formatINR(payment.unlockFee)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Seller Summary Section */}
      <section className="pt-4 border-t border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            My Published Seller Items ({myUserListings.length})
          </h2>
          <button
            type="button"
            onClick={() => navigate('seller-dashboard', 'seller')}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            Manage in Seller Dashboard →
          </button>
        </div>
        <p className="text-sm text-slate-600">
          {myUserListings.length > 0
            ? `You have ${myUserListings.length} custom item listing(s) stored in LocalStorage.`
            : 'No custom seller items published yet. Listing spare parts is completely free.'}
        </p>
      </section>
    </div>
  );
};
