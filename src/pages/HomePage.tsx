import React from 'react';
import {
  ArrowRight,
  Recycle,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/categories';
import { useMarketplace } from '../hooks/useMarketplace';
import { isPartAvailableForSale } from '../services/inventoryService';

export const HomePage: React.FC = () => {
  const { listings, navigate, seller, buyer } = useMarketplace();

  const totalListings = listings.length;
  const totalAvailableParts = listings.reduce(
    (sum, lst) => sum + lst.parts.filter(isPartAvailableForSale).length,
    0
  );
  const uniqueCities = new Set(listings.map((l) => l.sellerSnapshot.city)).size;

  const handleSellerStart = () => {
    navigate(seller ? 'seller-dashboard' : 'seller-register', 'seller');
  };

  const handleBuyerStart = () => {
    navigate(buyer ? 'find-parts' : 'buyer-register', 'buyer');
  };

  return (
    <div className="space-y-16">
      {/* 1. Hero Proposition */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-semibold text-emerald-700 tracking-tight">
                W2B (Waste2Best) · Best on Waste
              </p>
              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-slate-900 leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Don&apos;t Waste It. Part It. Reuse It.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                One person&apos;s broken appliance, vehicle, or electronic device holds working spare parts
                that can repair another. List working components for free or find verified local spares
                across India.
              </p>

              {/* Two Prominent Action Cards: I HAVE vs I WANT */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={handleSellerStart}
                  className="group text-left p-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                      I HAVE
                    </span>
                    <Recycle className="w-5 h-5 text-emerald-100" />
                  </div>
                  <div className="mt-2 font-display text-lg font-bold">
                    Sell My Spare Parts
                  </div>
                  <p className="mt-1.5 text-xs text-emerald-50/90 leading-relaxed">
                    Free registration · Scan item with AI · Earn from working parts
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <span>{seller ? 'Open Seller Workspace' : 'Start Selling Free'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleBuyerStart}
                  className="group text-left p-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                      I WANT
                    </span>
                    <Wrench className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="mt-2 font-display text-lg font-bold">
                    Find Spare Parts
                  </div>
                  <p className="mt-1.5 text-xs text-blue-100 leading-relaxed">
                    Scan or search item · Compare quotes · 1% contact unlock fee
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <span>{buyer ? 'Search Live Inventory' : 'Find Compatible Parts'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              </div>
            </div>

            {/* Live Marketplace Proof Strip */}
            <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {totalListings}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">Active Item Listings</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {totalAvailableParts}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">Working Spare Parts</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-blue-700 tabular-nums">
                  {uniqueCities} Cities
                </div>
                <div className="text-xs text-slate-600 mt-0.5">Across India (+91)</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-slate-200 bg-white relative">
              <img
                src="/src/assets/images/hero_circular_repair_1797829960077.jpg"
                alt="Organized circular repair workbench with reusable RO booster motor, PCB board, and cooling fan"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6">
                <p className="text-xs font-medium text-emerald-300">
                  Circular Economy Example
                </p>
                <p className="mt-1 text-sm sm:text-base font-medium text-white">
                  Expired RO filter cartridge? Sell the working booster motor, SMPS adapter, and
                  motherboard directly to someone repairing theirs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How W2B Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              Built for fast repair and zero e-waste
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Free for sellers to list parts. Transparent 1% contact-unlock fee for buyers only when
              you choose a seller to contact.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              01. AI Item &amp; Part Detection
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Upload a photo or select a sample appliance, vehicle, or gadget. Gemini AI identifies
              the product and extracts its reusable sub-components with indicative INR values.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              02. Live Inventory Matching
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Buyers see real-time counts of working, available parts across sellers in Chennai,
              Bengaluru, Hyderabad, Coimbatore, and more—and compare asking prices side by side.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              03. Protected Contact Unlock
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Full phone numbers and street addresses remain private until you unlock a seller for
              just 1% of the quoted part price (e.g., ₹6.50 on a ₹650 motor).
            </p>
          </div>
        </div>
      </section>

      {/* 3. Supported Product Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Categories supported on W2B
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Explore appliances, vehicles, and electronics—or list any custom machine with reusable parts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('find-parts', 'buyer')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse all available parts</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRODUCT_CATEGORIES.map((category) => (
            <div
              key={category.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {category.tagline}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    {category.sampleItems.map((i) => i.name).join(' · ')}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('add-item', 'seller')}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sell parts
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('find-parts', 'buyer')}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Find parts →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
