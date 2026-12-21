import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { BuyerRegistrationForm } from '../components/buyer/BuyerRegistrationForm';
import { useMarketplace } from '../hooks/useMarketplace';

export const BuyerRegistrationPage: React.FC = () => {
  const { navigate } = useMarketplace();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('home', 'neutral')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <button
          type="button"
          onClick={() => navigate('find-parts', 'buyer')}
          className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
        >
          Skip &amp; Browse Parts First →
        </button>
      </div>

      <BuyerRegistrationForm
        submitLabel="Save & Find Spare Parts"
        onSuccess={() => navigate('find-parts', 'buyer')}
      />
    </div>
  );
};
