'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, 
  Sparkles, 
  Sliders, 
  Layers, 
  RefreshCw, 
  CheckCircle2, 
  Trash2, 
  Clock, 
  Play, 
  Pause,
  ChevronRight,
  Info,
  Loader2,
  Tv,
  Check,
  Download,
  Flame,
  Volume2,
  Music,
  UserCheck,
  Type,
  Split,
  BarChart3,
  Undo
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Skeleton } from '../../../components/ui/Skeleton';
import { ToastContainer, ToastMessage } from '../../../components/ui/Toast';

const BACKEND_URL = 'http://localhost:5000/api';

type VideoTab = 'ugc_studio' | 'ab_test' | 'trends' | 'timeline';

export default function DashboardAIVideo() {
  const [storeObj, setStoreObj] = useState<any>(null);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<VideoTab>('ugc_studio');
  
  // Interactive settings
  const [selectedStyle, setSelectedStyle] = useState<string>('genz_tiktok');
  const [selectedVoice, setSelectedVoice] = useState<string>('sara_fry');
  const [subtitleStyle, setSubtitleStyle] = useState<string>('vogue_serif');
  const [bgMusic, setBgMusic] = useState<string>('lofi');
  
  // Player simulation states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [selectedScene, setSelectedScene] = useState<number>(0);

  // Script states
  const [hookText, setHookText] = useState("POV: Nobody talks about this fashion cheat-code... 😭");
  const [ctaText, setCtaText] = useState("Grab yours from our store link today! ✨");
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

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
      setStoreObj(parsedStore);
      loadDashboardProducts(parsedStore.id);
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
      { id: 'mock-1', title: 'Aura Minimalist Ceramic Vase', price: 89.00, image_url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop' },
      { id: 'mock-2', title: 'Zen Ergonomic Office Chair', price: 349.99, image_url: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?q=80&w=600&auto=format&fit=crop' }
    ];
    setProductsList(mockList);
    setSelectedProduct(mockList[0]);
  };

  // Creator styles catalog
  const creatorStyles = [
    { id: 'genz_tiktok', name: 'Gen-Z TikTok', description: 'Fast-paced edits, trendy street slang, and raw smartphone capture feel.', icon: Sparkles, color: 'border-violet-200 bg-violet-50/50 text-violet-750' },
    { id: 'luxury_fashion', name: 'Luxury Fashion Influencer', description: 'Editorial color grading, slower poetic motion curves, quiet luxury aesthetics.', icon: UserCheck, color: 'border-zinc-200 bg-zinc-50/50 text-zinc-800' },
    { id: 'casual_reviewer', name: 'Casual Product Reviewer', description: 'Direct eye-contact, high-trust packaging unboxing, functional close-ups.', icon: Tv, color: 'border-emerald-250 bg-emerald-50/30 text-emerald-800' }
  ];

  // Subtitle typography overlay definitions
  const subtitleStyles = [
    { id: 'vogue_serif', name: 'Vogue Serif', class: 'font-serif italic tracking-wide text-zinc-900 bg-white/95 px-4 py-2 border border-zinc-200 shadow-md rounded-lg' },
    { id: 'neon_glow', name: 'Neon Bold', class: 'font-sans font-black uppercase text-yellow-300 [text-shadow:_0_2px_10px_rgba(234,179,8,0.6)] bg-zinc-950/80 px-4 py-1.5 rounded-lg border border-yellow-500/20' },
    { id: 'minimal_mono', name: 'Minimal Mono', class: 'font-mono uppercase tracking-widest text-zinc-800 bg-zinc-105 border border-zinc-250 px-3 py-1.5 rounded-md text-xs' }
  ];

  // Storyboard scenes
  const scenes = [
    { id: 1, duration: 4, label: 'Scene 1: Dynamic Hook', image: selectedProduct?.image_url || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop', caption: hookText },
    { id: 2, duration: 4, label: 'Scene 2: Textile Macro Detail', image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=600&auto=format&fit=crop', caption: "Look at the unique texture detail... literally perfect drape structure." },
    { id: 3, duration: 4, label: 'Scene 3: Aesthetic Lookbook walk', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop', caption: "Honestly, styling these neutral shades is ridiculously simple." },
    { id: 4, duration: 3, label: 'Scene 4: Exclusive CTA Screen', image: selectedProduct?.image_url || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop', caption: ctaText }
  ];

  const handleLaunchRender = () => {
    setIsRendering(true);
    showToast('Initializing high-fidelity GPU rendering pipelines...', 'info');
    setTimeout(() => {
      setIsRendering(false);
      showToast('Rendering complete! High-fidelity video active.', 'success');
    }, 2000);
  };

  const getSubtitleClass = () => {
    const found = subtitleStyles.find(s => s.id === subtitleStyle);
    return found ? found.class : subtitleStyles[0].class;
  };

  return (
    <div className="flex flex-col gap-6 text-left max-w-7xl mx-auto px-4 py-2">
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 bg-zinc-950 text-white rounded-full">
              UGC Ad Studio 2.0
            </span>
            <span className="text-zinc-400 text-xs font-mono">Runway + Motion Engine Active</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mt-2">Premium UGC Ad Laboratory</h2>
          <p className="text-zinc-500 text-xs mt-1">
            Build bespoke creator avatars, speaking visual timeline tracks, and generate comparative A/B video assets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select 
            value={selectedProduct?.id || ''}
            onChange={(e) => {
              const found = productsList.find(p => p.id === e.target.value);
              if (found) setSelectedProduct(found);
            }}
            className="bg-white border border-zinc-200 text-zinc-800 text-xs px-3.5 py-2.5 rounded-xl font-medium focus:outline-none hover:bg-zinc-50 cursor-pointer"
          >
            {productsList.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>

          <Button 
            onClick={handleLaunchRender} 
            loading={isRendering} 
            className="bg-zinc-900 text-white border border-zinc-950 text-xs font-bold uppercase tracking-wider py-2.5 shadow-sm"
          >
            <Sparkles className="h-4 w-4 mr-2 text-violet-400 fill-violet-400" />
            <span>Compile Video</span>
          </Button>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-zinc-200 gap-1 overflow-x-auto pb-px">
        {[
          { id: 'ugc_studio', name: 'UGC Ad Studio', icon: Video },
          { id: 'ab_test', name: 'AI A/B Testing Workspace', icon: Split },
          { id: 'timeline', name: 'Interactive Timeline Editor', icon: Clock },
          { id: 'trends', name: 'Trend & Hook Explorer', icon: Flame }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as VideoTab)}
              className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-zinc-950 text-zinc-900 bg-zinc-50/50' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-900'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main workspace layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column Controls */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {activeTab === 'ugc_studio' && (
            <div className="flex flex-col gap-6">
              
              {/* Creator Styles Selector */}
              <Card className="bg-white border border-zinc-200 shadow-sm" glass={false} hoverEffect={false}>
                <h3 className="font-bold text-sm text-zinc-800 flex items-center gap-2 border-b border-zinc-150 pb-3.5 mb-4">
                  <UserCheck className="h-4.5 w-4.5 text-violet-500" />
                  <span>Choose Creator Style Preset</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {creatorStyles.map((style) => {
                    const Icon = style.icon;
                    return (
                      <div 
                        key={style.id}
                        onClick={() => {
                          setSelectedStyle(style.id);
                          showToast(`Style updated to ${style.name}!`, 'info');
                        }}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                          selectedStyle === style.id 
                            ? 'border-zinc-950 bg-zinc-50' 
                            : 'border-zinc-200 hover:border-zinc-350 bg-white'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-xs text-zinc-900">{style.name}</span>
                          <div className={`p-1.5 rounded-lg ${style.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                        </div>
                        <p className="text-[11px] text-zinc-500 leading-relaxed font-medium">
                          {style.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* speaking voiceover configurations */}
              <Card className="bg-white border border-zinc-200 shadow-sm" glass={false} hoverEffect={false}>
                <h3 className="font-bold text-sm text-zinc-800 flex items-center gap-2 border-b border-zinc-150 pb-3.5 mb-4">
                  <Volume2 className="h-4.5 w-4.5 text-violet-500" />
                  <span>Speaking Voiceover & Tone Config</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Voice Profile</label>
                      <select 
                        value={selectedVoice} 
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none"
                      >
                        <option value="sara_fry">Sara (High-Energy Fry)</option>
                        <option value="luxury_dave">Dave (Rich Luxury Editorial)</option>
                        <option value="street_alex">Alex (Casual Streetwear Vibe)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Subtitle Style Typography</label>
                      <select 
                        value={subtitleStyle} 
                        onChange={(e) => setSubtitleStyle(e.target.value)}
                        className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none"
                      >
                        <option value="vogue_serif">Vogue Elegant Serif</option>
                        <option value="neon_glow">Neon TikTok Bright Bold</option>
                        <option value="minimal_mono">Minimal clean Mono</option>
                      </select>
                    </div>
                  </div>

                  {/* interactive waveform preview */}
                  <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl flex flex-col gap-3">
                    <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                      <span>Live Voice Waveform</span>
                      <span className="text-zinc-650 font-mono">15s Wave</span>
                    </div>

                    <div className="h-14 flex items-center justify-between gap-0.5 px-2 bg-white border border-zinc-200 rounded-lg overflow-hidden">
                      {[15, 45, 12, 67, 89, 45, 34, 56, 82, 10, 45, 90, 78, 54, 32, 12, 67, 98, 45, 34, 56, 78, 89, 43, 21, 10, 56, 89, 90, 45, 23, 12].map((v, i) => (
                        <div 
                          key={i} 
                          style={{ height: `${v}%` }} 
                          className={`w-1 rounded-full transition-all duration-300 ${
                            isPlaying ? 'bg-violet-600 animate-pulse' : 'bg-zinc-200'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex justify-between items-center">
                      <button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-xs"
                      >
                        {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-white" />}
                        <span>{isPlaying ? 'Pause Audio' : 'Preview voice'}</span>
                      </button>
                      <span className="text-[10px] text-zinc-400 font-mono">Sara voice: Gen-Z Tone</span>
                    </div>
                  </div>
                </div>
              </Card>

            </div>
          )}

          {activeTab === 'ab_test' && (
            <Card className="bg-white border border-zinc-200 shadow-sm" glass={false} hoverEffect={false}>
              <div className="border-b border-zinc-150 pb-3.5 mb-5 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-zinc-850 flex items-center gap-2">
                    <Split className="h-4.5 w-4.5 text-violet-500" />
                    <span>AI A/B Video Testing comparison</span>
                  </h3>
                  <p className="text-[10px] text-zinc-400">Predicted performance logs comparing Hook vs Style variations.</p>
                </div>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-widest font-mono">
                  98% Confidence Index
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Variant A Card */}
                <div className="p-5 border-2 border-violet-250 bg-violet-50/10 rounded-2xl flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-zinc-200/50 pb-2.5">
                    <span className="text-[10px] font-black uppercase text-violet-600 bg-violet-50 px-2 py-0.5 border border-violet-100 rounded tracking-widest font-mono">Variant A (TikTok Style)</span>
                    <span className="text-xs font-bold text-emerald-600">Predicted Winner</span>
                  </div>
                  
                  <div className="relative aspect-video rounded-xl bg-zinc-950 overflow-hidden flex items-center justify-center border border-zinc-200 shadow-sm">
                    <img 
                      src={selectedProduct?.image_url || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop'} 
                      className="absolute inset-0 w-full h-full object-cover opacity-60 filter blur-xs" 
                      alt="thumbnail A"
                    />
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                      <Play className="h-10 w-10 text-white animate-pulse" />
                    </div>
                    <span className="absolute bottom-3 left-3 bg-zinc-900/90 text-white font-serif italic text-[10px] px-2.5 py-1.5 border border-zinc-700 rounded shadow-xs">
                      {hookText}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-zinc-200/50 pt-3">
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-0.5">Predicted CTR</span>
                      <span className="text-base font-black text-zinc-900 font-mono">6.4%</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-0.5">Predicted Watchtime</span>
                      <span className="text-base font-black text-zinc-900 font-mono">8.4s avg</span>
                    </div>
                  </div>
                </div>

                {/* Variant B Card */}
                <div className="p-5 border border-zinc-200 bg-white rounded-2xl flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-zinc-200/50 pb-2.5">
                    <span className="text-[10px] font-black uppercase text-zinc-500 bg-zinc-100 px-2 py-0.5 border border-zinc-200 rounded tracking-widest font-mono">Variant B (Luxury Tone)</span>
                    <span className="text-xs font-bold text-zinc-400">Baseline</span>
                  </div>
                  
                  <div className="relative aspect-video rounded-xl bg-zinc-950 overflow-hidden flex items-center justify-center border border-zinc-200 shadow-sm">
                    <img 
                      src={selectedProduct?.image_url || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop'} 
                      className="absolute inset-0 w-full h-full object-cover opacity-60 filter blur-xs animate-none" 
                      alt="thumbnail B"
                    />
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                      <Play className="h-10 w-10 text-white" />
                    </div>
                    <span className="absolute bottom-3 left-3 bg-zinc-900/90 text-white font-mono uppercase text-[9px] px-2.5 py-1.5 border border-zinc-700 rounded shadow-xs">
                      {hookText}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-zinc-200/50 pt-3">
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-0.5">Predicted CTR</span>
                      <span className="text-base font-black text-zinc-900 font-mono">4.2%</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-0.5">Predicted Watchtime</span>
                      <span className="text-base font-black text-zinc-900 font-mono">5.1s avg</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'timeline' && (
            <Card className="bg-white border border-zinc-200 shadow-sm" glass={false} hoverEffect={false}>
              <h3 className="font-bold text-sm text-zinc-800 flex items-center gap-2 border-b border-zinc-150 pb-3.5 mb-5">
                <Clock className="h-4.5 w-4.5 text-violet-500" />
                <span>UGC Timeline Track Editor</span>
              </h3>

              <div className="flex flex-col gap-6">
                
                {/* Visual timeline tracks representing interactive drag elements */}
                <div className="border border-zinc-200 rounded-xl overflow-hidden bg-zinc-50/50">
                  <div className="flex border-b border-zinc-200 bg-zinc-100/55 p-3 text-[10px] font-bold text-zinc-450 uppercase tracking-wider justify-between">
                    <span>Active Video Track Tracks</span>
                    <span className="text-zinc-650 font-mono">00:00 - 00:15 total time</span>
                  </div>

                  <div className="p-4 flex flex-col gap-4">
                    {/* Track 1: Visual segments */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Visual Scenes (Apparel clip tracks)</span>
                      <div className="grid grid-cols-12 gap-1 bg-white border border-zinc-200 p-1.5 rounded-lg select-none">
                        <div className="col-span-3 p-2.5 bg-violet-650 text-white rounded font-bold text-[10px] tracking-wide text-center">
                          Scene 1 (4s)
                        </div>
                        <div className="col-span-3 p-2.5 bg-violet-550 text-white rounded font-bold text-[10px] tracking-wide text-center">
                          Scene 2 (4s)
                        </div>
                        <div className="col-span-3 p-2.5 bg-violet-450 text-white rounded font-bold text-[10px] tracking-wide text-center">
                          Scene 3 (4s)
                        </div>
                        <div className="col-span-3 p-2.5 bg-zinc-950 text-white rounded font-bold text-[10px] tracking-wide text-center">
                          CTA Slide (3s)
                        </div>
                      </div>
                    </div>

                    {/* Track 2: Subtitle overlay */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Subtitles (Adjust typography in studio)</span>
                      <div className="grid grid-cols-12 gap-1 bg-white border border-zinc-200 p-1.5 rounded-lg select-none font-medium">
                        <div className="col-span-3 p-2 bg-zinc-100 text-zinc-700 rounded text-[9px] truncate text-center">
                          "{hookText}"
                        </div>
                        <div className="col-span-3 p-2 bg-zinc-100 text-zinc-700 rounded text-[9px] truncate text-center">
                          "Look at the unique texture..."
                        </div>
                        <div className="col-span-3 p-2 bg-zinc-100 text-zinc-700 rounded text-[9px] truncate text-center">
                          "Honestly, styling these..."
                        </div>
                        <div className="col-span-3 p-2 bg-zinc-900 text-white rounded text-[9px] truncate text-center font-bold">
                          "{ctaText}"
                        </div>
                      </div>
                    </div>

                    {/* Track 3: Voiceover audio wave */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Voiceover Audio Waveform</span>
                      <div className="h-10 bg-white border border-zinc-200 p-2 rounded-lg flex items-center justify-between gap-px">
                        {[45, 60, 20, 89, 90, 45, 12, 67, 89, 45, 34, 56, 82, 10, 45, 90, 78, 54, 32, 12, 67, 98, 45, 34, 56, 78, 89, 43, 21, 10, 56, 89, 90, 45, 23, 12, 67, 89, 45, 34, 56, 82, 10, 45, 90, 78, 54, 32, 12, 67, 98, 45, 34, 56, 78, 89, 43, 21, 10, 56, 89, 90, 45, 23, 12].map((v, i) => (
                          <div key={i} style={{ height: `${v}%` }} className="flex-1 bg-violet-200" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs font-semibold text-zinc-550 border-t border-zinc-150 pt-4">
                  <span>Custom serif fonts and subtitle styling will overlay dynamically.</span>
                  <Button variant="outline" size="sm" className="border-zinc-200 font-bold uppercase tracking-wider text-[10px]" onClick={() => showToast('Timeline tracks normalized!', 'success')}>
                    Normalize Tracks
                  </Button>
                </div>

              </div>
            </Card>
          )}

          {activeTab === 'trends' && (
            <Card className="bg-white border border-zinc-200 shadow-sm" glass={false} hoverEffect={false}>
              <h3 className="font-bold text-sm text-zinc-800 flex items-center gap-2 border-b border-zinc-150 pb-3.5 mb-5">
                <Flame className="h-4.5 w-4.5 text-rose-500 fill-rose-500" />
                <span>TikTok Creative Center Trend Match Explorer</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { tag: '#minimalistdecor', volume: '14.2M views', trend: '+142% this week', style: 'Gen-Z Stylist unboxing', match: '96% Match score' },
                  { tag: '#quietluxury', volume: '8.4M views', trend: '+89% this week', style: 'Luxury fashion designer editorial', match: '92% Match score' },
                  { tag: '#aestheticspaces', volume: '22.5M views', trend: '+204% this week', style: 'Neutral shade styling walkthrough', match: '98% Match score' },
                  { tag: '#vintagefinds', volume: '4.8M views', trend: '+45% this week', style: 'Terracotta ceramic product reviews', match: '72% Match score' }
                ].map((trend, idx) => (
                  <div key={idx} className="p-4 bg-zinc-50 border border-zinc-200 hover:border-zinc-300 rounded-2xl flex flex-col justify-between gap-3">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-violet-650 bg-violet-50 px-2 py-0.5 border border-violet-100 rounded">{trend.tag}</span>
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 rounded leading-none">{trend.match}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-0.5">Audience Match Style</span>
                      <h4 className="font-extrabold text-zinc-800 text-xs">{trend.style}</h4>
                    </div>
                    <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase tracking-widest font-mono border-t border-zinc-200/50 pt-2.5">
                      <span>{trend.volume}</span>
                      <span className="text-rose-600">{trend.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Simple Visual Timeline Track Editor */}
          <Card className="bg-white border border-zinc-200 shadow-sm" glass={false} hoverEffect={false}>
            <div className="border-b border-zinc-150 pb-3.5 mb-4 flex justify-between items-center">
              <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 text-zinc-950" />
                <span>Adjust Storyboard visual details</span>
              </h3>
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">15 Seconds Total</span>
            </div>

            <div className="flex flex-col gap-4">
              <Input 
                label="UGC Hook Sentence (Scene 1)" 
                placeholder="POV: Nobody talks about this fashion cheat-code... 😭" 
                value={hookText}
                onChange={(e) => setHookText(e.target.value)}
              />
              <Input 
                label="Call to Action text overlay (Scene 4)" 
                placeholder="Grab yours from our store link today! ✨" 
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
              />
            </div>
          </Card>

        </div>

        {/* Right Column: High-fidelity vertical simulated preview player */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full">
          
          <Card className="border-zinc-200 overflow-hidden p-0 flex flex-col items-center justify-center bg-zinc-950 border relative shadow-md rounded-2xl" glass={false}>
            
            {/* Visual Screen Container */}
            <div className="relative w-full max-w-[260px] h-[460px] my-5 rounded-3xl overflow-hidden shadow-2xl border-4 border-zinc-900 bg-black flex flex-col items-center justify-center">
              
              <div 
                className="absolute inset-0 bg-cover bg-center transition-all duration-500 filter brightness-90"
                style={{ backgroundImage: `url(${scenes[selectedScene].image})` }}
              />

              {/* Serif/Neon Gradient Subtitle typography overlay */}
              <div className="absolute bottom-16 left-3 right-3 text-center z-20 select-none">
                <span className={getSubtitleClass()}>
                  {scenes[selectedScene].caption}
                </span>
              </div>

              {/* Scene tag */}
              <div className="absolute top-4 left-4 bg-zinc-950/70 border border-zinc-800 px-2 py-0.5 rounded text-[8px] font-bold text-zinc-300 uppercase tracking-widest">
                Scene {selectedScene + 1}
              </div>

              {/* Player Controls overlay */}
              <div 
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute inset-0 bg-black/10 hover:bg-black/20 transition-colors flex items-center justify-center group cursor-pointer z-30"
              >
                <button className="p-3.5 bg-zinc-950/90 border border-zinc-800 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:scale-105 duration-300 shadow-md">
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white" />}
                </button>
              </div>

            </div>

            {/* Selector items for scenes */}
            <div className="w-full bg-zinc-900/10 border-t border-zinc-200 p-4">
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-2 leading-none">Interactive storyboard scenes</span>
              <div className="grid grid-cols-4 gap-1.5">
                {scenes.map((s, idx) => (
                  <button 
                    key={s.id}
                    onClick={() => {
                      setSelectedScene(idx);
                      showToast(`Previewing scene ${s.id}!`, 'info');
                    }}
                    className={`p-1 border rounded-lg overflow-hidden transition-all relative ${
                      selectedScene === idx ? 'border-violet-600 ring-2 ring-violet-200' : 'border-zinc-250 hover:border-zinc-350'
                    }`}
                  >
                    <img src={s.image} alt={s.label} className="h-10 w-full object-cover rounded-md" />
                    <span className="absolute bottom-1 right-1 bg-zinc-900/80 text-white font-mono text-[7px] px-1 rounded">Scene {s.id}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full px-5 py-3.5 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-500 select-none">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[9px] text-zinc-550">
                <Volume2 className="h-4.5 w-4.5 text-zinc-950 shrink-0" />
                <span>Sara (Gen-Z Fry) Voiceover active</span>
              </span>
              <span className="font-extrabold text-[9px] bg-zinc-200 text-zinc-700 px-2 py-0.5 rounded uppercase tracking-wider border border-zinc-300 leading-none">UGC 9:16</span>
            </div>

          </Card>

        </div>

      </div>

    </div>
  );
}
