'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Sparkles, 
  Image as ImageIcon, 
  Zap, 
  CheckCircle2, 
  TrendingUp, 
  Clock,
  Flame,
  ArrowUpRight,
  UserCheck,
  Split,
  BrainCircuit,
  MousePointerClick,
  Eye,
  BarChart3,
  RefreshCw,
  Plus,
  Activity,
  Calendar,
  Database,
  ArrowRight,
  Shield,
  Layers,
  LineChart,
  MessageSquare
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function DashboardOverview() {
  const [storeObj, setStoreObj] = useState<any>(null);
  const [autonomyMode, setAutonomyMode] = useState<'autopilot' | 'copilot' | 'passive'>('autopilot');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'decisions' | 'intel' | 'calendar'>('decisions');

  // Simulation state for dynamic streaming thoughts
  const [thinkingLog, setThinkingLog] = useState<Array<{ time: string; msg: string; status: 'completed' | 'running' | 'queued' }>>([
    { time: '16:43:02', msg: 'Ingested trending TikTok fashion hashtags #coquetteaesthetic & #minimalstyle', status: 'completed' },
    { time: '16:43:10', msg: 'Cross-referenced active Shopify catalog items with live visual conversion rates', status: 'completed' },
    { time: '16:43:18', msg: 'Running predictive CTR simulation on Ribbed Ceramic Vase A/B hook variant', status: 'completed' },
    { time: '16:44:00', msg: 'Optimizing scheduling timelines based on high-conversion audience windows', status: 'running' },
    { time: '16:44:15', msg: 'Synthesizing voiceover track & visual rendering for Luxury Coat UGC ad demo', status: 'queued' }
  ]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const shop = params.get('shop');
      const storeId = params.get('storeId');

      if (shop && storeId) {
        const newStore = {
          id: storeId,
          shopify_domain: shop,
          store_name: shop.replace('.myshopify.com', '').split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        };
        localStorage.setItem('connected_store', JSON.stringify(newStore));
        setStoreObj(newStore);
      } else {
        const store = localStorage.getItem('connected_store');
        if (store) {
          try {
            setStoreObj(JSON.parse(store));
          } catch (e) {
            console.error('Failed to parse connected store', e);
          }
        }
      }
    }

    // Dynamic thought stream simulation
    const interval = setInterval(() => {
      setThinkingLog(prev => {
        const next = [...prev];
        // Move running to completed
        const runningIdx = next.findIndex(t => t.status === 'running');
        if (runningIdx !== -1) {
          next[runningIdx].status = 'completed';
        }
        // Move queued to running
        const queuedIdx = next.findIndex(t => t.status === 'queued');
        if (queuedIdx !== -1) {
          next[queuedIdx].status = 'running';
        } else {
          // Push new thought
          const now = new Date();
          const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
          const newThoughts = [
            'Scraping competitor fashion ad creatives for structural hook analysis...',
            'Re-ranking creator personas matching high-engagement quiet luxury templates...',
            'Synthesizing promotional campaign calendar matching upcoming floral trends...',
            'Evaluating brand tone alignment for Gen-Z TikTok catalog reviews...'
          ];
          const randomThought = newThoughts[Math.floor(Math.random() * newThoughts.length)];
          next.push({ time: timeStr, msg: randomThought, status: 'queued' });
        }
        // Keep logs compact
        if (next.length > 6) {
          next.shift();
        }
        return next;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  const stats = [
    { name: 'AI Autonomy Rate', value: '94%', icon: BrainCircuit, color: 'text-violet-650 bg-violet-50/50 border border-violet-100/60', trend: 'Auto-pilot active' },
    { name: 'Marketing ROI (Est)', value: '4.8x', icon: LineChart, color: 'text-emerald-700 bg-emerald-50/50 border border-emerald-100/60', trend: '+14% vs manually run' },
    { name: 'Self-Optimized Ads', value: '42 items', icon: Sparkles, color: 'text-indigo-650 bg-indigo-50/50 border border-indigo-100/60', trend: '12 scaling now' },
    { name: 'Active Trend Scanners', value: '18 active', icon: Flame, color: 'text-rose-600 bg-rose-50/50 border border-rose-100/60', trend: 'TikTok indexing live' }
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 700);
  };

  // Decisions registry representing high strategic thinking
  const autonomousDecisions = [
    {
      id: 'dec-1',
      title: "Scale Campaign: Quiet Luxury Silk Dress",
      reason: "Conversion index matches coquette aesthetic trend with high positive emotional score. TikTok Creative Center CTR shows +38% uptick.",
      confidence: 96,
      action: "Budget Scaling",
      status: "Executing...",
      risk: "Low Risk",
      impact: "High Conversion Potential"
    },
    {
      id: 'dec-2',
      title: "Swap Scene 1 Hook: Ribbed Ceramic Vase UGC Ad",
      reason: "Audience watch-time decay shows a steep 28% dropoff at second 3. Scene 1 replacement: 'POV: Nobody talks about this minimalist home cheat-code'.",
      confidence: 92,
      action: "Hook Optimization",
      status: "Queued",
      risk: "Zero Risk",
      impact: "+22% Estimated Retention"
    },
    {
      id: 'dec-3',
      title: "Deploy Dynamic Calendar: Wednesday 18:30 WFH Launch",
      reason: "Audience activity matrix indexes peak shopping and browsing session rates on Wednesdays at 18:30 EST.",
      confidence: 89,
      action: "Schedule Calibration",
      status: "Ready",
      risk: "Low Risk",
      impact: "Optimized Organic Reach"
    }
  ];

  // Competitor Intelligence Radar data
  const competitorIntel = [
    { brand: "ZARA Home Studio", trendHook: "POV: You actually need this for WFH setups", adRunTime: "7 days", estCpc: "$0.32", scaleTrend: "High" },
    { brand: "Crate & Barrel Mini", trendHook: "Minimalist hacks that feel like quiet luxury", adRunTime: "12 days", estCpc: "$0.41", scaleTrend: "Moderate" },
    { brand: "Urban Outfitters Apparel", trendHook: "Stop wearing basic outfits in 2026", adRunTime: "4 days", estCpc: "$0.22", scaleTrend: "Explosive" }
  ];

  // Autonomous Scheduling Queue
  const schedulingQueue = [
    { id: 'sch-1', time: 'Tomorrow, 10:15 AM', platform: 'TikTok Feed', product: 'Aura Ceramic Vase', style: 'Gen-Z TikTok Style', type: 'UGC Video Ad' },
    { id: 'sch-2', time: 'Tomorrow, 6:30 PM', platform: 'Instagram Reels', product: 'Zen Office Chair', style: 'Luxury Influencer', type: 'Product Aesthetic Demo' },
    { id: 'sch-3', time: 'Weds, 11:00 AM', platform: 'TikTok Feed', product: 'Matte Linen Jacket', style: 'Casual Streetwear Reviewer', type: 'Comparison A/B test' }
  ];

  return (
    <div className="flex flex-col gap-8 text-left max-w-7xl mx-auto px-4 py-2 font-sans">
      
      {/* Platform Header with Version 3 Autonomy Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-zinc-200/80 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-zinc-950 text-white rounded-full">
              Version 3.0 Autonomy
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[11px] text-zinc-500 font-mono font-semibold">Strategic Agent Status: Active</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mt-2">
            {storeObj ? `${storeObj.store_name} Strategic Hub` : 'AuraSocial AI Marketing Employee'}
          </h2>
          <p className="text-zinc-500 text-xs mt-1">
            An autonomous, self-improving creative agency and brand brain scanning global aesthetics, optimizing hook lines, and scaling budgets.
          </p>
        </div>

        {/* Autonomy Selector Modes */}
        <div className="flex items-center gap-2 shrink-0 bg-zinc-100 p-1 rounded-xl border border-zinc-200">
          <button 
            onClick={() => setAutonomyMode('autopilot')}
            className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
              autonomyMode === 'autopilot' 
                ? 'bg-white text-zinc-950 shadow-xs border border-zinc-200/40' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Auto-Pilot
          </button>
          <button 
            onClick={() => setAutonomyMode('copilot')}
            className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
              autonomyMode === 'copilot' 
                ? 'bg-white text-zinc-950 shadow-xs border border-zinc-200/40' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Co-Pilot
          </button>
          <button 
            onClick={() => setAutonomyMode('passive')}
            className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
              autonomyMode === 'passive' 
                ? 'bg-white text-zinc-950 shadow-xs border border-zinc-200/40' 
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Intel-Only
          </button>
        </div>
      </div>

      {/* Main Core Agent Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.name} className="bg-white border border-zinc-200/80 shadow-xs relative overflow-hidden" padding="p-5" glass={false} hoverEffect={true}>
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl shrink-0 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5">{stat.name}</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-xl font-extrabold tracking-tight text-zinc-900 leading-none">{stat.value}</p>
                    <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-1.5 rounded-md border border-emerald-100/30 font-mono">{stat.trend}</span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Row 2: Central AI Strategy Brain & Live Thinking Loop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Core Thinking Loop - Vercel / Linear inspired terminal */}
        <Card className="lg:col-span-7 bg-zinc-950 text-zinc-350 border border-zinc-900 shadow-2xl relative flex flex-col justify-between" padding="p-5" glass={false}>
          <div>
            <div className="flex justify-between items-center border-b border-zinc-850 pb-3.5 mb-4">
              <span className="flex items-center gap-2 text-xs font-bold text-white">
                <Activity className="h-4 w-4 text-violet-400 animate-pulse" />
                <span>Autonomous Strategy Orchestrator</span>
              </span>
              <div className="flex items-center gap-2 text-[9px] font-mono text-zinc-400">
                <span className="bg-zinc-850 px-2 py-0.5 rounded text-violet-300 border border-zinc-800">Agent Mode: 3.0</span>
                <span>Active thread</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs leading-relaxed max-h-[220px] overflow-y-auto">
              {thinkingLog.map((log, idx) => (
                <div key={idx} className="flex gap-3 items-start select-none">
                  <span className="text-zinc-600 font-bold shrink-0">{log.time}</span>
                  <div className="flex gap-2">
                    {log.status === 'completed' && <span className="text-emerald-500 shrink-0">✓</span>}
                    {log.status === 'running' && <span className="text-violet-400 animate-spin shrink-0">✦</span>}
                    {log.status === 'queued' && <span className="text-zinc-700 shrink-0">○</span>}
                    <span className={
                      log.status === 'completed' ? 'text-zinc-400' :
                      log.status === 'running' ? 'text-white font-semibold' : 'text-zinc-600'
                    }>
                      {log.msg}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-4 mt-6 flex flex-wrap justify-between items-center gap-4">
            <p className="text-[10px] font-mono text-zinc-500">
              Scraped: <span className="text-zinc-300">14 competitor ad libraries</span> | Iterations today: <span className="text-zinc-300">242</span>
            </p>
            <div className="flex gap-2">
              <Link href="/dashboard/ai-content">
                <Button size="sm" className="bg-zinc-850 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold text-white uppercase tracking-widest py-1 px-3">
                  Open Copywriter
                </Button>
              </Link>
              <Link href="/dashboard/ai-video">
                <Button size="sm" className="bg-white hover:bg-zinc-100 text-[10px] font-bold text-zinc-950 uppercase tracking-widest py-1 px-3">
                  Ad Video Lab
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Brand Brain & Learnt Preferences */}
        <Card className="lg:col-span-5 bg-white border border-zinc-200 shadow-xs flex flex-col justify-between" padding="p-5" glass={false}>
          <div>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5 mb-4">
              <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-violet-500" />
                <span>AI Brand Brain & Memory</span>
              </h3>
              <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Self-Improving Registry</span>
            </div>

            <div className="flex flex-col gap-3">
              {[
                { title: "Engagement Peak Window", value: "Wednesdays at 18:30 EST", desc: "Learned from 12 organic/paid campaigns in catalog" },
                { title: "Highest Performing Hook Theme", value: "POV / Backstory Format", desc: "Yields 4.8% average CTR across minimalist styles" },
                { title: "Brand Voice Alignment Mode", value: "Luxury Fashion Influencer", desc: "Preferred tone configuration parsed from storefront" },
                { title: "Winning Creator Fit Profile", value: "Aesthetic Gen-Z Stylist", desc: "Generates +38% watch-time retention vs reviews" }
              ].map((item, idx) => (
                <div key={idx} className="p-3 bg-zinc-50/50 border border-zinc-150 rounded-xl text-xs hover:bg-zinc-50/80 transition-colors">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="font-bold text-zinc-400 text-[9px] uppercase tracking-widest">{item.title}</span>
                    <span className="text-[9px] font-bold text-violet-600 font-mono">100% Verified</span>
                  </div>
                  <p className="font-bold text-zinc-800 text-xs">{item.value}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-normal">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

      </div>

      {/* Row 3: Autonomous Actions Hub (Tabbed view for details) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Main interactive tabbed actions log */}
        <Card className="lg:col-span-8 bg-white border border-zinc-200 shadow-xs" padding="p-5" glass={false}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-150 pb-4 mb-5 gap-4">
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 flex items-center gap-2">
                <UserCheck className="h-4.5 w-4.5 text-violet-500 animate-pulse" />
                <span>Autonomous Decisions & Action Log</span>
              </h3>
              <p className="text-[11px] text-zinc-400">Proactive optimizations and strategies formulated by the brand intelligence brain.</p>
            </div>
            
            <div className="flex items-center gap-1.5 bg-zinc-100 p-1 rounded-xl border border-zinc-200">
              <button
                onClick={() => setActiveTab('decisions')}
                className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'decisions' 
                    ? 'bg-white text-zinc-950 shadow-2xs' 
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                AI Decisions
              </button>
              <button
                onClick={() => setActiveTab('intel')}
                className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'intel' 
                    ? 'bg-white text-zinc-950 shadow-2xs' 
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Competitor Radar
              </button>
              <button
                onClick={() => setActiveTab('calendar')}
                className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'calendar' 
                    ? 'bg-white text-zinc-950 shadow-2xs' 
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Queue Schedule
              </button>
            </div>
          </div>

          {/* TAB 1: AI Autonomous Decisions list */}
          {activeTab === 'decisions' && (
            <div className="flex flex-col gap-4">
              {autonomousDecisions.map((dec, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-zinc-50/40 border border-zinc-200 rounded-xl text-xs hover:border-zinc-300 hover:bg-zinc-50 transition-all gap-4">
                  <div className="overflow-hidden text-left flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[9px] uppercase tracking-widest text-violet-650 bg-violet-50 px-2 py-0.5 border border-violet-100/60 rounded">
                        {dec.action}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-400 font-mono">
                        Confidence {dec.confidence}%
                      </span>
                    </div>
                    <p className="font-extrabold text-zinc-800 mt-2 text-sm leading-normal">{dec.title}</p>
                    <p className="text-zinc-500 text-[11px] mt-1 leading-normal font-medium italic">
                      "{dec.reason}"
                    </p>
                    <div className="flex gap-3 mt-3.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                      <span>Risk: <span className="text-emerald-600 font-extrabold">{dec.risk}</span></span>
                      <span>Impact: <span className="text-zinc-700 font-extrabold">{dec.impact}</span></span>
                    </div>
                  </div>
                  
                  <div className="shrink-0 flex items-center gap-2 sm:flex-col sm:items-stretch">
                    <Button variant="primary" size="sm" className="bg-zinc-950 hover:bg-zinc-900 text-[10px] font-bold uppercase tracking-wider py-1.5 px-3">
                      Approve & Exec
                    </Button>
                    <Button variant="outline" size="sm" className="border-zinc-200 hover:bg-zinc-100 text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 text-zinc-650">
                      Override
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: Competitor Intel Radar */}
          {activeTab === 'intel' && (
            <div className="flex flex-col gap-4">
              <div className="bg-violet-50/30 border border-violet-100/50 p-4 rounded-xl flex items-center gap-3">
                <BrainCircuit className="h-5 w-5 text-violet-500 shrink-0" />
                <p className="text-xs text-violet-750 font-medium leading-relaxed">
                  Competitor ad models scanned: <span className="font-extrabold">34 fashion catalogs</span>. Your quiet luxury hook variants score <span className="font-extrabold">12% higher on watchtime retention</span> than ZARA studio benchmarks.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-1">
                {competitorIntel.map((item, idx) => (
                  <div key={idx} className="p-4 bg-zinc-50/50 border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors">
                    <p className="font-bold text-zinc-800 text-xs">{item.brand}</p>
                    <div className="w-full bg-zinc-150 h-px my-2.5"></div>
                    <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest block">Trending Hook Strategy</span>
                    <p className="text-[11px] text-zinc-700 italic font-medium mt-1 leading-relaxed">"{item.trendHook}"</p>
                    
                    <div className="flex justify-between items-center mt-4 text-[9px] font-bold text-zinc-450 font-mono bg-white p-2 rounded-lg border border-zinc-150">
                      <span>Run Time: {item.adRunTime}</span>
                      <span className="text-violet-650 font-extrabold">Scale: {item.scaleTrend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Dynamic Scheduling queue */}
          {activeTab === 'calendar' && (
            <div className="flex flex-col gap-3">
              {schedulingQueue.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3.5 bg-zinc-50/60 border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-all text-xs">
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-2.5 bg-white border border-zinc-150 rounded-lg text-zinc-700 shrink-0">
                      <Calendar className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-zinc-800 text-sm leading-normal">{item.product}</p>
                        <span className="text-[8px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 border border-violet-100 rounded uppercase font-mono">
                          {item.platform}
                        </span>
                      </div>
                      <p className="text-[10px] font-semibold text-zinc-450 uppercase tracking-wider mt-0.5">
                        {item.style} • {item.type}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold font-mono text-zinc-800 block">{item.time}</span>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md inline-block mt-1 font-mono">
                      Auto-pilot Queued
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Premium Watch Time Decay curve (Upgraded V3 SVG Layout) */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full">
          
          <Card className="bg-white border border-zinc-200 shadow-xs" padding="p-5" glass={false}>
            <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                <span>Active Hook Watchtime Decay</span>
              </span>
              <span className="text-zinc-650 bg-white px-2 py-0.5 border border-zinc-200 rounded font-mono text-[9px]">15s Duration</span>
            </div>

            <div className="relative h-32 w-full border-b border-l border-zinc-200/80">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                <div className="w-full border-t border-dashed border-zinc-200/40 h-0"></div>
                <div className="w-full border-t border-dashed border-zinc-200/40 h-0"></div>
                <div className="w-full border-t border-dashed border-zinc-200/40 h-0"></div>
                <div className="w-full h-0"></div>
              </div>

              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="chartGradV3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.00" />
                  </linearGradient>
                </defs>

                <path
                  d="M 0 0 C 15 8, 25 24, 50 32 C 70 38, 85 45, 100 46 L 100 100 L 0 100 Z"
                  fill="url(#chartGradV3)"
                  className="transition-all duration-700"
                />

                <path
                  d="M 0 0 C 15 8, 25 24, 50 32 C 70 38, 85 45, 100 46"
                  fill="none"
                  stroke="#7c3aed"
                  strokeWidth="2.5"
                  className="transition-all duration-700"
                />

                <circle cx="0" cy="0" r="2.5" fill="#7c3aed" className="animate-ping" />
                <circle cx="0" cy="0" r="1.5" fill="#7c3aed" />

                <circle cx="26" cy="24" r="1.5" fill="#7c3aed" />
                <circle cx="53" cy="33" r="1.5" fill="#7c3aed" />
                
                <circle cx="100" cy="46" r="2.5" fill="#7c3aed" className="animate-ping" />
                <circle cx="100" cy="46" r="1.5" fill="#7c3aed" />
              </svg>

              <div className="absolute left-2.5 top-2 text-[9px] text-zinc-400 font-bold font-mono">100% (Hook Start)</div>
              <div className="absolute right-2.5 bottom-8 text-[9px] text-violet-600 bg-violet-50 border border-violet-100 px-2 py-0.5 rounded font-bold font-mono">
                68% Retention (Winner)
              </div>
            </div>

            <div className="flex justify-between mt-3.5 text-[8px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
              <span className="flex flex-col items-start"><span className="text-zinc-800">0s</span><span>(Hook)</span></span>
              <span className="flex flex-col items-center"><span className="text-zinc-800">4s</span><span>(Demo)</span></span>
              <span className="flex flex-col items-center"><span className="text-zinc-800">8s</span><span>(Walk)</span></span>
              <span className="flex flex-col items-center"><span className="text-zinc-800">12s</span><span>(CTA)</span></span>
              <span className="flex flex-col items-end"><span className="text-zinc-800">15s</span><span>(End)</span></span>
            </div>
          </Card>

          {/* Quick Launch Suite */}
          <Card className="bg-white border border-zinc-200 shadow-xs" padding="p-5" glass={false}>
            <h3 className="font-bold text-sm text-zinc-800 flex items-center gap-2 border-b border-zinc-150 pb-3.5 mb-4">
              <Zap className="h-4.5 w-4.5 text-zinc-950 animate-pulse" />
              <span>Autonomous Workflow Triggers</span>
            </h3>
            <div className="flex flex-col gap-2">
              <Link 
                href="/dashboard/ai-content" 
                className="w-full flex items-center justify-between text-xs font-semibold py-3.5 px-4 border border-zinc-200 rounded-xl hover:bg-zinc-50 text-zinc-750 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-violet-500 shrink-0" />
                  <span>UGC Copywriter Workbench</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </Link>

              <Link 
                href="/dashboard/ai-video" 
                className="w-full flex items-center justify-between text-xs font-semibold py-3.5 px-4 border border-zinc-200 rounded-xl hover:bg-zinc-50 text-zinc-750 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>AI UGC Video Lab</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </Link>
            </div>
          </Card>

        </div>
      </div>
      
    </div>
  );
}
