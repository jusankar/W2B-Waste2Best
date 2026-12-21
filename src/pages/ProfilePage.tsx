import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { BuyerRegistrationForm } from '../components/buyer/BuyerRegistrationForm';
import { SellerRegistrationForm } from '../components/seller/SellerRegistrationForm';
import { useMarketplace } from '../hooks/useMarketplace';

export const ProfilePage: React.FC = () => {
  const { resetDemoStore } = useMarketplace();
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    resetDemoStore();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Account Profiles &amp; Prototype Data
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your Seller (I HAVE) and Buyer (I WANT) registration details stored in this browser.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Listings &amp; Unlocks
        </button>
      </div>

      {resetDone && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Demo marketplace data restored to initial 10 sample seller listings.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8">
        <SellerRegistrationForm submitLabel="Update Seller Profile" />
        <BuyerRegistrationForm submitLabel="Update Buyer Profile" />
      </div>
    </div>
  );
};
