import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-helium';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function hasValidApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGeminiClient(): GoogleGenAI | null {
  if (!hasValidApiKey()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(error: unknown): { status: number; code: string; message: string } {
  const errObj = error as { status?: number; message?: string; code?: string };
  const rawMessage = errObj?.message || 'Unable to reach Gemini AI service.';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Gemini API permission denied. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'Invalid Gemini API key or request payload. Check Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Gemini API rate limit or quota reached. Try again shortly or use Demo Mode.',
    };
  }
  return {
    status: 502,
    code: 'AI_UPSTREAM_ERROR',
    message: rawMessage,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: hasValidApiKey(), model: GEMINI_MODEL });
  });

  app.get('/api/ai/status', (_req, res) => {
    res.json({
      aiConfigured: hasValidApiKey(),
      model: GEMINI_MODEL,
    });
  });

  app.post('/api/ai/analyze-item', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        message: 'Gemini API key is not configured on the server. Use Demo Mode or configure GEMINI_API_KEY in Secrets.',
      });
    }

    const { imageBase64, mimeType, description, categoryHint, role } = req.body ?? {};

    if (!imageBase64 && (!description || typeof description !== 'string' || !description.trim())) {
      return res.status(400).json({
        code: 'INVALID_INPUT',
        message: 'Provide an uploaded product image or a text description to analyze.',
      });
    }

    if (imageBase64) {
      if (typeof imageBase64 !== 'string' || imageBase64.length > 9_000_000) {
        return res.status(400).json({
          code: 'IMAGE_TOO_LARGE',
          message: 'Uploaded image exceeds the maximum supported size.',
        });
      }
      if (!mimeType || typeof mimeType !== 'string' || !ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
        return res.status(400).json({
          code: 'UNSUPPORTED_MIME_TYPE',
          message: 'Supported image formats are JPEG, PNG, WebP, and GIF.',
        });
      }
    }

    const safeDesc = typeof description === 'string' ? description.trim().slice(0, 600) : '';
    const safeHint = typeof categoryHint === 'string' ? categoryHint.trim().slice(0, 120) : '';
    const safeRole = role === 'buyer' ? 'buyer' : 'seller';

    const systemInstruction = `You are an expert circular-economy repair technician and spare-parts appraiser in India for W2B (Waste2Best).
Analyze the provided product image and/or description.
CRITICAL HONESTY RULES:
1. Never invent or guess an exact model number or manufacturing year if it is not clearly legible or explicitly stated. Return "" for model and null for manufacturingYear when uncertain.
2. Identify the closest category from: "Home Appliances", "Vehicles & Automotive", "Electronics", or provide a clear custom category if outside these three.
3. Generate 5 to 8 realistic, reusable internal or external spare components for this product.
4. Estimate realistic second-hand spare-part resale value in Indian Rupees (INR) for each part based on typical Indian repair market rates.
5. Keep part names concise and standardized (e.g., "Booster Motor", "Power Adapter", "Drain Pump", "Control PCB", "Cooling Fan", "Alternator") so they match marketplace inventory.`;

    const promptText = [
      `User role: ${safeRole === 'buyer' ? 'Buyer looking for a replacement spare part' : 'Seller parting out a broken or unused item'}.`,
      safeHint ? `Category hint: ${safeHint}.` : '',
      safeDesc ? `User notes: ${safeDesc}` : '',
      'Identify the product and list its reusable spare parts with indicative INR resale estimates.',
    ]
      .filter(Boolean)
      .join('\n');

    const inputContent: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (imageBase64 && mimeType) {
      inputContent.push({
        type: 'image',
        mime_type: mimeType,
        data: imageBase64,
      });
    }
    inputContent.push({
      type: 'text',
      text: promptText,
    });

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: inputContent,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              category: { type: 'string' },
              itemName: { type: 'string' },
              brand: { type: 'string' },
              model: { type: 'string' },
              manufacturingYear: { type: ['integer', 'null'] },
              confidenceNote: { type: 'string' },
              parts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    estimatedPriceInr: { type: 'number' },
                    specificationNote: { type: 'string' },
                  },
                  required: ['name', 'estimatedPriceInr', 'specificationNote'],
                },
              },
            },
            required: ['category', 'itemName', 'brand', 'model', 'confidenceNote', 'parts'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({
          code: 'EMPTY_AI_RESPONSE',
          message: 'Gemini returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(raw);
      return res.json({
        source: 'gemini',
        modelUsed: GEMINI_MODEL,
        result: parsed,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({
        code: formatted.code,
        message: formatted.message,
      });
    }
  });

  app.post('/api/ai/estimate-prices', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        message: 'Gemini API key is not configured on the server.',
      });
    }

    const { category, itemName, brand, model, manufacturingYear, parts } = req.body ?? {};
    if (!itemName || !Array.isArray(parts) || parts.length === 0) {
      return res.status(400).json({
        code: 'INVALID_INPUT',
        message: 'Provide itemName and a non-empty parts array.',
      });
    }

    const sanitizedParts = parts
      .slice(0, 20)
      .map((p: { name?: string; condition?: string }) => ({
        name: String(p?.name || '').slice(0, 80),
        condition: String(p?.condition || 'Unknown').slice(0, 20),
      }));

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction:
          'You estimate second-hand spare-part resale prices in Indian Rupees (INR) for circular-economy peer-to-peer marketplaces. Return indicative, realistic Indian market prices rounded to nearest 10 INR.',
        input: JSON.stringify({
          category: String(category || '').slice(0, 60),
          itemName: String(itemName || '').slice(0, 80),
          brand: String(brand || '').slice(0, 60),
          model: String(model || '').slice(0, 60),
          manufacturingYear: manufacturingYear ?? null,
          parts: sanitizedParts,
        }),
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              estimates: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    estimatedPriceInr: { type: 'number' },
                  },
                  required: ['name', 'estimatedPriceInr'],
                },
              },
            },
            required: ['estimates'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      const parsed = raw ? JSON.parse(raw) : { estimates: [] };
      return res.json({
        source: 'gemini',
        modelUsed: GEMINI_MODEL,
        estimates: parsed.estimates || [],
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({
        code: formatted.code,
        message: formatted.message,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`W2B Waste2Best server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start W2B server:', err);
  process.exit(1);
});
