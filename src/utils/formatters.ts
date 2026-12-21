export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateUnlockFee(quotePrice: number): number {
  const safePrice = Number.isFinite(quotePrice) && quotePrice > 0 ? quotePrice : 0;
  return roundCurrency(safePrice * 0.01);
}

export function formatINR(amount: number, showDecimalsIfNeeded = true): string {
  const rounded = roundCurrency(amount);
  const hasDecimals = showDecimalsIfNeeded && Math.abs(rounded % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(rounded);
}

export function normalizeIndianPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  let core = digits;
  if (core.startsWith('91') && core.length === 12) {
    core = core.slice(2);
  } else if (core.startsWith('0') && core.length === 11) {
    core = core.slice(1);
  }
  if (core.length !== 10) {
    return input.trim();
  }
  return `+91 ${core.slice(0, 5)} ${core.slice(5)}`;
}

export function isValidIndianPhone(input: string): boolean {
  const digits = input.replace(/\D/g, '');
  const core =
    digits.startsWith('91') && digits.length === 12
      ? digits.slice(2)
      : digits.startsWith('0') && digits.length === 11
      ? digits.slice(1)
      : digits;
  return /^[6-9]\d{9}$/.test(core);
}

export function maskIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const core = digits.length >= 10 ? digits.slice(-10) : digits;
  if (core.length < 4) {
    return '+91 9XXXX-XXX00';
  }
  return `+91 ${core.slice(0, 2)}XXX-XXX${core.slice(-2)}`;
}

export function isValidPinCode(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin.trim());
}

export function formatPartialLocation(neighborhood: string | undefined, city: string): string {
  const cleanNeighborhood = neighborhood?.trim();
  const cleanCity = city.trim();
  if (cleanNeighborhood && cleanCity) {
    if (cleanNeighborhood.toLowerCase().includes(cleanCity.toLowerCase())) {
      return cleanNeighborhood;
    }
    return `${cleanNeighborhood}, ${cleanCity}`;
  }
  return cleanNeighborhood || cleanCity || 'Location withheld';
}

export function extractNeighborhood(address: string, city: string): string {
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const candidate = parts[parts.length - 1];
    if (candidate.toLowerCase() !== city.trim().toLowerCase()) {
      return candidate;
    }
    return parts[parts.length - 2] || city;
  }
  return parts[0] || city;
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
