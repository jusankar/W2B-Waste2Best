import React from 'react';
import { useMarketplace } from '../../hooks/useMarketplace';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  const { mode, navigate } = useMarketplace();

  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandLogo mode={mode} size={28} />
              <span className="font-display font-bold text-slate-900">
                W2B — Waste2Best
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Best on Waste · Don&apos;t Waste It. Part It. Reuse It.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <button
              type="button"
              onClick={() => navigate('home', 'neutral')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate('add-item', 'seller')}
              className="hover:text-slate-900 cursor-pointer"
            >
              I HAVE (Sell)
            </button>
            <button
              type="button"
              onClick={() => navigate('find-parts', 'buyer')}
              className="hover:text-slate-900 cursor-pointer"
            >
              I WANT (Buy)
            </button>
            <button
              type="button"
              onClick={() => navigate('activity')}
              className="hover:text-slate-900 cursor-pointer"
            >
              My Activity
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Profile
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Circular spare-parts marketplace for India · Prices in INR (₹) · Free seller registration
          </span>
          <span>
            Prototype Demo · LocalStorage Persistence &amp; Simulated 1% Contact Unlock
          </span>
        </div>
      </div>
    </footer>
  );
};
