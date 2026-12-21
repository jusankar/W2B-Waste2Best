import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SellerRegistrationForm } from '../components/seller/SellerRegistrationForm';
import { useMarketplace } from '../hooks/useMarketplace';

export const SellerRegistrationPage: React.FC = () => {
  const { navigate } = useMarketplace();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('home', 'neutral')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </button>

      <SellerRegistrationForm
        submitLabel="Continue to Scan & List Item"
        onSuccess={() => navigate('add-item', 'seller')}
      />
    </div>
  );
};
