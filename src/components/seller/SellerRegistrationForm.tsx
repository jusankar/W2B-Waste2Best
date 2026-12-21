import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { INDIAN_STATES } from '../../data/categories';
import { useMarketplace } from '../../hooks/useMarketplace';
import {
  extractNeighborhood,
  isValidIndianPhone,
  isValidPinCode,
  normalizeIndianPhone,
} from '../../utils/formatters';

interface SellerRegistrationFormProps {
  onSuccess?: () => void;
  submitLabel?: string;
}

export const SellerRegistrationForm: React.FC<SellerRegistrationFormProps> = ({
  onSuccess,
  submitLabel = 'Save Free Seller Account',
}) => {
  const { seller, registerSeller } = useMarketplace();

  const [fullName, setFullName] = useState(seller?.fullName || '');
  const [mobile, setMobile] = useState(seller?.mobile || '+91 ');
  const [address, setAddress] = useState(seller?.address || '');
  const [city, setCity] = useState(seller?.city || '');
  const [state, setState] = useState(seller?.state || 'Tamil Nadu');
  const [pinCode, setPinCode] = useState(seller?.pinCode || '');
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const fillSampleSeller = () => {
    setFullName('Senthil Nathan');
    setMobile('+91 98407 62190');
    setAddress('15, 3rd Street, Thiruvanmiyur');
    setCity('Chennai');
    setState('Tamil Nadu');
    setPinCode('600041');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice(false);

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidIndianPhone(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number (+91).');
      return;
    }
    if (!address.trim() || !city.trim() || !state.trim()) {
      setError('Please enter your complete street address, city, and state for item pickup.');
      return;
    }
    if (!isValidPinCode(pinCode)) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    const formattedPhone = normalizeIndianPhone(mobile);
    const neighborhood = extractNeighborhood(address, city);

    registerSeller({
      fullName: fullName.trim(),
      mobile: formattedPhone,
      address: address.trim(),
      neighborhood,
      city: city.trim(),
      state: state.trim(),
      pinCode: pinCode.trim(),
    });

    setMobile(formattedPhone);
    setSavedNotice(true);
    if (onSuccess) onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Free Registration – No Listing Charges.</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            Seller Registration &amp; Pickup Address
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Your full phone number and street address stay private until a buyer unlocks your contact.
          </p>
        </div>

        <button
          type="button"
          onClick={fillSampleSeller}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 self-start cursor-pointer"
        >
          Fill Demo Seller
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Rajesh Kumar"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Mobile Number (+91) *
          </label>
          <input
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 98401 45212"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Address (Inspection / Collection Location) *
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House/Flat No., Street, Landmark, Neighborhood (e.g., Anna Nagar)"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            City *
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g., Chennai"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              State *
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              PIN Code *
            </label>
            <input
              type="text"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
              placeholder="600040"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      {savedNotice && (
        <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Seller details saved to your browser profile.</span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-slate-500">
          ₹0 Registration Fee · ₹0 Listing Fee
        </span>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
};
