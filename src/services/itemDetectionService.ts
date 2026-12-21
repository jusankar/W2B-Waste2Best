import { PRODUCT_CATEGORIES, SAMPLE_PRESETS } from '../data/categories';
import { DetectedItemResult, SamplePreset } from '../types';
import { analyzeItemWithGemini, AiServiceError } from './geminiService';

export async function fileToBase64AndDataUrl(file: File): Promise<{
  base64: string;
  mimeType: string;
  dataUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIndex = dataUrl.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Invalid image file encoding.'));
        return;
      }
      const base64 = dataUrl.slice(commaIndex + 1);
      resolve({
        base64,
        mimeType: file.type || 'image/jpeg',
        dataUrl,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export function buildResultFromPreset(preset: SamplePreset): DetectedItemResult {
  return {
    category: preset.category,
    itemName: preset.itemName,
    brand: preset.brand,
    model: preset.model,
    manufacturingYear: preset.manufacturingYear,
    confidenceNote:
      'Demo preset loaded. You can edit the brand, model, manufacturing year, and parts before continuing.',
    source: 'demo',
    parts: preset.parts.map((p) => ({ ...p })),
  };
}

export function buildDemoFallbackForCustomInput(params: {
  description?: string;
  categoryHint?: string;
  fileName?: string;
}): DetectedItemResult {
  const combined = `${params.description || ''} ${params.fileName || ''} ${params.categoryHint || ''}`.toLowerCase();

  for (const preset of SAMPLE_PRESETS) {
    const keywords = [
      preset.itemName.toLowerCase(),
      preset.brand.toLowerCase(),
      ...preset.itemName.toLowerCase().split(/[\s/]+/),
    ].filter((w) => w.length > 2);
    if (keywords.some((kw) => combined.includes(kw))) {
      return {
        category: preset.category,
        itemName: preset.itemName,
        brand: '',
        model: '',
        manufacturingYear: null,
        confidenceNote:
          'Demo Mode (Sample AI Response): Model and manufacturing year are left blank so you can enter exact details from your device label.',
        source: 'demo',
        parts: preset.parts.map((p) => ({ ...p })),
      };
    }
  }

  for (const cat of PRODUCT_CATEGORIES) {
    for (const item of cat.sampleItems) {
      const tokens = item.name.toLowerCase().split(/[\s/]+/).filter((t) => t.length > 2);
      if (tokens.some((t) => combined.includes(t))) {
        return {
          category: cat.name,
          itemName: item.name,
          brand: '',
          model: '',
          manufacturingYear: null,
          confidenceNote:
            'Demo Mode (Sample AI Response): Identified probable product type. Please verify brand, model, and year.',
          source: 'demo',
          parts: item.parts.map((partName, idx) => ({
            name: partName,
            estimatedPriceInr: 400 + idx * 180,
            specificationNote: 'Standard OEM-compatible replacement component',
          })),
        };
      }
    }
  }

  const defaultPreset = SAMPLE_PRESETS[0];
  return {
    category: params.categoryHint || defaultPreset.category,
    itemName: params.description?.trim()
      ? params.description.trim().slice(0, 48)
      : defaultPreset.itemName,
    brand: '',
    model: '',
    manufacturingYear: null,
    confidenceNote:
      'Demo Mode (Sample AI Response): Generated common reusable spare parts. Edit or add parts manually as needed.',
    source: 'demo',
    parts: [
      { name: 'Main Control PCB', estimatedPriceInr: 850, specificationNote: 'Primary circuit & logic controller' },
      { name: 'Power Supply / Adapter', estimatedPriceInr: 450, specificationNote: 'AC/DC power module' },
      { name: 'Drive Motor / Pump', estimatedPriceInr: 950, specificationNote: 'Primary electromechanical unit' },
      { name: 'Cooling Fan / Blower', estimatedPriceInr: 380, specificationNote: 'Thermal ventilation assembly' },
      { name: 'Display / Switch Panel', estimatedPriceInr: 520, specificationNote: 'User interface fascia module' },
    ],
  };
}

export async function detectItemAndParts(params: {
  imageBase64?: string;
  mimeType?: string;
  description?: string;
  categoryHint?: string;
  role: 'seller' | 'buyer';
  useDemoMode?: boolean;
  fileName?: string;
}): Promise<DetectedItemResult> {
  if (params.useDemoMode) {
    return buildDemoFallbackForCustomInput({
      description: params.description,
      categoryHint: params.categoryHint,
      fileName: params.fileName,
    });
  }

  try {
    return await analyzeItemWithGemini({
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      description: params.description,
      categoryHint: params.categoryHint,
      role: params.role,
    });
  } catch (error) {
    const err = error as AiServiceError;
    throw err;
  }
}
