'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Palette, Check, Sliders, Settings, CloudLightning, Loader2, Save } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ToastContainer, ToastMessage } from '../../../components/ui/Toast';

export default function DashboardBrandSettings() {
  // Load settings from localStorage if they exist, otherwise use defaults
  const [brandTone, setBrandTone] = useState('Luxury');
  const [targetAudience, setTargetAudience] = useState('Elite lifestyle consumers demanding high-quality design values.');
  const [writingStyle, setWritingStyle] = useState('Minimalistic, high-end copy focusing on premium value.');
  const [ctaStyle, setCtaStyle] = useState('Discover the Collection');
  const [primaryColor, setPrimaryColor] = useState('#0F172A');
  const [secondaryColor, setSecondaryColor] = useState('#6366F1');
  const [accentColor, setAccentColor] = useState('#EC4899');

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('saved');
  const isFirstRender = useRef(true);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // 1. Initial Load of settings
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedConfig = localStorage.getItem('aura_brand_settings');
      if (savedConfig) {
        try {
          const parsed = JSON.parse(savedConfig);
          if (parsed.brandTone) setBrandTone(parsed.brandTone);
          if (parsed.targetAudience) setTargetAudience(parsed.targetAudience);
          if (parsed.writingStyle) setWritingStyle(parsed.writingStyle);
          if (parsed.ctaStyle) setCtaStyle(parsed.ctaStyle);
          if (parsed.primaryColor) setPrimaryColor(parsed.primaryColor);
          if (parsed.secondaryColor) setSecondaryColor(parsed.secondaryColor);
          if (parsed.accentColor) setAccentColor(parsed.accentColor);
        } catch (e) {
          console.error('Failed to parse brand settings:', e);
        }
      }
    }
  }, []);

  // 2. Perform Save Function
  const saveBrandConfig = useCallback((silent = false) => {
    setSaveStatus('saving');
    
    const configObj = {
      brandTone,
      targetAudience,
      writingStyle,
      ctaStyle,
      primaryColor,
      secondaryColor,
      accentColor,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem('aura_brand_settings', JSON.stringify(configObj));

    // Simulate backend sync delay
    setTimeout(() => {
      setSaveStatus('saved');
      if (!silent) {
        showToast('Brand settings synchronized successfully!', 'success');
      }
    }, 800);
  }, [brandTone, targetAudience, writingStyle, ctaStyle, primaryColor, secondaryColor, accentColor, showToast]);

  // 3. Debounce Auto-Save when settings change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setSaveStatus('idle');
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      saveBrandConfig(true);
    }, 1500);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [brandTone, targetAudience, writingStyle, ctaStyle, primaryColor, secondaryColor, accentColor, saveBrandConfig]);

  // 4. Listen for global Ctrl+S keyboard save event
  useEffect(() => {
    const handleGlobalSave = () => {
      saveBrandConfig();
    };

    window.addEventListener('aura-global-save', handleGlobalSave);
    return () => window.removeEventListener('aura-global-save', handleGlobalSave);
  }, [saveBrandConfig]);

  const handleManualSave = () => {
    saveBrandConfig();
  };

  return (
    <div className="flex flex-col gap-6">
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Header with Save Status Indicators */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-white/5 pb-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Brand Voice Settings</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Customize target avatars, tone parameters, and primary ad color palettes.
          </p>
        </div>
        
        {/* Dynamic Save Status Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 border border-slate-200 dark:bg-white/5 dark:border-white/5">
            {saveStatus === 'saving' && (
              <>
                <Loader2 className="h-3.5 w-3.5 text-indigo-500 animate-spin" />
                <span className="text-indigo-600 dark:text-indigo-400">Saving...</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-emerald-600 dark:text-emerald-400">Draft Saved</span>
              </>
            )}
            {saveStatus === 'idle' && (
              <>
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span className="text-amber-600 dark:text-amber-400">Unsaved changes</span>
              </>
            )}
          </div>
          <Button onClick={handleManualSave} variant="secondary" size="sm" className="hidden sm:inline-flex text-[11px] font-bold">
            <Save className="h-3.5 w-3.5 mr-1.5" />
            <span>Save Config (Ctrl+S)</span>
          </Button>
        </div>
      </div>

      <div className="max-w-2xl w-full mx-auto">
        <Card className="border-slate-200/50 dark:border-white/5 flex flex-col gap-5 shadow-2xl p-8" borderGlow>
          
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-indigo-200 flex items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4">
            <Palette className="h-5.5 w-5.5 text-indigo-500" />
            <span>Brand Identity Config</span>
          </h3>

          <div className="flex flex-col gap-5">
            {/* Tone Selector */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-1.5">Voice Tone Style</label>
              <select
                value={brandTone}
                onChange={(e) => setBrandTone(e.target.value)}
                className="w-full bg-slate-100 dark:bg-[#0d121e]/70 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-white transition-colors"
              >
                <option value="Luxury">Luxury (Premium, sensory-driven)</option>
                <option value="Minimal">Minimal (Brief, concise, elegant)</option>
                <option value="Funny">Funny (Witty, playful, viral)</option>
                <option value="Viral">Viral (Scroll-stopping, trend D2C)</option>
                <option value="Professional">Professional (Value, authoritative)</option>
                <option value="Gen-Z">Gen-Z (Slang, native emojis, low-caps)</option>
              </select>
            </div>

            {/* Target Audience */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-1.5">Ideal Customer Avatar</label>
              <textarea
                rows={3}
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d121e]/70 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-850 dark:text-white placeholder-slate-500 leading-normal transition-all"
              />
            </div>

            {/* Custom rules */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-1.5">Writing Directives</label>
              <textarea
                rows={2}
                value={writingStyle}
                onChange={(e) => setWritingStyle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d121e]/70 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-850 dark:text-white transition-all"
              />
            </div>

            {/* CTA */}
            <Input
              label="Standard CTA Form"
              value={ctaStyle}
              onChange={(e) => setCtaStyle(e.target.value)}
            />

            {/* Colors picker */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-3">Brand Color Swatches</label>
              <div className="grid grid-cols-3 gap-4">
                
                <div>
                  <span className="text-[10px] text-slate-500 block mb-1 font-semibold">Primary Base</span>
                  <div className="flex gap-2">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-8 h-8 rounded border border-slate-200 dark:border-white/10 bg-transparent shrink-0 cursor-pointer" />
                    <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-full text-[10px] bg-slate-50 dark:bg-[#0d121e]/70 rounded px-1.5 text-center font-mono border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block mb-1 font-semibold">Secondary Accent</span>
                  <div className="flex gap-2">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-8 h-8 rounded border border-slate-200 dark:border-white/10 bg-transparent shrink-0 cursor-pointer" />
                    <input type="text" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-full text-[10px] bg-slate-50 dark:bg-[#0d121e]/70 rounded px-1.5 text-center font-mono border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block mb-1 font-semibold">Glow Accent</span>
                  <div className="flex gap-2">
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-8 h-8 rounded border border-slate-200 dark:border-white/10 bg-transparent shrink-0 cursor-pointer" />
                    <input type="text" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-full text-[10px] bg-slate-50 dark:bg-[#0d121e]/70 rounded px-1.5 text-center font-mono border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300" />
                  </div>
                </div>

              </div>
            </div>

            <Button onClick={handleManualSave} className="w-full mt-4 py-3.5 font-semibold text-xs uppercase tracking-widest shadow-lg">
              <Check className="h-4.5 w-4.5 mr-2" />
              <span>Sync Brand Voice Identity</span>
            </Button>

          </div>

        </Card>
      </div>

    </div>
  );
}
