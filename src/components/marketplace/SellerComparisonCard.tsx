import React from 'react';
import {
  CheckCircle2,
  Lock,
  MapPin,
  Phone,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { MatchingSellerOffer } from '../../types';
import {
  formatINR,
  formatPartialLocation,
  maskIndianPhone,
} from '../../utils/formatters';
import { ItemMedia } from '../common/ItemMedia';

interface SellerComparisonCardProps {
  offer: MatchingSellerOffer;
  onUnlockClick: (offer: MatchingSellerOffer) => void;
}

export const SellerComparisonCard: React.FC<SellerComparisonCardProps> = ({
  offer,
  onUnlockClick,
}) => {
  const { listing, part, compatibility, compatibilityLabel, unlockFee, isUnlocked } = offer;

  const partialLocation = formatPartialLocation(
    listing.sellerSnapshot.neighborhood,
    listing.sellerSnapshot.city
  );
  const displayPhone = isUnlocked
    ? listing.sellerSnapshot.mobile
    : maskIndianPhone(listing.sellerSnapshot.mobile);

  const displayAddress = isUnlocked
    ? `${listing.sellerSnapshot.address}, ${listing.sellerSnapshot.city}, ${listing.sellerSnapshot.state} - ${listing.sellerSnapshot.pinCode}`
    : `${partialLocation} (Full address unlocks after 1% fee)`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-blue-300 transition-colors">
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-slate-100">
            <ItemMedia
              imageUrl={listing.item.imageUrl}
              illustrationKey={listing.item.illustrationKey}
              category={listing.item.category}
              alt={`${listing.item.brand} ${listing.item.itemName}`}
              className="w-full h-44 sm:h-full min-h-[160px]"
            />
          </div>

          <div className="sm:col-span-8 p-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">
                    {listing.item.category} · {listing.item.itemName}
                    {listing.item.manufacturingYear ? ` · ${listing.item.manufacturingYear}` : ''}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                    {part.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    From {listing.item.brand || 'Unbranded'}{' '}
                    {listing.item.model ? `· ${listing.item.model}` : ''}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-500">Seller Quote</div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                    {formatINR(part.quotePrice)}
                  </div>
                </div>
              </div>

              {part.specificationNote && (
                <p className="mt-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                  {part.specificationNote}
                </p>
              )}

              {/* Compatibility Status */}
              <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
                {compatibility === 'exact' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-800">{compatibilityLabel}</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="text-amber-800">{compatibilityLabel}</span>
                  </>
                )}
              </div>
            </div>

            {/* Seller Info & Privacy Protection */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <span className="text-slate-500">Seller: </span>
                <span className="font-semibold text-slate-900">{listing.sellerSnapshot.fullName}</span>
                <span className="text-slate-500"> · Condition: </span>
                <span className="font-semibold text-emerald-700">Working</span>
              </div>

              <div className="flex items-center gap-1.5 sm:justify-end">
                <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {displayPhone}
                </span>
              </div>

              <div className="sm:col-span-2 flex items-start gap-1.5 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                <span>{displayAddress}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        {isUnlocked ? (
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <Unlock className="w-4 h-4" />
              <span>Contact Unlocked · Paid {formatINR(unlockFee)} (Demo)</span>
            </div>
            <a
              href={`tel:${listing.sellerSnapshot.mobile.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5" />
              Call {listing.sellerSnapshot.mobile}
            </a>
          </div>
        ) : (
          <>
            <div className="text-xs text-slate-600">
              1% Unlock Fee:{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatINR(unlockFee)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onUnlockClick(offer)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              Unlock Seller Contact – Pay {formatINR(unlockFee)}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
