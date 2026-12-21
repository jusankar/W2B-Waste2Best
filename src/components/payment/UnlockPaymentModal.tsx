import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, MapPin, Phone, Smartphone, X } from 'lucide-react';
import { useMarketplace } from '../../hooks/useMarketplace';
import { MatchingSellerOffer } from '../../types';
import { formatINR } from '../../utils/formatters';

interface UnlockPaymentModalProps {
  offer: MatchingSellerOffer | null;
  onClose: () => void;
}

export const UnlockPaymentModal: React.FC<UnlockPaymentModalProps> = ({ offer, onClose }) => {
  const { unlockSellerContact } = useMarketplace();
  const [method, setMethod] = useState<'DEMO_UPI' | 'DEMO_CARD'>('DEMO_UPI');
  const [completed, setCompleted] = useState(false);

  if (!offer) return null;

  const { listing, part, unlockFee } = offer;

  const handleConfirmPayment = () => {
    unlockSellerContact({ listing, part, method });
    setCompleted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              DEMO PAYMENT · Simulated Checkout
            </div>
            <h3 id="unlock-modal-title" className="font-display text-lg font-bold text-slate-900">
              {completed ? 'Seller Contact Unlocked' : 'Unlock Seller Contact'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {completed ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 leading-relaxed">
                Demo payment of <span className="font-mono font-bold">{formatINR(unlockFee)}</span>{' '}
                confirmed. You now have permanent access to this seller&apos;s contact details.
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div>
                <div className="text-xs text-slate-500">Seller Name</div>
                <div className="font-display font-bold text-slate-900">
                  {listing.sellerSnapshot.fullName}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">Complete Mobile Number</div>
                <div className="mt-0.5 flex items-center gap-2 font-mono text-base font-bold text-blue-800">
                  <Phone className="w-4 h-4" />
                  <span>{listing.sellerSnapshot.mobile}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">Complete Pickup Address</div>
                <div className="mt-0.5 flex items-start gap-2 text-sm text-slate-800">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    {listing.sellerSnapshot.address}, {listing.sellerSnapshot.city},{' '}
                    {listing.sellerSnapshot.state} – {listing.sellerSnapshot.pinCode}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Spare Part</span>
                <span className="font-semibold text-slate-900">{part.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Original Product</span>
                <span className="text-slate-800">
                  {listing.item.brand} {listing.item.itemName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Seller&apos;s Quoted Part Price</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatINR(part.quotePrice)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                <span className="font-semibold text-slate-900">Contact-Unlock Fee (1%)</span>
                <span className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                  {formatINR(unlockFee)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Select Simulated Payment Method (Demo Only)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('DEMO_UPI')}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    method === 'DEMO_UPI'
                      ? 'border-blue-700 bg-blue-50 text-blue-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  Demo UPI
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('DEMO_CARD')}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    method === 'DEMO_CARD'
                      ? 'border-blue-700 bg-blue-50 text-blue-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  Demo Card
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              This is a simulated DEMO PAYMENT for prototype testing. No real money is charged. You
              pay the part price directly to the seller when collecting the spare part.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                <Lock className="w-4 h-4 text-amber-300" />
                Confirm Demo Pay {formatINR(unlockFee)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
