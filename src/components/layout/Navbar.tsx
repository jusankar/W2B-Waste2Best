import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useMarketplace } from '../../hooks/useMarketplace';
import { AppPage } from '../../types';
import { BrandLogo } from '../common/BrandLogo';

export const Navbar: React.FC = () => {
  const { mode, page, navigate } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ label: string; target: AppPage; matchPages: AppPage[]; nextMode?: 'neutral' | 'seller' | 'buyer' }> = [
    { label: 'Home', target: 'home', matchPages: ['home'], nextMode: 'neutral' },
    {
      label: 'My Listings',
      target: 'seller-dashboard',
      matchPages: ['seller-dashboard', 'seller-listings', 'add-item', 'seller-register'],
      nextMode: 'seller',
    },
    {
      label: 'Find Parts',
      target: 'find-parts',
      matchPages: ['find-parts', 'buyer-dashboard', 'seller-results', 'buyer-register'],
      nextMode: 'buyer',
    },
    { label: 'My Activity', target: 'activity', matchPages: ['activity'] },
    { label: 'Profile', target: 'profile', matchPages: ['profile'] },
  ];

  const handlePrimaryCta = () => {
    if (mode === 'seller') {
      navigate('find-parts', 'buyer');
    } else if (mode === 'buyer') {
      navigate('seller-dashboard', 'seller');
    } else {
      navigate('add-item', 'seller');
    }
    setMobileOpen(false);
  };

  const primaryCtaLabel =
    mode === 'seller'
      ? 'Switch to I WANT'
      : mode === 'buyer'
      ? 'Switch to I HAVE'
      : 'Sell Spare Parts';

  const primaryCtaStyle =
    mode === 'seller'
      ? 'bg-blue-700 hover:bg-blue-800 text-white'
      : mode === 'buyer'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
      : 'bg-emerald-600 hover:bg-emerald-700 text-white';

  const activeUnderline =
    mode === 'seller'
      ? 'text-emerald-700 border-b-2 border-emerald-600'
      : mode === 'buyer'
      ? 'text-blue-700 border-b-2 border-blue-700'
      : 'text-slate-900 border-b-2 border-slate-900';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => {
            navigate('home', 'neutral');
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-md"
        >
          <BrandLogo mode={mode} size={32} />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            W2B Waste2Best
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const isActive = item.matchPages.includes(page);
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => navigate(item.target, item.nextMode)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-sm ${
                  isActive
                    ? `${activeUnderline} font-semibold`
                    : 'hover:text-slate-900 border-b-2 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryCta}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${primaryCtaStyle}`}
          >
            {primaryCtaLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = item.matchPages.includes(page);
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => {
                  navigate(item.target, item.nextMode);
                  setMobileOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handlePrimaryCta}
            className={`w-full mt-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${primaryCtaStyle}`}
          >
            {primaryCtaLabel}
          </button>
        </div>
      )}
    </header>
  );
};
