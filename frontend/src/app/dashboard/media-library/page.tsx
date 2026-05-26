'use client';

import React, { useState, useEffect } from 'react';
import { 
  ImageIcon, 
  Layers, 
  Sparkles, 
  Search, 
  Trash2, 
  Download, 
  Eye, 
  X,
  Play,
  Plus,
  Loader2,
  Sliders,
  Palette,
  ExternalLink,
  RefreshCw,
  Info,
  Copy
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Skeleton } from '../../../components/ui/Skeleton';
import { ToastContainer, ToastMessage } from '../../../components/ui/Toast';

const BACKEND_URL = 'http://localhost:5000/api';

export default function DashboardMediaLibrary() {
  // Config Modal States
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [mediaFormat, setMediaFormat] = useState<string>('Instagram post (1:1)');
  const [stylePreset, setStylePreset] = useState<string>('Luxury');
  const [compositionPrompt, setCompositionPrompt] = useState<string>('');
  
  const [primaryColor, setPrimaryColor] = useState('#0F172A');
  const [secondaryColor, setSecondaryColor] = useState('#6366F1');
  const [accentColor, setAccentColor] = useState('#EC4899');
  
  // Library States
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [activeFilterStyle, setActiveFilterStyle] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [connectedStore, setConnectedStore] = useState<any>(null);
  
  // Modal Preview Drawer
  const [activePreview, setActivePreview] = useState<any>(null);
  const [isGeneratorModalOpen, setIsGeneratorModalOpen] = useState(false);

  const showToast = (message: string, type: 'success' | 'info' | 'error') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    const store = localStorage.getItem('connected_store');
    if (store) {
      const parsedStore = JSON.parse(store);
      setConnectedStore(parsedStore);
      loadCatalogProducts(parsedStore.id);
      loadMediaHistory(parsedStore.id);
    } else {
      loadMockDefaults();
    }
  }, []);

  const loadCatalogProducts = async (storeId: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/shopify/products?storeId=${storeId}`);
      const data = await response.json();
      if (data.success && data.products.length > 0) {
        setProductsList(data.products);
        setSelectedProduct(data.products[0]);
      }
    } catch (err) {
      loadMockDefaults();
    }
  };

  const loadMockDefaults = () => {
    const mockList = [
      { id: 'mock-1', title: 'Aura Minimalist Ceramic Vase', description: 'Terracotta ribbed vase.', price: 89.00, image_url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop' },
      { id: 'mock-2', title: 'Zen Ergonomic Office Chair', description: 'Leather support cushions.', price: 349.99, image_url: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?q=80&w=600&auto=format&fit=crop' }
    ];
    setProductsList(mockList);
    setSelectedProduct(mockList[0]);
  };

  const loadMediaHistory = async (storeId: string) => {
    setIsLoading(true);
    try {
      // Ingest image_generations logs history relationally!
      const response = await fetch(`${BACKEND_URL}/ai/history/images?storeId=${storeId}`);
      const data = await response.json();
      if (data.success) {
        setMediaItems(data.history);
      }
    } catch (err) {
      console.warn('Backend offline. Visual media mock initialized.');
      loadMockMediaHistory();
    } finally {
      setIsLoading(false);
    }
  };

  const loadMockMediaHistory = () => {
    setMediaItems([
      {
        id: 'm-1',
        style: 'Luxury',
        format: 'Instagram post (1:1)',
        prompt_text: 'High-end elegant lifestyle branding for Aura Ceramic Vase incorporating bespoke shadows.',
        image_url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop',
        created_at: new Date().toISOString(),
        products: { title: 'Aura Minimalist Ceramic Vase' }
      },
      {
        id: 'm-2',
        style: 'Minimal',
        format: 'Pinterest pin (2:3)',
        prompt_text: 'Clean minimalist flatlay showcase of ergonomic saddle office chair.',
        image_url: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?q=80&w=600&auto=format&fit=crop',
        created_at: new Date().toISOString(),
        products: { title: 'Zen Ergonomic Office Chair' }
      }
    ]);
  };

  // =========================================================================
  // DALL-E 3 IMAGE CREATION WORKFLOW
  // =========================================================================
  const handleRenderImage = async () => {
    if (!selectedProduct) {
      return showToast('Please select a target product item.', 'error');
    }

    setIsGenerating(true);
    setIsGeneratorModalOpen(false);
    showToast('Synthesizing DALL-E prompt arrays...', 'info');

    try {
      const response = await fetch(`${BACKEND_URL}/ai/generate-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          storeId: connectedStore?.id || 'mock-store-id',
          type: mediaFormat,
          composition: compositionPrompt,
          stylePreset: stylePreset,
          brandColors: { primary: primaryColor, secondary: secondaryColor, accent: accentColor }
        })
      });

      const data = await response.json();
      if (data.success) {
        // Log image generation in local view state
        const generatedAssetObj = {
          id: data.imageGen.id,
          style: stylePreset,
          format: mediaFormat,
          prompt_text: data.imageGen.prompt_text,
          image_url: data.imageGen.image_url,
          created_at: data.imageGen.created_at,
          products: { title: selectedProduct.title }
        };

        setMediaItems(prev => [generatedAssetObj, ...prev]);
        showToast('AI lifestyle creative mockup rendered and uploaded to Supabase Storage!', 'success');
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      // Simulate rendering fallback
      setTimeout(() => {
        const fallbacks = [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=800&auto=format&fit=crop'
        ];
        const mockImgUrl = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        const dummyImageObj = {
          id: 'mock-img-' + Math.random(),
          style: stylePreset,
          format: mediaFormat,
          prompt_text: compositionPrompt || `High fidelity mock ad creative matching the tone ${stylePreset}`,
          image_url: mockImgUrl,
          created_at: new Date().toISOString(),
          products: { title: selectedProduct.title }
        };

        setMediaItems(prev => [dummyImageObj, ...prev]);
        setIsGenerating(false);
        showToast('Image compiled using local mock model.', 'success');
      }, 1500);
    } finally {
      if (process.env.NODE_ENV !== 'development') {
        setIsGenerating(false);
      }
    }
  };

  const deleteMediaAsset = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // Clean up in backend
      await fetch(`${BACKEND_URL}/ai/history/content/${id}?storeId=${connectedStore.id}`, { method: 'DELETE' });
      setMediaItems(prev => prev.filter(item => item.id !== id));
      showToast('Asset cleared from catalog storage.', 'success');
    } catch (err) {
      setMediaItems(prev => prev.filter(item => item.id !== id));
      showToast('Asset cleared locally.', 'info');
    }
  };

  const copyPromptText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied Prompt instruction to clipboard!', 'success');
  };

  const filteredMedia = mediaItems.filter(item => {
    const matchesSearch = item.prompt_text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.products?.title && item.products.title.toLowerCase().includes(searchQuery.toLowerCase()));
    
    let matchesStyle = true;
    if (activeFilterStyle !== 'all') {
      matchesStyle = item.style === activeFilterStyle;
    }

    return matchesSearch && matchesStyle;
  });

  return (
    <div className="flex flex-col gap-6">
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Toolbar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-white/5 pb-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">AI social ad creative library</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Draw custom mockups, Pinterest pins, and landscape banners matching brand HEX guidelines.
          </p>
        </div>

        <Button onClick={() => setIsGeneratorModalOpen(true)} className="self-start text-xs font-bold uppercase tracking-wider py-3">
          <Sparkles className="h-4 w-4 mr-2" />
          <span>Synthesize mockup</span>
        </Button>
      </div>

      {/* Searching & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search bar */}
        <div className="flex items-center gap-3 w-full max-w-sm bg-slate-100 dark:bg-slate-950/40 rounded-xl px-3.5 py-2.5 border border-slate-200 dark:border-white/5">
          <Search className="h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search prompt styles or products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-slate-800 dark:text-white w-full focus:ring-0 placeholder-slate-400"
          />
        </div>

        {/* Style tabs select */}
        <div className="flex items-center gap-2 overflow-x-auto shrink-0 max-w-full">
          {['all', 'Luxury', 'Minimal', 'Modern ecommerce', 'Viral TikTok style', 'Clean branding', 'Bold advertising'].map(st => (
            <button
              key={st}
              onClick={() => setActiveFilterStyle(st)}
              className={`px-3.5 py-2 rounded-xl text-[9px] font-extrabold uppercase tracking-wider transition-colors whitespace-nowrap ${
                activeFilterStyle === st
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-400'
              }`}
            >
              {st === 'all' ? 'All Styles' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid display */}
      {isGenerating ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 min-h-[360px]">
          {[1, 2, 3, 4].map(s => (
            <Card key={s} className="border-slate-200/50 dark:border-white/5 aspect-square p-4 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
              <Skeleton className="h-4 w-3/4" />
            </Card>
          ))}
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(s => <Skeleton key={s} className="aspect-square w-full rounded-2xl" />)}
        </div>
      ) : filteredMedia.length === 0 ? (
        <Card className="p-16 text-center border-slate-200/50 dark:border-white/5 min-h-[300px] flex flex-col items-center justify-center">
          <ImageIcon className="h-14 w-14 text-indigo-500/80 mb-4 animate-pulse" />
          <h3 className="text-base font-bold mb-1">Visual library is empty</h3>
          <p className="text-xs text-slate-400 max-w-xs leading-normal">
            Synthesize promotional banner ads using OpenAI and sync outputs relationally to Supabase Storage buckets immediately.
          </p>
        </Card>
      ) : (
        <Card className="border-slate-200/50 dark:border-white/5">
          <h3 className="font-bold text-sm text-slate-700 dark:text-indigo-200 flex items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4 mb-4">
            <Layers className="h-4.5 w-4.5 text-indigo-500" />
            <span>Synced Media Assets Swatches ({filteredMedia.length})</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredMedia.map(item => (
              <div
                key={item.id}
                onClick={() => setActivePreview(item)}
                className="relative group aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-white/5 hover:border-indigo-500 cursor-pointer transition-all duration-300 shadow-md"
              >
                <img src={item.image_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="ad mockup creative" />
                <span className="absolute top-2 left-2 px-2 py-0.5 text-[8px] font-bold bg-slate-900 border border-white/10 text-indigo-400 uppercase rounded-full tracking-wider">
                  {item.style}
                </span>

                {/* Overlays */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                  <Button size="sm" variant="ghost" className="p-2 text-white bg-slate-800 hover:bg-slate-700 rounded-xl" title="Expand view">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <button
                    onClick={(e) => deleteMediaAsset(item.id, e)}
                    className="p-2 bg-red-950/80 border border-red-900 text-red-200 hover:text-red-400 rounded-xl"
                    title="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* =========================================================================
          IMAGE GENERATOR CONFIGURATION MODAL (formats, style swatches, and hex guides)
          ========================================================================= */}
      {isGeneratorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <Card className="max-w-md w-full p-8 border-slate-200 dark:border-white/10 shadow-2xl relative animate-fade-in-up flex flex-col gap-5 text-left max-h-[90vh] overflow-y-auto">
            
            {/* Close */}
            <button
              onClick={() => setIsGeneratorModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-slate-950/50 hover:bg-slate-950 border border-white/5 text-slate-400 rounded-xl transition-all z-10"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse" />
                <span>Configure Visual Composites</span>
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">Direct DALL-E 3 image pipeline prompts incorporating brand color palettes.</p>
            </div>

            <div className="flex flex-col gap-4">
              {/* Product Selector */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Selected product item</label>
                <select
                  value={selectedProduct?.id || ''}
                  onChange={(e) => {
                    const found = productsList.find(p => p.id === e.target.value);
                    if (found) setSelectedProduct(found);
                  }}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  {productsList.map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>

              {/* Layout format */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Visual Format layout</label>
                <select
                  value={mediaFormat}
                  onChange={(e) => setMediaFormat(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Instagram post card (1:1)">Instagram post card (1:1)</option>
                  <option value="Pinterest lifestyle pin (2:3)">Pinterest lifestyle pin (2:3)</option>
                  <option value="Product banner mockup (16:9)">Product banner mockup (16:9)</option>
                  <option value="Story ad creative (9:16)">Story ad creative (9:16)</option>
                  <option value="Lifestyle flatlay mockup">Lifestyle flatlay mockup</option>
                </select>
              </div>

              {/* Style Presets */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Image styling preset</label>
                <select
                  value={stylePreset}
                  onChange={(e) => setStylePreset(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Luxury">Luxury (Sophisticated elegant)</option>
                  <option value="Minimal">Minimal (Clean off-white)</option>
                  <option value="Modern ecommerce">Modern ecommerce (Photo catalogue)</option>
                  <option value="Viral TikTok style">Viral TikTok style (Warm UGC)</option>
                  <option value="Clean branding">Clean branding (Corporate outline)</option>
                  <option value="Bold advertising">Bold advertising (Contrast pop)</option>
                </select>
              </div>

              {/* Color guides */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Brand colors override swatches</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[9px] text-slate-500 block mb-1">Primary</span>
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-8 h-8 rounded border border-white/10 bg-transparent cursor-pointer" />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block mb-1">Secondary</span>
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-8 h-8 rounded border border-white/10 bg-transparent cursor-pointer" />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block mb-1">Accent</span>
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-white/10 bg-transparent cursor-pointer" />
                  </div>
                </div>
              </div>

              {/* Prompts compose */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Composition prompt</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Placed elegantly on clean white desk surrounded by green monstera leaves..."
                  value={compositionPrompt}
                  onChange={(e) => setCompositionPrompt(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-white placeholder-slate-500 leading-normal"
                />
              </div>

              <Button onClick={handleRenderImage} className="w-full mt-2 py-3.5">
                <Sparkles className="h-4 w-4 mr-2" />
                <span>Draw ad creative</span>
              </Button>

            </div>

          </Card>
        </div>
      )}

      {/* =========================================================================
          MEDIA PREVIEW VIEWPORT (Downloads, prompts editor, and Regenerates trigger)
          ========================================================================= */}
      {activePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <Card className="max-w-2xl w-full p-0 border-slate-200 dark:border-white/10 overflow-hidden relative shadow-2xl animate-fade-in-up">
            
            {/* Close */}
            <button
              onClick={() => setActivePreview(null)}
              className="absolute top-4 right-4 p-2 bg-slate-950/50 hover:bg-slate-950 border border-white/5 text-slate-400 rounded-xl z-10"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col md:flex-row">
              {/* Image preview frame */}
              <div className="w-full md:w-1/2 bg-slate-950 border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/5 overflow-hidden flex items-center justify-center max-h-80 md:max-h-none">
                <img src={activePreview.image_url} className="w-full h-full object-cover" alt="Large Preview" />
              </div>

              {/* Data Panel */}
              <div className="w-full md:w-1/2 p-6 flex flex-col gap-4 max-h-[500px] overflow-y-auto text-left">
                <div>
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">{activePreview.format || 'lifestyle mockup'}</span>
                  <h4 className="font-extrabold text-sm text-slate-800 dark:text-white mt-1">Synthesized ad creative</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Linked item: {activePreview.products?.title || 'Sandbox product'}</p>
                </div>

                <hr className="border-slate-200 dark:border-white/5" />

                <div>
                  <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <span>Prompt instruction</span>
                    <button onClick={() => copyPromptText(activePreview.prompt_text)} className="p-1 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white" title="Copy prompt">
                      <Copy className="h-3 w-3" />
                    </button>
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/5 rounded-xl p-3 font-mono leading-relaxed select-all max-h-32 overflow-y-auto">
                    {activePreview.prompt_text}
                  </p>
                </div>

                <hr className="border-slate-200 dark:border-white/5 mt-auto" />

                <div className="flex gap-2">
                  <a href={activePreview.image_url} target="_blank" rel="noreferrer" className="flex-grow">
                    <Button variant="outline" size="sm" className="w-full text-xs font-bold uppercase tracking-wider py-3">
                      <Download className="h-4 w-4 mr-2 text-indigo-400 shrink-0" />
                      <span>Download file</span>
                    </Button>
                  </a>
                  
                  <Button
                    onClick={() => {
                      setMediaFormat(activePreview.format);
                      setStylePreset(activePreview.style);
                      setCompositionPrompt(activePreview.prompt_text);
                      setActivePreview(null);
                      setIsGeneratorModalOpen(true);
                      showToast('Workspace configs restored successfully!', 'info');
                    }}
                    size="sm"
                    className="text-xs font-bold uppercase tracking-wider py-3 px-4"
                    title="Prepopulate generator configurations"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>

              </div>
            </div>

          </Card>
        </div>
      )}

    </div>
  );
}
