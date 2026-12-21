import React, { useState } from 'react';
import { Info, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Part, WorkingCondition } from '../../types';
import { createId, formatINR } from '../../utils/formatters';
import {
  AI_PRICE_DISCLAIMER,
  calculateHeuristicPartPrice,
  recalculateEstimatedPrices,
} from '../../services/pricingService';
import { useMarketplace } from '../../hooks/useMarketplace';

interface PartsEditorTableProps {
  parts: Part[];
  onChange: (nextParts: Part[]) => void;
  itemMeta: {
    category: string;
    itemName: string;
    brand: string;
    model: string;
    manufacturingYear: number | null;
  };
}

export const PartsEditorTable: React.FC<PartsEditorTableProps> = ({
  parts,
  onChange,
  itemMeta,
}) => {
  const { aiConfigured } = useMarketplace();
  const [newPartName, setNewPartName] = useState('');
  const [recalculating, setRecalculating] = useState(false);

  const handleUpdatePart = (partId: string, patch: Partial<Part>) => {
    onChange(
      parts.map((p) => {
        if (p.id !== partId) return p;
        const updated = { ...p, ...patch };
        if (patch.workingCondition === 'No') {
          updated.availableToSell = false;
        }
        return updated;
      })
    );
  };

  const handleAddPart = () => {
    const clean = newPartName.trim();
    if (!clean) return;
    const est = calculateHeuristicPartPrice({
      partName: clean,
      brand: itemMeta.brand,
      manufacturingYear: itemMeta.manufacturingYear,
      condition: 'Yes',
    });
    const newPart: Part = {
      id: createId('prt'),
      name: clean,
      workingCondition: 'Yes',
      availableToSell: true,
      estimatedPrice: est,
      quotePrice: est,
    };
    onChange([...parts, newPart]);
    setNewPartName('');
  };

  const handleRemovePart = (partId: string) => {
    onChange(parts.filter((p) => p.id !== partId));
  };

  const handleRecalculatePrices = async () => {
    setRecalculating(true);
    try {
      const res = await recalculateEstimatedPrices({
        ...itemMeta,
        parts: parts.map((p) => ({ name: p.name, workingCondition: p.workingCondition })),
        tryGemini: aiConfigured,
      });
      onChange(
        parts.map((p) => {
          const est =
            res.pricesByName[p.name.toLowerCase()] ??
            calculateHeuristicPartPrice({
              partName: p.name,
              brand: itemMeta.brand,
              manufacturingYear: itemMeta.manufacturingYear,
              condition: p.workingCondition,
            });
          return {
            ...p,
            estimatedPrice: est,
            quotePrice: p.quotePrice > 0 ? p.quotePrice : est,
          };
        })
      );
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            AI-Generated Spare Parts &amp; Quotes
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Only parts marked <span className="font-semibold">Working = Yes</span> and{' '}
            <span className="font-semibold">Available to Sell = Yes</span> will appear to buyers.
          </p>
        </div>

        <button
          type="button"
          disabled={recalculating || parts.length === 0}
          onClick={handleRecalculatePrices}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${recalculating ? 'animate-spin' : ''}`} />
          Recalculate Estimated ₹
        </button>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Part Name</th>
              <th className="py-3 px-3">Working Condition</th>
              <th className="py-3 px-3 text-center">Available to Sell</th>
              <th className="py-3 px-3 text-right">Estimated Price (₹)</th>
              <th className="py-3 px-4 text-right">My Quote Price (₹)</th>
              <th className="py-3 px-3 text-center">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {parts.map((part) => (
              <tr key={part.id} className="hover:bg-slate-50/70">
                <td className="py-3 px-4">
                  <input
                    type="text"
                    value={part.name}
                    onChange={(e) => handleUpdatePart(part.id, { name: e.target.value })}
                    className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </td>

                <td className="py-3 px-3">
                  <select
                    value={part.workingCondition}
                    onChange={(e) =>
                      handleUpdatePart(part.id, {
                        workingCondition: e.target.value as WorkingCondition,
                      })
                    }
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Yes">Yes (Working)</option>
                    <option value="No">No (Faulty)</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </td>

                <td className="py-3 px-3 text-center">
                  <label className="inline-flex items-center justify-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={part.availableToSell}
                      disabled={part.workingCondition === 'No'}
                      onChange={(e) =>
                        handleUpdatePart(part.id, { availableToSell: e.target.checked })
                      }
                      className="w-4 h-4 rounded accent-emerald-600 cursor-pointer disabled:opacity-40"
                    />
                    <span className="text-xs text-slate-600">
                      {part.availableToSell ? 'Yes' : 'No'}
                    </span>
                  </label>
                </td>

                <td className="py-3 px-3 text-right font-mono text-sm text-slate-600 tabular-nums">
                  {formatINR(part.estimatedPrice)}
                </td>

                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <span className="text-xs text-slate-500">₹</span>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={part.quotePrice}
                      onChange={(e) =>
                        handleUpdatePart(part.id, {
                          quotePrice: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-24 text-right rounded-md border border-slate-300 px-2.5 py-1.5 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </td>

                <td className="py-3 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => handleRemovePart(part.id)}
                    aria-label={`Remove ${part.name}`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Manual Part */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          value={newPartName}
          onChange={(e) => setNewPartName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddPart();
            }
          }}
          placeholder="Add another spare part manually (e.g., TDS Sensor, UV Lamp)"
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
        <button
          type="button"
          onClick={handleAddPart}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Part
        </button>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600">
        <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <span>{AI_PRICE_DISCLAIMER}</span>
      </div>
    </div>
  );
};
