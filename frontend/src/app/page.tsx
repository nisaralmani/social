'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight, 
  ShoppingBag, 
  Layers, 
  ChevronRight, 
  Zap, 
  CheckCircle2,
  User,
  LogOut
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const currentYear = new Date().getFullYear();
  const { user, loading, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden font-sans">
      
      {/* Premium Minimal Light Background Visuals */}
      <div className="absolute top-[-10%] left-[-15%] w-[800px] h-[800px] rounded-full bg-zinc-100/40 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] rounded-full bg-zinc-50/50 blur-[120px] pointer-events-none" />

      {/* HEADER / NAVIGATION */}
      <header className="w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-zinc-950 rounded-lg text-white">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div className="text-left">
              <h1 className="font-bold text-sm tracking-tight text-zinc-900 leading-none">
                AuraSocial
              </h1>
              <span className="text-[9px] tracking-wider text-zinc-400 uppercase font-semibold leading-none">Content Engine</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-zinc-500">
            <a href="#features" className="hover:text-zinc-900 transition-colors">Features</a>
            <a href="#solutions" className="hover:text-zinc-900 transition-colors">Solutions</a>
            <a href="#pricing" className="hover:text-zinc-900 transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {loading ? (
              <div className="h-8 w-24 bg-zinc-100/80 animate-pulse rounded-lg" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs font-semibold text-zinc-500 truncate max-w-[150px]">
                  {user.email}
                </span>
                <Link href="/dashboard">
                  <Button size="sm" className="text-xs font-semibold">
                    Go to Dashboard
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-xs font-semibold">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="text-xs font-semibold">
                    Get Started
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </>
            )}
          </div>

        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-20 pb-20 px-6 max-w-5xl mx-auto text-center z-10">
        
        {/* Crisp tagline badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-50 border border-zinc-200 rounded-full text-[10px] font-semibold text-zinc-600 mb-6 animate-fade-in">
          <Zap className="h-3 w-3 text-zinc-500 shrink-0" />
          <span>Automated Social Media Generative SaaS for Shopify</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight mb-6 max-w-4xl mx-auto leading-[1.1] text-zinc-900">
          Launch viral social campaigns <br className="hidden sm:inline" /> for your products instantly
        </h1>

        <p className="text-zinc-500 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed font-light">
          Ingest your Shopify inventory securely, compile professional copywriting in multiple tone models, and render ad creatives using AI.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 min-h-[64px]">
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="h-11 w-36 bg-zinc-100/80 animate-pulse rounded-lg" />
              <div className="h-11 w-36 bg-zinc-50 animate-pulse rounded-lg border border-zinc-200" />
            </div>
          ) : user ? (
            <div className="flex flex-col items-center gap-2.5 w-full sm:w-auto">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <Link href="/dashboard" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto text-sm">
                    Continue to Dashboard
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
                <Button 
                  variant="secondary" 
                  size="lg" 
                  onClick={() => logout()}
                  className="w-full sm:w-auto text-sm"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  <span>Sign Out</span>
                </Button>
              </div>
              <span className="text-[10px] text-zinc-400 font-medium">
                Signed in securely as <strong className="text-zinc-500">{user.email}</strong>
              </span>
            </div>
          ) : (
            <>
              <Link href="/signup" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto text-sm">
                  Start Free Trial
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto text-sm">
                  Explore Demo Sandbox
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Premium minimal preview frame */}
        <div className="mt-14 relative rounded-2xl overflow-hidden shadow-sm border border-zinc-200 max-w-4xl mx-auto bg-zinc-50 aspect-[16/9] flex items-center justify-center group cursor-pointer hover:border-zinc-350 transition-all duration-300">
          <div className="absolute inset-0 bg-white/50 pointer-events-none" />
          <div className="bg-white border border-zinc-200 shadow-sm p-8 rounded-xl z-10 flex flex-col items-center gap-2 max-w-sm">
            <Sparkles className="h-8 w-8 text-zinc-900" />
            <span className="font-bold text-xs text-zinc-900">Interactive Client Console Sandbox Preview</span>
            <p className="text-[10px] text-zinc-500 leading-normal">
              Click Connect Sandbox inside our client console to load mock catalogs instantly.
            </p>
          </div>
        </div>

      </section>

      {/* FEATURES */}
      <section id="features" className="py-16 px-6 max-w-5xl mx-auto border-t border-zinc-200 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 mb-2">Complete Ad Copy & Creative Engine</h2>
          <p className="text-zinc-500 text-xs max-w-sm mx-auto font-light">
            Everything your D2C brand requires to scale channels, optimize copywriting systems, and render lifestyles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <Card className="flex flex-col gap-3 text-left border border-zinc-200 bg-white" padding="p-5" hoverEffect={true} glass={false}>
            <div className="p-2.5 bg-zinc-100 rounded-lg w-10 h-10 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-zinc-900" />
            </div>
            <h3 className="font-semibold text-sm text-zinc-900">Automatic Catalog Sync</h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-light">
              Synchronize title tags, description catalogs, product prices, collections, and image urls instantly with zero manual inputs.
            </p>
          </Card>

          <Card className="flex flex-col gap-3 text-left border border-zinc-200 bg-white" padding="p-5" hoverEffect={true} glass={false}>
            <div className="p-2.5 bg-zinc-100 rounded-lg w-10 h-10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-zinc-900" />
            </div>
            <h3 className="font-semibold text-sm text-zinc-900">Multi-Tone Social Copy</h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-light">
              Compile captions for Instagram, viral scripts for TikTok, descriptions for Pinterest, and SEO schemas in 6 customized brands.
            </p>
          </Card>

          <Card className="flex flex-col gap-3 text-left border border-zinc-200 bg-white" padding="p-5" hoverEffect={true} glass={false}>
            <div className="p-2.5 bg-zinc-100 rounded-lg w-10 h-10 flex items-center justify-center">
              <Layers className="h-5 w-5 text-zinc-900" />
            </div>
            <h3 className="font-semibold text-sm text-zinc-900">Prompts & Brand Kits</h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-light">
              Apply unified brand values (HEX colors, target audience avatars, preferred style guides) to custom copywriting prompt templates.
            </p>
          </Card>

        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-16 px-6 max-w-5xl mx-auto border-t border-zinc-200 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 mb-2">Transparent Pricing</h2>
          <p className="text-zinc-500 text-xs max-w-xs mx-auto font-light">
            Choose the catalog volume and generation parameters that fit your brand size.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          
          <Card className="flex flex-col p-6 bg-white border border-zinc-200 text-left" hoverEffect={true} glass={false}>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Starter Plan</span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-bold text-zinc-900">$0</span>
              <span className="text-xs text-zinc-400 font-light">/mo</span>
            </div>
            <p className="text-xs text-zinc-500 mt-3 mb-6 leading-relaxed font-light">
              Perfect for exploring catalog capabilities and AI copywriting blueprints.
            </p>
            <ul className="flex flex-col gap-2.5 text-xs text-zinc-600 mb-6 mt-auto font-light">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Sync up to 10 products</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Standard copywriting tones</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>3 prompt template slots</span>
              </li>
            </ul>
            <Link href="/signup" className="w-full">
              <Button variant="secondary" className="w-full text-xs font-semibold">Start Sandbox Free</Button>
            </Link>
          </Card>

          <Card className="flex flex-col p-6 bg-white border-2 border-zinc-900 text-left shadow-sm relative" hoverEffect={false} glass={false}>
            <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-zinc-900 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
              Popular
            </div>
            <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-wider">Growth Plan</span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-bold text-zinc-900">$49</span>
              <span className="text-xs text-zinc-900 font-medium">/mo</span>
            </div>
            <p className="text-xs text-zinc-500 mt-3 mb-6 leading-relaxed font-light">
              Built for active stores seeking high-volume copywriting and prompt systems.
            </p>
            <ul className="flex flex-col gap-2.5 text-xs text-zinc-600 mb-6 mt-auto font-light">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Unlimited product sync</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>All 6 copywriting tone models</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Bespoke prompt library edits</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>High-definition image renders</span>
              </li>
            </ul>
            <Link href="/signup" className="w-full">
              <Button className="w-full text-xs font-semibold">Get Started Now</Button>
            </Link>
          </Card>

          <Card className="flex flex-col p-6 bg-white border border-zinc-200 text-left" hoverEffect={true} glass={false}>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Enterprise Plan</span>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-bold text-zinc-900">$149</span>
              <span className="text-xs text-zinc-400 font-light">/mo</span>
            </div>
            <p className="text-xs text-zinc-500 mt-3 mb-6 leading-relaxed font-light">
              Designed for multi-brand agencies demanding custom pipelines.
            </p>
            <ul className="flex flex-col gap-2.5 text-xs text-zinc-600 mb-6 mt-auto font-light">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Sync multi-store catalogs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Dedicated custom AI fine-tunes</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-zinc-800 shrink-0" />
                <span>Priority video storyboard pipelines</span>
              </li>
            </ul>
            <Link href="/signup" className="w-full">
              <Button variant="secondary" className="w-full text-xs font-semibold">Inquire Agency tier</Button>
            </Link>
          </Card>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full py-8 border-t border-zinc-200 text-center text-xs text-zinc-400 relative z-10 bg-zinc-50/50">
        <p>© {currentYear} AuraSocial. Engineered for premium Shopify e-commerce marketing. All rights reserved.</p>
      </footer>

    </div>
  );
}
