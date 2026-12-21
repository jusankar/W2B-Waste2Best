import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, SAMPLE_PRESETS } from '../../data/categories';
import { useMarketplace } from '../../hooks/useMarketplace';
import { AiServiceError } from '../../services/geminiService';
import {
  buildDemoFallbackForCustomInput,
  buildResultFromPreset,
  detectItemAndParts,
  fileToBase64AndDataUrl,
} from '../../services/itemDetectionService';
import { DetectedItemResult, SamplePreset } from '../../types';

interface ItemScannerProps {
  role: 'seller' | 'buyer';
  ctaLabel: string;
  onDetected: (result: DetectedItemResult & { imageUrl: string; illustrationKey?: string }) => void;
}

export const ItemScanner: React.FC<ItemScannerProps> = ({ role, ctaLabel, onDetected }) => {
  const { aiConfigured } = useMarketplace();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'upload' | 'sample'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('');
  const [categoryHint, setCategoryHint] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SAMPLE_PRESETS[0].id);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showDemoFallbackOffer, setShowDemoFallbackOffer] = useState(false);

  const isSeller = role === 'seller';
  const primaryBtn = isSeller
    ? 'bg-emerald-600 hover:bg-emerald-700 text-white focus-visible:ring-emerald-700'
    : 'bg-blue-700 hover:bg-blue-800 text-white focus-visible:ring-blue-700';
  const activeTabBtn = isSeller
    ? 'bg-white text-emerald-800 shadow-xs'
    : 'bg-white text-blue-800 shadow-xs';
  const activeBorder = isSeller ? 'border-emerald-600 bg-emerald-50/40' : 'border-blue-700 bg-blue-50/40';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setShowDemoFallbackOffer(false);

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setErrorMsg('Please upload a JPEG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setErrorMsg('Please choose an image smaller than 6 MB.');
      return;
    }

    try {
      const encoded = await fileToBase64AndDataUrl(file);
      setSelectedFile(file);
      setPreviewUrl(encoded.dataUrl);
      setImageBase64(encoded.base64);
      setMimeType(encoded.mimeType);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleAnalyzeUpload = async (forceDemo = false) => {
    setErrorMsg('');
    setShowDemoFallbackOffer(false);

    if (!imageBase64 && !description.trim()) {
      setErrorMsg('Please upload a product photo or enter a product description.');
      return;
    }

    setLoading(true);
    try {
      const detected = await detectItemAndParts({
        imageBase64: imageBase64 || undefined,
        mimeType: mimeType || undefined,
        description: description.trim() || undefined,
        categoryHint: categoryHint || undefined,
        role,
        useDemoMode: forceDemo,
        fileName: selectedFile?.name,
      });

      onDetected({
        ...detected,
        imageUrl: previewUrl || '',
        illustrationKey: detected.itemName.toLowerCase(),
      });
    } catch (error) {
      const err = error as AiServiceError;
      if (err.code === 'AI_NOT_CONFIGURED' || err.status === 503) {
        setErrorMsg(
          'Live Gemini AI key is not configured on the server. You can run Demo Mode to preview sample AI item detection immediately.'
        );
        setShowDemoFallbackOffer(true);
      } else {
        setErrorMsg(err.message || 'Could not analyze item. Try Demo Mode or select a sample preset.');
        setShowDemoFallbackOffer(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunDemoFallback = () => {
    const detected = buildDemoFallbackForCustomInput({
      description,
      categoryHint,
      fileName: selectedFile?.name,
    });
    onDetected({
      ...detected,
      imageUrl: previewUrl || '',
      illustrationKey: detected.itemName.toLowerCase(),
    });
  };

  const handleSelectPreset = (preset: SamplePreset) => {
    setSelectedPresetId(preset.id);
  };

  const handleUseSelectedPreset = () => {
    const preset = SAMPLE_PRESETS.find((p) => p.id === selectedPresetId) || SAMPLE_PRESETS[0];
    const detected = buildResultFromPreset(preset);
    onDetected({
      ...detected,
      imageUrl: preset.imageUrl,
      illustrationKey: preset.illustrationKey,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {isSeller ? 'Scan or Select Item to Part Out' : 'Scan or Select Your Product'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {aiConfigured
              ? 'Upload an item photo for Gemini AI detection or choose a ready-to-test sample preset.'
              : 'Upload an image (uses Demo AI fallback if no server key is set) or choose a ready-to-test sample preset.'}
          </p>
        </div>

        {/* Mode Segmented Control */}
        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0 self-start">
          <button
            type="button"
            onClick={() => setTab('upload')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'upload' ? activeTabBtn : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upload Item Image
          </button>
          <button
            type="button"
            onClick={() => setTab('sample')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'sample' ? activeTabBtn : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Select Sample Item
          </button>
        </div>
      </div>

      {tab === 'upload' ? (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upload Dropzone + Preview */}
          <div className="lg:col-span-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewUrl ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={previewUrl}
                    alt="Uploaded item preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2 bg-white border-t border-slate-200">
                  <span className="text-xs text-slate-600 truncate">
                    {selectedFile?.name || 'Uploaded image'}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-semibold text-slate-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Change photo
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-[4/3] border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl bg-slate-50/70 flex flex-col items-center justify-center p-6 text-center transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 mb-3">
                  <Camera className="w-6 h-6" />
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  Click to upload product photo
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  JPEG, PNG, or WebP up to 6 MB
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
                  <Upload className="w-3.5 h-3.5" />
                  Browse files
                </span>
              </button>
            )}
          </div>

          {/* Context & Scan Controls */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category Hint (Optional — supports custom items too)
                </label>
                <select
                  value={categoryHint}
                  onChange={(e) => setCategoryHint(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">Auto-detect category</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  <option value="Custom / Industrial Machinery">
                    Custom / Industrial Machinery
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Name, Brand, or Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Kent Grand Plus RO Water Purifier 2022, membrane expired but motor and adapter work..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  AI will never invent an exact model number or year unless legible or provided by you.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
                {showDemoFallbackOffer && (
                  <button
                    type="button"
                    onClick={handleRunDemoFallback}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-700 hover:bg-amber-800 text-white font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Use Demo AI Sample Identification
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleAnalyzeUpload(!aiConfigured)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${primaryBtn}`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing item...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {ctaLabel}
                  </>
                )}
              </button>

              {!aiConfigured && (
                <span className="text-xs text-slate-500">
                  Demo Mode active (runs instant sample AI detection without API key)
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {SAMPLE_PRESETS.map((preset) => {
              const selected = preset.id === selectedPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left rounded-xl border p-3 transition-all cursor-pointer flex flex-col justify-between ${
                    selected
                      ? activeBorder
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 mb-3">
                      <img
                        src={preset.imageUrl}
                        alt={preset.itemName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-xs text-slate-500">{preset.category}</div>
                    <div className="mt-0.5 font-display text-sm font-bold text-slate-900">
                      {preset.itemName}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600">
                      {preset.brand} · {preset.manufacturingYear}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-500">{preset.parts.length} parts</span>
                    {selected && (
                      <CheckCircle2
                        className={`w-4 h-4 ${isSeller ? 'text-emerald-600' : 'text-blue-700'}`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Demo Mode Preset · Realistic sample components ready to customize
            </span>
            <button
              type="button"
              onClick={handleUseSelectedPreset}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${primaryBtn}`}
            >
              <Sparkles className="w-4 h-4" />
              {ctaLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
