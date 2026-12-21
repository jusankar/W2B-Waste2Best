import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, Sparkles } from 'lucide-react';
import { ItemMedia } from '../components/common/ItemMedia';
import { ItemScanner } from '../components/scanner/ItemScanner';
import { PartsEditorTable } from '../components/seller/PartsEditorTable';
import { SellerRegistrationForm } from '../components/seller/SellerRegistrationForm';
import { PRODUCT_CATEGORIES } from '../data/categories';
import { useMarketplace } from '../hooks/useMarketplace';
import { isPartAvailableForSale } from '../services/inventoryService';
import { DetectedItemResult, Listing, Part } from '../types';
import { createId, extractNeighborhood } from '../utils/formatters';

export const AddItemPage: React.FC = () => {
  const { seller, addListing, navigate } = useMarketplace();

  const [itemData, setItemData] = useState<{
    category: string;
    itemName: string;
    brand: string;
    model: string;
    manufacturingYear: string;
    description: string;
    imageUrl: string;
    illustrationKey?: string;
    confidenceNote?: string;
    source?: 'gemini' | 'demo';
  } | null>(null);

  const [parts, setParts] = useState<Part[]>([]);
  const [validationError, setValidationError] = useState('');
  const [publishedListing, setPublishedListing] = useState<Listing | null>(null);

  const handleDetected = (
    detected: DetectedItemResult & { imageUrl: string; illustrationKey?: string }
  ) => {
    setValidationError('');
    setItemData({
      category: detected.category,
      itemName: detected.itemName,
      brand: detected.brand,
      model: detected.model,
      manufacturingYear: detected.manufacturingYear ? String(detected.manufacturingYear) : '',
      description: '',
      imageUrl: detected.imageUrl,
      illustrationKey: detected.illustrationKey,
      confidenceNote: detected.confidenceNote,
      source: detected.source,
    });

    setParts(
      detected.parts.map((p) => ({
        id: createId('prt'),
        name: p.name,
        workingCondition: 'Yes',
        availableToSell: true,
        estimatedPrice: p.estimatedPriceInr,
        quotePrice: p.estimatedPriceInr,
        specificationNote: p.specificationNote,
      }))
    );
  };

  const handlePublish = () => {
    setValidationError('');
    if (!seller) {
      setValidationError('Please complete seller registration first.');
      return;
    }
    if (!itemData || !itemData.itemName.trim() || !itemData.category.trim()) {
      setValidationError('Please provide the product category and item name.');
      return;
    }
    if (parts.length === 0) {
      setValidationError('Add at least one spare part before publishing.');
      return;
    }

    const availableParts = parts.filter(isPartAvailableForSale);
    if (availableParts.length === 0) {
      setValidationError(
        'Mark at least one part as Working = Yes, Available to Sell = Yes, with a Quote Price greater than ₹0.'
      );
      return;
    }

    const yearNum = itemData.manufacturingYear.trim()
      ? Number(itemData.manufacturingYear.trim())
      : null;

    const created = addListing({
      sellerId: seller.id,
      sellerSnapshot: {
        fullName: seller.fullName,
        mobile: seller.mobile,
        address: seller.address,
        neighborhood:
          seller.neighborhood || extractNeighborhood(seller.address, seller.city),
        city: seller.city,
        state: seller.state,
        pinCode: seller.pinCode,
      },
      item: {
        id: createId('itm'),
        category: itemData.category.trim(),
        itemName: itemData.itemName.trim(),
        brand: itemData.brand.trim(),
        model: itemData.model.trim(),
        manufacturingYear: yearNum && !Number.isNaN(yearNum) ? yearNum : null,
        description: itemData.description.trim(),
        imageUrl: itemData.imageUrl,
        imageType: itemData.imageUrl ? 'photo' : 'illustration',
        illustrationKey: itemData.illustrationKey || itemData.itemName.toLowerCase(),
      },
      parts,
    });

    setPublishedListing(created);
  };

  if (publishedListing) {
    const availCount = publishedListing.parts.filter(isPartAvailableForSale).length;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white border border-emerald-200 rounded-2xl p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Your item has been listed successfully!
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Your working spare parts are now live in W2B buyer search with ₹0 listing fees.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
              <div className="text-xs text-slate-600">Listed Item</div>
              <div className="mt-1 font-display font-bold text-slate-900">
                {publishedListing.item.brand} {publishedListing.item.itemName}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {publishedListing.item.category}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="text-xs text-slate-600">Total Parts Listed</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {publishedListing.parts.length}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
              <div className="text-xs text-slate-600">Available for Sale</div>
              <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                {availCount}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('seller-dashboard', 'seller')}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              View My Listings
            </button>
            <button
              type="button"
              onClick={() => {
                setPublishedListing(null);
                setItemData(null);
                setParts([]);
              }}
              className="px-5 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold cursor-pointer"
            >
              List Another Item
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('seller-dashboard', 'seller')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to My Listings
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            I HAVE — List Reusable Spare Parts
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Free Registration – No Listing Charges. Scan your item, review parts, and set your ₹ quote prices.
          </p>
        </div>
      </div>

      {/* Step 1: Ensure Seller Registration */}
      {!seller ? (
        <SellerRegistrationForm submitLabel="Save & Continue to Item Scanner" />
      ) : (
        <>
          {/* Seller Summary Bar */}
          <div className="bg-white border border-emerald-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-semibold text-emerald-800">Registered Seller: </span>
              <span className="text-slate-900 font-medium">{seller.fullName}</span>
              <span className="text-slate-500">
                {' '}· {seller.city}, {seller.state} ({seller.pinCode}) · {seller.mobile}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Edit Seller Profile
            </button>
          </div>

          {/* Step 2: AI Scanner */}
          {!itemData ? (
            <ItemScanner
              role="seller"
              ctaLabel="Identify My Item & Parts"
              onDetected={handleDetected}
            />
          ) : (
            <div className="space-y-6">
              {/* Step 3: Item Information Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {itemData.source === 'gemini'
                        ? 'Identified via Gemini AI — review & edit details below'
                        : 'Demo Mode Identification — review & edit details below'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setItemData(null);
                      setParts([]);
                    }}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Scan a Different Item
                  </button>
                </div>

                {itemData.confidenceNote && (
                  <div className="flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
                    <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span>{itemData.confidenceNote}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4">
                    <ItemMedia
                      imageUrl={itemData.imageUrl}
                      illustrationKey={itemData.illustrationKey}
                      category={itemData.category}
                      alt={itemData.itemName}
                      className="w-full aspect-[4/3] rounded-xl border border-slate-200"
                    />
                  </div>

                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Category *
                      </label>
                      <input
                        type="text"
                        list="w2b-categories-list"
                        value={itemData.category}
                        onChange={(e) =>
                          setItemData({ ...itemData, category: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <datalist id="w2b-categories-list">
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.name} />
                        ))}
                        <option value="Industrial Machinery" />
                        <option value="Power Tools" />
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Item Name *
                      </label>
                      <input
                        type="text"
                        value={itemData.itemName}
                        onChange={(e) =>
                          setItemData({ ...itemData, itemName: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={itemData.brand}
                        onChange={(e) => setItemData({ ...itemData, brand: e.target.value })}
                        placeholder="e.g., Kent, LG, Honda, Dell"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Model
                        </label>
                        <input
                          type="text"
                          value={itemData.model}
                          onChange={(e) =>
                            setItemData({ ...itemData, model: e.target.value })
                          }
                          placeholder="e.g., Grand Plus"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Mfg. Year
                        </label>
                        <input
                          type="number"
                          min={1980}
                          max={2027}
                          value={itemData.manufacturingYear}
                          onChange={(e) =>
                            setItemData({
                              ...itemData,
                              manufacturingYear: e.target.value,
                            })
                          }
                          placeholder="e.g., 2022"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Additional Description
                      </label>
                      <textarea
                        rows={2}
                        value={itemData.description}
                        onChange={(e) =>
                          setItemData({ ...itemData, description: e.target.value })
                        }
                        placeholder="Describe what failed in the main unit and which internal components are working well..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 4: Parts Table */}
              <PartsEditorTable
                parts={parts}
                onChange={setParts}
                itemMeta={{
                  category: itemData.category,
                  itemName: itemData.itemName,
                  brand: itemData.brand,
                  model: itemData.model,
                  manufacturingYear: itemData.manufacturingYear
                    ? Number(itemData.manufacturingYear)
                    : null,
                }}
              />

              {validationError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {validationError}
                </div>
              )}

              {/* Step 5: Publish */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-emerald-200 rounded-xl p-5">
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">
                    {parts.filter(isPartAvailableForSale).length} of {parts.length} parts
                  </span>{' '}
                  ready to publish · ₹0 Listing Charge
                </div>
                <button
                  type="button"
                  onClick={handlePublish}
                  className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Post My Spare Parts
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
