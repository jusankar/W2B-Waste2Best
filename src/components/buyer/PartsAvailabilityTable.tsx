import React, { useState } from 'react';
import { ArrowRight, Bell, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '../../hooks/useMarketplace';
import { findMatchingOffersForPart } from '../../services/inventoryService';
import { DetectedPartSuggestion } from '../../types';
import { formatINR } from '../../utils/formatters';

interface PartsAvailabilityTableProps {
  detectedParts: DetectedPartSuggestion[];
  itemContext: {
    category: string;
    itemName: string;
    brand: string;
    model: string;
  };
}

export const PartsAvailabilityTable: React.FC<PartsAvailabilityTableProps> = ({
  detectedParts,
  itemContext,
}) => {
  const { listings, unlocks, buyer, openPartSellers } = useMarketplace();
  const [watchlistedParts, setWatchlistedParts] = useState<Record<string, boolean>>({});

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Select the Spare Part You Need
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Click any availability count to compare matching working parts from registered sellers.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[540px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Part Name</th>
              <th className="py-3 px-4">Typical Spec</th>
              <th className="py-3 px-4 text-right">Starting Quote</th>
              <th className="py-3 px-4 text-right">Availability in W2B</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {detectedParts.map((part) => {
              const matches = findMatchingOffersForPart({
                listings,
                unlocks,
                buyerId: buyer?.id,
                partName: part.name,
                buyerItemName: itemContext.itemName,
                buyerBrand: itemContext.brand,
                buyerModel: itemContext.model,
                buyerCategory: itemContext.category,
              });

              const count = matches.length;
              const lowestQuote = count > 0 ? Math.min(...matches.map((m) => m.part.quotePrice)) : null;
              const isWatched = watchlistedParts[part.name];

              return (
                <tr key={part.name} className="hover:bg-blue-50/30 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{part.name}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">
                    {part.specificationNote || 'Standard component'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-sm text-slate-700 tabular-nums">
                    {lowestQuote !== null ? formatINR(lowestQuote) : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {count > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          openPartSellers({
                            partName: part.name,
                            itemName: itemContext.itemName,
                            brand: itemContext.brand,
                            model: itemContext.model,
                            category: itemContext.category,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{count} Available</span>
                        <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
                      </button>
                    ) : (
                      <div className="inline-flex flex-col items-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            openPartSellers({
                              partName: part.name,
                              itemName: itemContext.itemName,
                              brand: itemContext.brand,
                              model: itemContext.model,
                              category: itemContext.category,
                            })
                          }
                          className="text-xs font-medium text-slate-500 hover:text-slate-700 tabular-nums cursor-pointer"
                        >
                          0 Available
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWatchlistedParts((prev) => ({
                              ...prev,
                              [part.name]: !prev[part.name],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline cursor-pointer"
                        >
                          {isWatched ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Saved to check later
                            </>
                          ) : (
                            <>
                              <Bell className="w-3 h-3" />
                              Check again later
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
