import { DetectedItemResult } from '../types';

export interface AiStatusResponse {
  aiConfigured: boolean;
  model: string;
}

export interface AnalyzeItemPayload {
  imageBase64?: string;
  mimeType?: string;
  description?: string;
  categoryHint?: string;
  role: 'seller' | 'buyer';
}

export interface AiServiceError extends Error {
  code?: string;
  status?: number;
}

export async function fetchAiStatus(): Promise<AiStatusResponse> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) {
      return { aiConfigured: false, model: 'gemini-helium' };
    }
    return (await res.json()) as AiStatusResponse;
  } catch {
    return { aiConfigured: false, model: 'gemini-helium' };
  }
}

export async function analyzeItemWithGemini(
  payload: AnalyzeItemPayload
): Promise<DetectedItemResult> {
  const res = await fetch('/api/ai/analyze-item', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      data?.message || 'AI item analysis failed. Please try again or select a sample preset.'
    ) as AiServiceError;
    err.code = data?.code || 'AI_ERROR';
    err.status = res.status;
    throw err;
  }

  const parsed = data.result || {};
  return {
    category: parsed.category || payload.categoryHint || 'Home Appliances',
    itemName: parsed.itemName || 'Identified Product',
    brand: parsed.brand || '',
    model: parsed.model || '',
    manufacturingYear:
      typeof parsed.manufacturingYear === 'number' ? parsed.manufacturingYear : null,
    confidenceNote:
      parsed.confidenceNote ||
      'Review detected details carefully. Edit brand, model, or year if not visible on the product label.',
    source: 'gemini',
    modelUsed: data.modelUsed,
    parts: Array.isArray(parsed.parts)
      ? parsed.parts.map((p: { name?: string; estimatedPriceInr?: number; specificationNote?: string }) => ({
          name: String(p.name || 'Component').trim(),
          estimatedPriceInr: Math.max(50, Math.round(Number(p.estimatedPriceInr) || 350)),
          specificationNote: p.specificationNote ? String(p.specificationNote) : undefined,
        }))
      : [],
  };
}

export async function estimatePartPricesWithGemini(input: {
  category: string;
  itemName: string;
  brand: string;
  model: string;
  manufacturingYear: number | null;
  parts: Array<{ name: string; condition: string }>;
}): Promise<Array<{ name: string; estimatedPriceInr: number }>> {
  const res = await fetch('/api/ai/estimate-prices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || 'AI price estimation failed.') as AiServiceError;
    err.code = data?.code;
    err.status = res.status;
    throw err;
  }
  return Array.isArray(data.estimates) ? data.estimates : [];
}
