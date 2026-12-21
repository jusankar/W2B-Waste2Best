import {
  CompatibilityStatus,
  ContactUnlock,
  Listing,
  MatchingSellerOffer,
  Part,
  SearchFilters,
} from '../types';
import { calculateUnlockFee } from '../utils/formatters';

const PART_SYNONYMS: Record<string, string[]> = {
  'booster motor': ['booster pump', 'diaphragm pump', 'ro pump'],
  'power adapter': ['adapter', 'power brick', 'ac adapter', 'dc adapter'],
  smps: ['power supply', 'power supply board', 'psu'],
  'main pcb / motherboard': ['motherboard', 'mainboard', 'main pcb', 'control board', 'control pcb'],
  'control pcb': ['control board', 'main pcb', 'motherboard'],
  'power supply board': ['smps', 'power board', 'psu'],
  mainboard: ['motherboard', 'main pcb', 'logic board'],
  'display panel': ['screen', 'lcd panel', 'led panel'],
  ram: ['memory', 'ddr4', 'so-dimm'],
  ssd: ['nvme', 'solid state drive', 'storage'],
  'cooling fan': ['fan', 'blower fan', 'cpu fan', 'exhaust fan'],
};

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isPartAvailableForSale(part: Part): boolean {
  return part.workingCondition === 'Yes' && part.availableToSell === true && part.quotePrice > 0;
}

export function partsMatchSemantically(targetPartName: string, listingPartName: string): boolean {
  const a = normalizeText(targetPartName);
  const b = normalizeText(listingPartName);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  for (const [canonical, aliases] of Object.entries(PART_SYNONYMS)) {
    const group = [normalizeText(canonical), ...aliases.map(normalizeText)];
    const aInGroup = group.some((g) => a === g || a.includes(g) || g.includes(a));
    const bInGroup = group.some((g) => b === g || b.includes(g) || g.includes(b));
    if (aInGroup && bInGroup) return true;
  }
  return false;
}

export function evaluateCompatibility(params: {
  buyerItemName?: string;
  buyerBrand?: string;
  buyerModel?: string;
  buyerCategory?: string;
  listing: Listing;
  part: Part;
}): { status: CompatibilityStatus; label: string } {
  const { buyerItemName, buyerBrand, buyerModel, buyerCategory, listing, part } = params;
  const lItem = normalizeText(listing.item.itemName);
  const lBrand = normalizeText(listing.item.brand);
  const lModel = normalizeText(listing.item.model);
  const bItem = normalizeText(buyerItemName || '');
  const bBrand = normalizeText(buyerBrand || '');
  const bModel = normalizeText(buyerModel || '');

  const sameItemType =
    !bItem ||
    lItem === bItem ||
    lItem.includes(bItem) ||
    bItem.includes(lItem) ||
    (buyerCategory && normalizeText(listing.item.category) === normalizeText(buyerCategory));

  if (bBrand && lBrand && (bBrand === lBrand || lBrand.includes(bBrand) || bBrand.includes(lBrand))) {
    if (bModel && lModel && (lModel.includes(bModel) || bModel.includes(lModel))) {
      return {
        status: 'exact',
        label: 'Exact brand & model match',
      };
    }
    return {
      status: 'brand-match',
      label: `Same brand (${listing.item.brand}) — verify connector & model fit`,
    };
  }

  if (sameItemType && part.specificationNote) {
    return {
      status: 'needs-verification',
      label: 'Compatibility needs verification.',
    };
  }

  return {
    status: 'needs-verification',
    label: 'Compatibility needs verification.',
  };
}

