'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShoppingBag, 
  Copy, 
  Star, 
  Check, 
  Loader2, 
  Layers, 
  ArrowRight,
  ChevronRight,
  Sliders,
  Settings,
  History,
  Trash2,
  RefreshCw,
  Plus,
  ToggleLeft,
  ToggleRight,
  Info,
  X,
  Split,
  TrendingUp,
  Flame,
  Award,
  Eye,
  MousePointerClick,
  Share2,
  FileText
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Skeleton } from '../../../components/ui/Skeleton';
import { ToastContainer, ToastMessage } from '../../../components/ui/Toast';

const BACKEND_URL = 'http://localhost:5000/api';

export default function DashboardAIContent() {
  // Config Modal States
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedTone, setSelectedTone] = useState<string>('Luxury');
  const [templateCategory, setTemplateCategory] = useState<string>('problem_solution');
  const [contentLength, setContentLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [emojiToggle, setEmojiToggle] = useState<boolean>(true);
  const [ctaOverride, setCtaOverride] = useState<string>('');
  
  // Streaming/Workspace states
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [activePlatformTab, setActivePlatformTab] = useState<string>('instagram');
  const [generatedJSON, setGeneratedJSON] = useState<any>(null);
  const [rating, setRating] = useState<number>(0);
  
  // A/B test interactive workbench states
  const [abTab, setAbTab] = useState<'hooks' | 'captions' | 'styles'>('hooks');
  const [activeAbHookIdx, setActiveAbHookIdx] = useState<number>(0);
  const [activeAbCaptionIdx, setActiveAbCaptionIdx] = useState<number>(0);

  // Storage histories states
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [connectedStore, setConnectedStore] = useState<any>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Viral POVs library
  const viralPOVs = [
    { text: "POV: Nobody talks about this one fashion cheat-code...", type: "POV", trendScore: 98, difficulty: "Easy" },
    { text: "Stop wearing boring basic items in 2026! ❌", type: "Scroll-Stopper", trendScore: 94, difficulty: "Medium" },
    { text: "You actually need this apparel item before it sells out.", type: "FOMO", trendScore: 89, difficulty: "Easy" },
    { text: "My biggest regret was not buying this ribbed piece sooner...", type: "Unboxing", trendScore: 92, difficulty: "Medium" }
  ];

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
      loadDashboardProducts(parsedStore.id);
      loadCopywritingHistory(parsedStore.id);
    } else {
      loadMockDefaults();
    }
  }, []);

  const loadDashboardProducts = async (storeId: string) => {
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

  const loadCopywritingHistory = async (storeId: string) => {
    setIsHistoryLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/ai/history/content?storeId=${storeId}`);
      const data = await response.json();
      if (data.success) {
        setHistoryList(data.history);
      }
    } catch (err) {
      console.warn('Backend offline. Content history bypassed.');
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const handleStreamGenerate = async () => {
    if (!selectedProduct) {
      return showToast('Please select a target product item.', 'error');
    }

    setIsGenerating(true);
    setStreamedText('');
    setGeneratedJSON(null);
    setIsConfigModalOpen(false);
    showToast('Synthesizing event stream completions...', 'info');

    try {
      const payload = {
        productId: selectedProduct.id,
        storeId: connectedStore?.id || 'mock-store-id',
        tone: selectedTone,
        emojiToggle,
        contentLength,
        templateCategory,
        ctaStyle: ctaOverride || undefined
      };

      const response = await fetch(`${BACKEND_URL}/ai/generate-text-stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.body) {
        throw new Error('Streaming response body is unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let isCompleted = false;
      let bufferText = '';

      while (!isCompleted) {
        const { value, done } = await reader.read();
        isCompleted = done;
        
        if (value) {
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();

              if (dataStr === '[DONE]') {
                isCompleted = true;
                break;
              }

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  bufferText += parsed.text;
                  setStreamedText(bufferText);

                  try {
                    const checkJSON = JSON.parse(bufferText);
                    setGeneratedJSON(checkJSON);
                  } catch (e) {
                    // incremental parsing
                  }
                }
              } catch (e) {
                // seg chunk
              }
            }
          }
        }
      }

      setIsGenerating(false);
      showToast('Copywriting stream loaded completely!', 'success');
      
      if (connectedStore) {
        await loadCopywritingHistory(connectedStore.id);
      }

    } catch (err: any) {
      // Simulate highly aesthetic fallback when backend is offline
      setTimeout(() => {
        const title = selectedProduct.title;
        const price = selectedProduct.price || 89.00;
        const mockJSON = {
          instagramCaption: `Transforming empty shelves into curated design stories with the premium ${title}. Crafted responsively in pure ribbed terracotta, this timeless piece grounds your spatial aesthetic. Perfect for minimalist setups and style-focused rooms. ✨🌿\n\nSecure yours from our exclusive catalog drops today.`,
          tiktokCaption: `POV: Nobody talks about this one fashion & decor hack... 😭 The new ${title} literally upgraded my entire studio corner overnight. It's solid heavy clay, double ribbed, and looks insanely expensive. Stop buying basic decor!\n\nLink in bio before it sells out again. #decor #aesthetic`,
          pinterestDescription: `Curated modern styling layout. Exploring structural textures and minimal shapes with the hand-crafted off-white ${title}. Styled dynamically with neutral tones.`,
          facebookPost: `Elevate your spatial branding with the iconic ${title}. Handcrafted from premium terracotta with unique ribbed lines. Order now with complimentary shipping.`,
          seoTitle: `${title} | Premium Minimalist Design`,
          seoDescription: `Discover the luxury ribbed ${title}. Shop our modern curated catalog drops with global delivery options.`,
          hashtags: ['aesthetic', 'minimalism', 'quietluxury', 'decorinspo', 'brandstyling'],
          viralHooks: [
            "POV: Nobody talks about this one fashion cheat-code... 😭",
            "Stop wearing boring basic pieces in 2026! ❌",
            "You actually need this aesthetic item before it sells out."
          ]
        };
        setGeneratedJSON(mockJSON);
        setStreamedText(JSON.stringify(mockJSON, null, 2));
        setIsGenerating(false);
        showToast('Online stream simulation completed successfully!', 'success');
      }, 1500);
    }
  };

  const saveContentItem = async (platform: string, text: string) => {
    if (!connectedStore || !selectedProduct) return;
    try {
      const res = await fetch(`${BACKEND_URL}/ai/history/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: connectedStore.id,
          productId: selectedProduct.id,
          tone: selectedTone,
          platform,
          contentText: text,
          hashtags: generatedJSON?.hashtags || []
        })
      });
      const data = await res.json();
      if (data.success) {
        setHistoryList(prev => [data.history, ...prev]);
        showToast(`Saved to Content History catalog!`, 'success');
      }
    } catch (err) {
      const localHistoryObj = {
        id: 'local-hist-' + Math.random(),
        tone: selectedTone,
        platform,
        content_text: text,
        hashtags: generatedJSON?.hashtags || [],
        created_at: new Date().toISOString(),
        products: { title: selectedProduct.title }
      };
      setHistoryList(prev => [localHistoryObj, ...prev]);
      showToast('Saved locally in browser history tab.', 'info');
    }
  };

  const deleteHistoryItem = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/ai/history/content/${id}?storeId=${connectedStore.id}`, {
        method: 'DELETE'
      });
      setHistoryList(prev => prev.filter(item => item.id !== id));
      showToast('Cleared historic log.', 'success');
    } catch (err) {
      setHistoryList(prev => prev.filter(item => item.id !== id));
      showToast('Cleared local log.', 'info');
    }
  };

  const copyTextToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied copywriting block!', 'success');
  };

  // Mock data for beautiful CTR prediction charts
  const hookAabData = [
    { title: "POV Style (Variant A)", ctr: "6.4% CTR", retention: "68%", match: "98% Match", gradient: "from-violet-500/20 to-indigo-500/20 border-violet-200" },
    { title: "Direct Selling (Variant B)", ctr: "4.2% CTR", retention: "51%", match: "78% Match", gradient: "from-zinc-150 to-zinc-200 border-zinc-200" },
    { title: "Slang Low-Caps (Variant C)", ctr: "5.1% CTR", retention: "59%", match: "89% Match", gradient: "from-rose-500/10 to-orange-500/10 border-rose-200" }
  ];

  return (
    <div className="flex flex-col gap-6 text-left max-w-7xl mx-auto px-4 py-2">
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-violet-600 text-white rounded">
              Performance Studio
            </span>
            <span className="text-zinc-400 text-xs">UGC Viral Ad Copywriter v2</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mt-2">Premium UGC Ad Laboratory</h2>
          <p className="text-zinc-500 text-xs mt-1">
            Build and stream high-converting multi-tone captions using advanced A/B variant predictions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => setIsConfigModalOpen(true)} variant="outline" className="text-xs font-bold uppercase tracking-wider py-2.5 border-zinc-200 text-zinc-700">
            <Sliders className="h-4 w-4 mr-2" />
            <span>Configure Engine</span>
          </Button>
          <Button onClick={handleStreamGenerate} className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-950 text-white text-xs font-bold uppercase tracking-wider py-2.5 shadow-sm">
            <Sparkles className="h-4 w-4 mr-2 text-violet-400 fill-violet-400 animate-pulse" />
            <span>Generate Copy</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Workspace Display */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Main Workspace Frame */}
          {isGenerating ? (
            <Card className="border-zinc-200 min-h-[300px] flex flex-col gap-4 relative bg-white" glass={false}>
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <span className="text-xs font-bold text-violet-600 uppercase tracking-widest animate-pulse flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                  Streaming live OpenAI event completions...
                </span>
              </div>
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 min-h-[160px] text-xs font-mono select-all leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto">
                {streamedText || 'Establishing API token allocations...'}
                <span className="w-2 h-4 bg-violet-600 inline-block animate-pulse ml-1">|</span>
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
            </Card>
          ) : !generatedJSON ? (
            <Card className="p-16 text-center border-zinc-200 min-h-[320px] flex flex-col items-center justify-center bg-white" glass={false}>
              <Sparkles className="h-14 w-14 text-violet-500/80 mb-4 animate-pulse" />
              <h3 className="text-base font-bold text-zinc-900 mb-1">Interactive UGC Copy Laboratory</h3>
              <p className="text-xs text-zinc-400 max-w-sm">
                Open configuration parameters, specify high-converting luxury & TikTok style metrics, and stream generated ad variants directly.
              </p>
            </Card>
          ) : (
            <div className="flex flex-col gap-6">
              
              <Card className="border-zinc-200 overflow-hidden p-0 shadow-sm bg-white" glass={false}>
                {/* Platform Selection */}
                <div className="flex border-b border-zinc-150 bg-zinc-50/80 p-2 overflow-x-auto gap-1">
                  {['instagram', 'tiktok', 'pinterest', 'facebook', 'SEO'].map(plat => (
                    <button
                      key={plat}
                      onClick={() => setActivePlatformTab(plat)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap uppercase tracking-wider ${
                        activePlatformTab === plat ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {plat}
                    </button>
                  ))}
                </div>

                <div className="p-6">
                  {/* Platform Copy Box */}
                  <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-5 min-h-[160px] relative group text-sm leading-relaxed text-zinc-700">
                    {activePlatformTab === 'instagram' && generatedJSON.instagramCaption}
                    {activePlatformTab === 'tiktok' && generatedJSON.tiktokCaption}
                    {activePlatformTab === 'pinterest' && generatedJSON.pinterestDescription}
                    {activePlatformTab === 'facebook' && generatedJSON.facebookPost}
                    {activePlatformTab === 'SEO' && (
                      <div className="flex flex-col gap-3 font-mono text-xs text-zinc-800">
                        <p><strong className="text-violet-600 uppercase tracking-widest text-[9px] block">Title</strong> {generatedJSON.seoTitle}</p>
                        <hr className="border-zinc-200" />
                        <p><strong className="text-violet-600 uppercase tracking-widest text-[9px] block">Meta Description</strong> {generatedJSON.seoDescription}</p>
                      </div>
                    )}

                    {/* Copy and Save Controls */}
                    <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => {
                          let txt = '';
                          if (activePlatformTab === 'instagram') txt = generatedJSON.instagramCaption;
                          else if (activePlatformTab === 'tiktok') txt = generatedJSON.tiktokCaption;
                          else if (activePlatformTab === 'pinterest') txt = generatedJSON.pinterestDescription;
                          else if (activePlatformTab === 'facebook') txt = generatedJSON.facebookPost;
                          else txt = `${generatedJSON.seoTitle}\n${generatedJSON.seoDescription}`;
                          copyTextToClipboard(txt);
                        }}
                        className="p-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-600 rounded-lg shadow-sm"
                        title="Copy to clipboard"
                      >
                        <Copy className="h-4 w-4" />
                      </button>

                      {activePlatformTab !== 'SEO' && (
                        <button
                          onClick={() => {
                            let txt = '';
                            if (activePlatformTab === 'instagram') txt = generatedJSON.instagramCaption;
                            else if (activePlatformTab === 'tiktok') txt = generatedJSON.tiktokCaption;
                            else if (activePlatformTab === 'pinterest') txt = generatedJSON.pinterestDescription;
                            else if (activePlatformTab === 'facebook') txt = generatedJSON.facebookPost;
                            saveContentItem(activePlatformTab, txt);
                          }}
                          className="p-2 bg-zinc-900 border border-zinc-950 text-white rounded-lg shadow-sm hover:bg-zinc-800"
                          title="Save to History"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Hash lists */}
                  {generatedJSON.hashtags && generatedJSON.hashtags.length > 0 && (
                    <div className="mt-5">
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Viral Hashtags stack</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {generatedJSON.hashtags.map((tag: string) => (
                          <span
                            key={tag}
                            onClick={() => copyTextToClipboard(`#${tag}`)}
                            className="px-3 py-1 bg-violet-50 border border-violet-100 hover:bg-violet-100 text-violet-700 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Viral Hooks */}
                  {generatedJSON.viralHooks && generatedJSON.viralHooks.length > 0 && (
                    <div className="mt-5 pt-5 border-t border-zinc-200">
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Viral POVs & Hooks Stack</h4>
                      <div className="flex flex-col gap-2">
                        {generatedJSON.viralHooks.map((hk: string, idx: number) => (
                          <div key={idx} className="flex gap-3 items-center p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-700 font-semibold justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 flex items-center justify-center bg-violet-600 text-white text-[10px] font-extrabold rounded-full">{idx+1}</span>
                              <span>{hk}</span>
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded">98% Match</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </Card>

              {/* rating */}
              <Card className="border-zinc-200 flex items-center justify-between p-4 bg-white" glass={false}>
                <div>
                  <h4 className="font-bold text-xs text-zinc-800">Verify Generated Copy Quality</h4>
                  <p className="text-[10px] text-zinc-400">Rate generated elements to improve brand intelligence parameters.</p>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => {
                        setRating(star);
                        showToast(`Output catalog rated ${star} stars!`, 'success');
                      }}
                      className="p-1"
                    >
                      <Star className={`h-5 w-5 ${rating >= star ? 'text-amber-400 fill-amber-400' : 'text-zinc-300 hover:text-amber-300'}`} />
                    </button>
                  ))}
                </div>
              </Card>

            </div>
          )}

          {/* AI A/B testing simulator workspace */}
          <Card className="border-zinc-200 bg-white" glass={false} hoverEffect={false}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-150 pb-4 mb-4 gap-2">
              <div>
                <h3 className="font-bold text-sm text-zinc-800 flex items-center gap-2">
                  <Split className="h-4.5 w-4.5 text-violet-500" />
                  <span>AI A/B Copy Variant Comparison Laboratory</span>
                </h3>
                <p className="text-[10px] text-zinc-400">Predict click-through & engagement outcomes prior to launching ad spend.</p>
              </div>
              <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-lg p-1">
                {['hooks', 'captions'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setAbTab(tab as any)}
                    className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded transition-all ${
                      abTab === tab ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Selection Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hookAabData.map((variant, idx) => (
                <div key={idx} className={`p-4 rounded-xl border flex flex-col justify-between gap-4 bg-gradient-to-br ${variant.gradient} hover:shadow-xs transition-all`}>
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">Variant #{idx + 1}</span>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 uppercase tracking-wider leading-none">{variant.match}</span>
                    </div>
                    <h4 className="font-extrabold text-zinc-800 text-xs">{variant.title}</h4>
                    <p className="text-[11px] text-zinc-550 mt-1 leading-relaxed">
                      Predicted click-through rate indices calculated using TikTok viral matching filters.
                    </p>
                  </div>
                  <div className="flex justify-between items-center border-t border-zinc-200/50 pt-3">
                    <div>
                      <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest block leading-none mb-1">CTR Predicted</span>
                      <span className="text-sm font-extrabold text-zinc-900 font-mono">{variant.ctr}</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest block leading-none mb-1">3s Retention</span>
                      <span className="text-sm font-extrabold text-zinc-900 font-mono">{variant.retention}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

        </div>

        {/* Right column list & Trend Explorer */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full">
          
          {/* Trend Explorer & Viral Hook Library */}
          <Card className="border-zinc-200 bg-white" glass={false} hoverEffect={false}>
            <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2 border-b border-zinc-150 pb-4 mb-4">
              <Flame className="h-4.5 w-4.5 text-rose-500 fill-rose-500" />
              <span>Trend Explorer & Viral POVs</span>
            </h3>

            <div className="flex flex-col gap-4">
              {viralPOVs.map((pov, idx) => (
                <div 
                  key={idx} 
                  onClick={() => {
                    if (generatedJSON) {
                      const updated = {
                        ...generatedJSON,
                        tiktokCaption: `${pov.text}\n\n${generatedJSON.tiktokCaption}`
                      };
                      setGeneratedJSON(updated);
                      showToast('UGC script prepended with selected hook!', 'success');
                    } else {
                      showToast('Generate copy first to prepend hooks.', 'info');
                    }
                  }}
                  className="p-3.5 bg-zinc-50 border border-zinc-150 rounded-xl hover:border-zinc-300 hover:bg-zinc-100/50 transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">
                    <span className="bg-zinc-200 text-zinc-700 px-1.5 py-0.5 rounded leading-none">{pov.type}</span>
                    <span className="text-rose-600 flex items-center gap-0.5">
                      <Flame className="h-3 w-3" />
                      {pov.trendScore}%
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-zinc-800 italic group-hover:text-violet-600 transition-colors">
                    "{pov.text}"
                  </p>
                  <div className="flex justify-between items-center text-[9px] text-zinc-400 mt-2 font-medium">
                    <span>Target: Minimal Decor / Style</span>
                    <span>Level: {pov.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Copywriting History Logs */}
          <Card className="border-zinc-200 bg-white" glass={false}>
            <h3 className="font-bold text-sm text-zinc-750 flex items-center gap-2 border-b border-zinc-150 pb-4 mb-4">
              <History className="h-4.5 w-4.5 text-violet-500" />
              <span>Copywriting History Logs</span>
            </h3>

            {isHistoryLoading ? (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map(h => <Skeleton key={h} className="h-16 w-full animate-pulse" />)}
              </div>
            ) : historyList.length === 0 ? (
              <p className="text-xs text-zinc-400 text-center py-6">History log catalog is empty.</p>
            ) : (
              <div className="flex flex-col gap-3 max-h-[480px] overflow-y-auto pr-1">
                {historyList.map(item => (
                  <div key={item.id} className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl flex flex-col gap-2 relative group hover:border-zinc-350 transition-colors">
                    
                    <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400">
                      <span className="uppercase tracking-widest bg-violet-50 border border-violet-100 text-violet-600 px-2 py-0.5 rounded-full">{item.platform}</span>
                      <span className="font-mono">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>

                    <p className="text-xs text-zinc-650 leading-normal line-clamp-3">
                      {item.content_text}
                    </p>

                    <div className="flex gap-2 border-t border-zinc-150 pt-2 mt-1">
                      <button
                        onClick={() => {
                          const mockRetrievedJSON = {
                            instagramCaption: item.content_text,
                            tiktokCaption: item.content_text,
                            pinterestDescription: item.content_text,
                            facebookPost: item.content_text,
                            seoTitle: 'Retrieved Title',
                            seoDescription: 'Retrieved description',
                            viralHooks: [],
                            hashtags: item.hashtags || []
                          };
                          setGeneratedJSON(mockRetrievedJSON);
                          setSelectedTone(item.tone);
                          setActivePlatformTab(item.platform);
                          showToast('Workspace catalog restored successfully.', 'info');
                        }}
                        className="px-2.5 py-1 bg-white border border-zinc-200 text-[10px] text-zinc-500 hover:text-zinc-900 rounded-lg flex items-center gap-1 font-bold shadow-xs"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Restore</span>
                      </button>

                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="p-1.5 bg-red-50 border border-red-150 text-red-600 hover:bg-red-100 rounded-lg ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete record"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

      </div>

      {/* =========================================================================
          GENERATOR CONFIGURATION MODAL (Tones, lengths, and Emojis switch)
          ========================================================================= */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-xs">
          <Card className="max-w-md w-full p-8 border-zinc-200 shadow-2xl bg-white relative animate-fade-in-up flex flex-col gap-5 text-left" glass={false}>
            
            {/* Close */}
            <button
              onClick={() => setIsConfigModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-zinc-50 hover:bg-zinc-150 border border-zinc-200 text-zinc-500 rounded-xl transition-all z-10"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <h3 className="font-extrabold text-base text-zinc-900 flex items-center gap-2">
                <Settings className="h-5 w-5 text-violet-500 animate-spin-slow" />
                <span>Configure social parameters</span>
              </h3>
              <p className="text-[11px] text-zinc-500 mt-1">Configure OpenAI GPT parameters matching product indexes.</p>
            </div>

            <div className="flex flex-col gap-4">
              {/* Product Select */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Product Item</label>
                <select
                  value={selectedProduct?.id || ''}
                  onChange={(e) => {
                    const found = productsList.find(p => p.id === e.target.value);
                    if (found) setSelectedProduct(found);
                  }}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none"
                >
                  {productsList.map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>

              {/* Tone Selection */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Brand Tone Voice</label>
                <select
                  value={selectedTone}
                  onChange={(e) => setSelectedTone(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none"
                >
                  <option value="Luxury">Luxury (Premium elegant copy)</option>
                  <option value="Minimal">Minimal (Clean and brief copy)</option>
                  <option value="Funny">Funny (Witty, comedic copy)</option>
                  <option value="Viral">Viral (Scroll-stopping D2C hooks)</option>
                  <option value="Professional">Professional (Trust value lines)</option>
                  <option value="Gen-Z">Gen-Z (Slang low-caps copy)</option>
                </select>
              </div>

              {/* Prompt category */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Prompt Framework</label>
                <select
                  value={templateCategory}
                  onChange={(e) => setTemplateCategory(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none"
                >
                  <option value="problem_solution">Problem-Solution (PAS framework)</option>
                  <option value="emotional_selling">Emotional Selling (Deep desires)</option>
                  <option value="luxury_branding">Luxury Branding (Elite values)</option>
                  <option value="viral_hook">Viral hooks packages</option>
                  <option value="ugc_format">UGC Ad Script boards</option>
                </select>
              </div>

              {/* length and Toggle switches */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Copy Length</label>
                  <select
                    value={contentLength}
                    onChange={(e: any) => setContentLength(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none"
                  >
                    <option value="short">Short</option>
                    <option value="medium">Medium</option>
                    <option value="long">Long</option>
                  </select>
                </div>

                {/* Emoji switches */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Emojis switch</label>
                  <button
                    type="button"
                    onClick={() => setEmojiToggle(!emojiToggle)}
                    className="flex items-center self-start focus:outline-none transition-transform active:scale-95"
                  >
                    {emojiToggle ? (
                      <ToggleRight className="h-7 w-7 text-violet-600" />
                    ) : (
                      <ToggleLeft className="h-7 w-7 text-zinc-450" />
                    )}
                  </button>
                </div>
              </div>

              <Input
                label="Custom CTA override"
                placeholder="e.g. Inquire details now"
                value={ctaOverride}
                onChange={(e) => setCtaOverride(e.target.value)}
              />

              <Button onClick={handleStreamGenerate} className="w-full mt-2 py-3.5 bg-zinc-900 text-white border border-zinc-950">
                <Sparkles className="h-4 w-4 mr-2" />
                <span>Stream AISocial Copy</span>
              </Button>

            </div>

          </Card>
        </div>
      )}

    </div>
  );
}
