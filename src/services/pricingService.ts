import { WorkingCondition } from '../types';
import { estimatePartPricesWithGemini } from './geminiService';

export const AI_PRICE_DISCLAIMER =
  'AI-generated prices are indicative estimates. Actual resale value may vary depending on condition, demand, and compatibility.';

const BASE_PART_VALUES: Record<string, number> = {
  'booster motor': 680,
  'filter cartridge': 450,
  'power adapter': 320,
  smps: 380,
  'main pcb / motherboard': 850,
  motherboard: 950,
  mainboard: 2200,
  'solenoid valve': 250,
  'storage tank': 700,
  'tds controller': 220,
  'drain pump': 950,
  'drum motor': 2800,
  'control pcb': 1850,
  'control board': 1150,
  'door lock': 550,
  'water inlet valve': 420,
  'display panel': 1400,
  'turntable motor': 380,
  'door switch': 180,
  'cooling fan': 520,
  'headlight assembly': 1450,
  'speedometer cluster': 1200,
  'cdi unit': 850,
  'ignition coil': 420,
  'starter motor': 1650,
  'fuel pump': 1900,
  alternator: 3800,
  'side mirror': 1350,
  'infotainment screen': 5200,
  'radiator fan': 2100,
  'power window motor': 1150,
  ram: 1200,
  ssd: 2200,
  battery: 1500,
  keyboard: 750,
  'power supply board': 1850,
  't-con board': 1100,
  'backlight strips': 950,
  speakers: 600,
};

export function calculateHeuristicPartPrice(params: {
  partName: string;
  brand?: string;
  manufacturingYear?: number | null;
  condition?: WorkingCondition;
}): number {
  const key = params.partName.trim().toLowerCase();
  let base = BASE_PART_VALUES[key];

  if (!base) {
    if (key.includes('motor') || key.includes('pump')) base = 1100;
    else if (key.includes('pcb') || key.includes('board') || key.includes('main')) base = 1350;
    else if (key.includes('display') || key.includes('screen') || key.includes('panel')) base = 2400;
    else if (key.includes('adapter') || key.includes('smps') || key.includes('power')) base = 450;
    else if (key.includes('fan')) base = 480;
    else if (key.includes('valve') || key.includes('switch')) base = 280;
    else base = 550;
  }

  // Brand adjustment
  const brandLower = (params.brand || '').toLowerCase();
  if (['sony', 'lg', 'bosch', 'apple', 'honda', 'dell'].some((b) => brandLower.includes(b))) {
    base = Math.round(base * 1.1);
  }

  // Age adjustment
  if (params.manufacturingYear) {
    const age = Math.max(0, 2026 - params.manufacturingYear);
    const factor = Math.max(0.55, 1 - age * 0.05);
    base = Math.round(base * factor);
  }

  // Condition adjustment
  if (params.condition === 'No') {
    base = Math.round(base * 0.25);
  } else if (params.condition === 'Unknown') {
    base = Math.round(base * 0.65);
  }

  return Math.max(50, Math.round(base / 10) * 10);
}

export async function recalculateEstimatedPrices(params: {
  category: string;
  itemName: string;
  brand: string;
  model: string;
  manufacturingYear: number | null;
  parts: Array<{ name: string; workingCondition: WorkingCondition }>;
  tryGemini: boolean;
}): Promise<{ pricesByName: Record<string, number>; source: 'gemini' | 'heuristic' }> {
  if (params.tryGemini && params.parts.length > 0) {
    try {
      const estimates = await estimatePartPricesWithGemini({
        category: params.category,
        itemName: params.itemName,
        brand: params.brand,
        model: params.model,
        manufacturingYear: params.manufacturingYear,
        parts: params.parts.map((p) => ({ name: p.name, condition: p.workingCondition })),
      });
      if (estimates.length > 0) {
        const map: Record<string, number> = {};
        estimates.forEach((e) => {
          map[e.name.toLowerCase()] = Math.max(50, Math.round(e.estimatedPriceInr / 10) * 10);
        });
        return { pricesByName: map, source: 'gemini' };
      }
    } catch {
      // Fall back cleanly to deterministic heuristic calculation
    }
  }

  const map: Record<string, number> = {};
  params.parts.forEach((p) => {
    map[p.name.toLowerCase()] = calculateHeuristicPartPrice({
      partName: p.name,
      brand: params.brand,
      manufacturingYear: params.manufacturingYear,
      condition: p.workingCondition,
    });
  });
  return { pricesByName: map, source: 'heuristic' };
}