export function findMatchingOffersForPart(params: {
  listings: Listing[];
  unlocks: ContactUnlock[];
  buyerId?: string;
  partName: string;
  buyerItemName?: string;
  buyerBrand?: string;
  buyerModel?: string;
  buyerCategory?: string;
}): MatchingSellerOffer[] {
  const { listings, unlocks, buyerId, partName, buyerItemName, buyerBrand, buyerModel, buyerCategory } =
    params;

  const matches: MatchingSellerOffer[] = [];

  for (const listing of listings) {
    // Check item-level relevance when buyer scanned a specific product type
    if (buyerItemName) {
      const bItem = normalizeText(buyerItemName);
      const lItem = normalizeText(listing.item.itemName);
      const sameCategory =
        buyerCategory && normalizeText(listing.item.category) === normalizeText(buyerCategory);
      const relatedItem = lItem.includes(bItem) || bItem.includes(lItem) || sameCategory;
      if (!relatedItem) continue;
    }

    for (const part of listing.parts) {
      if (!isPartAvailableForSale(part)) continue;
      if (!partsMatchSemantically(partName, part.name)) continue;

      const compat = evaluateCompatibility({
        buyerItemName,
        buyerBrand,
        buyerModel,
        buyerCategory,
        listing,
        part,
      });

      const unlockRecord = unlocks.find(
        (u) =>
          u.listingId === listing.id &&
          u.partId === part.id &&
          (!buyerId || u.buyerId === buyerId)
      );

      matches.push({
        listing,
        part,
        compatibility: compat.status,
        compatibilityLabel: compat.label,
        unlockFee: calculateUnlockFee(part.quotePrice),
        isUnlocked: Boolean(unlockRecord),
        unlockRecord,
      });
    }
  }

  // Sort: exact match first, then lowest quote price
  return matches.sort((a, b) => {
    const rank = { exact: 0, 'brand-match': 1, 'needs-verification': 2 };
    if (rank[a.compatibility] !== rank[b.compatibility]) {
      return rank[a.compatibility] - rank[b.compatibility];
    }
    return a.part.quotePrice - b.part.quotePrice;
  });
}

export function searchMarketplaceOffers(params: {
  listings: Listing[];
  unlocks: ContactUnlock[];
  buyerId?: string;
  filters: SearchFilters;
}): MatchingSellerOffer[] {
  const { listings, unlocks, buyerId, filters } = params;
  const q = normalizeText(filters.query);
  const loc = normalizeText(filters.location);
  const brandFilter = normalizeText(filters.brand);
  const catFilter = normalizeText(filters.category);

  const results: MatchingSellerOffer[] = [];

  for (const listing of listings) {
    if (catFilter && catFilter !== 'all' && normalizeText(listing.item.category) !== catFilter) {
      continue;
    }
    if (brandFilter && !normalizeText(listing.item.brand).includes(brandFilter)) {
      continue;
    }
    if (filters.minYear && listing.item.manufacturingYear && listing.item.manufacturingYear < filters.minYear) {
      continue;
    }
    if (loc) {
      const sellerLoc = normalizeText(
        `${listing.sellerSnapshot.neighborhood} ${listing.sellerSnapshot.city} ${listing.sellerSnapshot.state}`
      );
      if (!sellerLoc.includes(loc)) continue;
    }

    for (const part of listing.parts) {
      if (filters.onlyAvailable && !isPartAvailableForSale(part)) continue;
      if (filters.maxPrice !== null && part.quotePrice > filters.maxPrice) continue;

      if (q) {
        const haystack = normalizeText(
          `${listing.item.category} ${listing.item.itemName} ${listing.item.brand} ${listing.item.model} ${part.name} ${part.specificationNote || ''}`
        );
        const tokens = q.split(' ').filter(Boolean);
        const allMatch = tokens.every(
          (tok) => haystack.includes(tok) || partsMatchSemantically(tok, part.name)
        );
        if (!allMatch) continue;
      }

      const unlockRecord = unlocks.find(
        (u) =>
          u.listingId === listing.id &&
          u.partId === part.id &&
          (!buyerId || u.buyerId === buyerId)
      );

      results.push({
        listing,
        part,
        compatibility: 'needs-verification',
        compatibilityLabel: part.specificationNote
          ? 'Verify model & connector compatibility with seller'
          : 'Compatibility needs verification.',
        unlockFee: calculateUnlockFee(part.quotePrice),
        isUnlocked: Boolean(unlockRecord),
        unlockRecord,
      });
    }
  }

  return results.sort((a, b) => a.part.quotePrice - b.part.quotePrice);
}

export function getUniqueMarketplaceMetadata(listings: Listing[]): {
  categories: string[];
  brands: string[];
  locations: string[];
} {
  const categories = new Set<string>();
  const brands = new Set<string>();
  const locations = new Set<string>();

  for (const l of listings) {
    if (l.item.category) categories.add(l.item.category);
    if (l.item.brand) brands.add(l.item.brand);
    if (l.sellerSnapshot.city) locations.add(l.sellerSnapshot.city);
  }

  return {
    categories: Array.from(categories).sort(),
    brands: Array.from(brands).sort(),
    locations: Array.from(locations).sort(),
  };
}
