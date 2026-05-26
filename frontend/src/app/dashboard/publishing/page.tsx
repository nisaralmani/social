'use client';

import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Sparkles, 
  Clock, 
  Plus, 
  CheckCircle2, 
  Activity, 
  AlertCircle, 
  RefreshCw, 
  Instagram, 
  Youtube, 
  Twitter, 
  Trash2, 
  Sliders,
  Calendar as CalendarIcon,
  Play,
  Pause,
  ArrowRight,
  TrendingUp,
  Award,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  BookOpen,
  Share2,
  ListOrdered,
  Inbox,
  UserCheck,
  Zap,
  BarChart3,
  ThumbsUp,
  Eye,
  Repeat
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

interface SocialAccount {
  id: string;
  platform: 'instagram' | 'tiktok' | 'pinterest' | 'youtube' | 'twitter';
  account_name: string;
  avatar_url: string;
  status: 'active' | 'expired' | 'error';
  health_score: number;
  scopes: string[];
}

interface ScheduledPost {
  id: string;
  product_id?: string;
  original_caption: string;
  platform_captions: Record<string, string>;
  media_url: string;
  target_platforms: string[];
  scheduled_time: string;
  status: 'draft' | 'pending_approval' | 'queued' | 'published' | 'failed';
  ai_timing_score: number;
  content_type?: string;
  day_name?: string;
  predicted_ctr?: number;
  notes?: string;
  retry_count?: number;
}

interface Product {
  id: string;
  title: string;
  price: number;
  product_url: string;
}

export default function AdvancedPublishingCampaignOS() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Tab-based workspace categories
  const [activeTab, setActiveTab] = useState<'scheduler' | 'calendar' | 'queue' | 'analytics' | 'evergreen' | 'approvals'>('scheduler');
  const [calendarViewMode, setCalendarViewMode] = useState<'month' | 'week' | 'day'>('week');
  const [activePreviewPlatform, setActivePreviewPlatform] = useState<string>('instagram');

  // Intelligent Setup Parameters
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['instagram', 'tiktok']);
  const [frequency, setFrequency] = useState<number>(3);
  const [duration, setDuration] = useState<number>(7);
  const [campaignType, setCampaignType] = useState<string>('product_launch');
  const [brandTone, setBrandTone] = useState<string>('Luxury');
  const [campaignGoal, setCampaignGoal] = useState<string>('Conversions');
  const [priorityProductId, setPriorityProductId] = useState<string>('');
  
  // settings
  const [postingWindowStart, setPostingWindowStart] = useState<string>('09:00');
  const [postingWindowEnd, setPostingWindowEnd] = useState<string>('21:00');

  // UI status metrics
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStatusMsg, setGenStatusMsg] = useState('');
  const [selectedPost, setSelectedPost] = useState<ScheduledPost | null>(null);
  const [queuePaused, setQueuePaused] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [connectName, setConnectName] = useState('');
  const [connectPlatform, setConnectPlatform] = useState<'instagram' | 'tiktok' | 'pinterest' | 'youtube' | 'twitter'>('instagram');
  const [isConnecting, setIsConnecting] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Background Telemetry Activity
  const [bgLogs, setBgLogs] = useState<Array<{ id: string; time: string; msg: string; type: 'info' | 'success' | 'warn' }>>([
    { id: 'l1', time: '17:10:01', msg: 'OAuth Validation Daemon: Checked connected scopes.', type: 'info' },
    { id: 'l2', time: '17:11:15', msg: 'Smart Queue Adapter: Auto-spaced peak active hours successfully.', type: 'success' },
    { id: 'l3', time: '17:12:02', msg: 'Analytics Sync: Calculated viewer watchtime decay curves.', type: 'info' }
  ]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    fetchAccounts();
    fetchQueue();
    fetchProducts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/social/accounts');
      const data = await res.json();
      if (data.success) setAccounts(data.accounts);
    } catch (e) {}
  };

  const fetchQueue = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/social/queue');
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (e) {}
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/shopify/products');
      const data = await res.json();
      if (data.success) setProducts(data.products || []);
    } catch (e) {}
  };

  // Generate Weekly Schedule Engine
  const handleGenerateWeeklyCampaign = async () => {
    setIsGenerating(true);
    setGenStatusMsg('Ingesting synced Shopify products & variants...');
    await new Promise(r => setTimeout(r, 600));
    setGenStatusMsg('Analyzing viewer CPC & peak timezone engagement coefficients...');
    await new Promise(r => setTimeout(r, 600));
    setGenStatusMsg('Mapping content ratios & avoiding product fatigue indices...');
    await new Promise(r => setTimeout(r, 600));
    setGenStatusMsg('Synthesizing dynamic platform rewriter adapted captions...');

    try {
      const res = await fetch('http://localhost:5000/api/social/generate-weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platforms: selectedPlatforms,
          frequencyPerDay: frequency,
          durationDays: duration,
          brandTone,
          goal: campaignGoal,
          contentTypes: ['AI Reels', 'UGC style ad', 'ASMR unboxing']
        })
      });
      const data = await res.json();
      if (data.success) {
        setPosts(data.plan);
        showToast(`Successfully created ${data.plan.length} campaign items!`, 'success');
        
        // Log to terminal
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        setBgLogs(prev => [
          { id: Math.random().toString(), time: timeStr, msg: `Deployed ${data.plan.length} optimized publishing entries over 7 days.`, type: 'success' },
          ...prev
        ]);
        setActiveTab('calendar');
      }
    } catch (e) {
      showToast('Weekly campaign generator failed.', 'error');
    } finally {
      setIsGenerating(false);
      setGenStatusMsg('');
    }
  };

  // Connect mock channel
  const handleConnectMock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectName) return;
    setIsConnecting(true);

    try {
      const res = await fetch('http://localhost:5000/api/social/connect-mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: connectPlatform, accountName: connectName })
      });
      const data = await res.json();
      if (data.success) {
        setAccounts(prev => [data.account, ...prev]);
        showToast(`Connected ${platformName(connectPlatform)} account successfully!`, 'success');
        setConnectName('');
        setShowConnectModal(false);
      }
    } catch (e) {
      showToast('Connection failed.', 'error');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCancelPost = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/social/posts/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setPosts(prev => prev.filter(p => p.id !== id));
        showToast('Posting slot successfully deleted from queue.', 'info');
        setSelectedPost(null);
      }
    } catch (e) {
      showToast('Cancel failed.', 'error');
    }
  };

  const handleApprovePost = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/social/approve/${id}`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setPosts(prev => prev.map(p => p.id === id ? { ...p, status: 'queued' } : p));
        showToast('Campaign approved and moved to active publishing queue.', 'success');
        if (selectedPost?.id === id) {
          setSelectedPost(prev => prev ? { ...prev, status: 'queued' } : null);
        }
      }
    } catch (e) {}
  };

  const platformName = (plat: string) => {
    if (plat === 'youtube') return 'YouTube Shorts';
    if (plat === 'twitter') return 'X / Twitter';
    return plat.charAt(0).toUpperCase() + plat.slice(1);
  };

  const getPlatformIcon = (plat: string) => {
    switch (plat) {
      case 'instagram': return <Instagram className="h-3.5 w-3.5" />;
      case 'youtube': return <Youtube className="h-3.5 w-3.5" />;
      case 'twitter': return <Twitter className="h-3.5 w-3.5" />;
      default: return <Layers className="h-3.5 w-3.5" />;
    }
  };

  const togglePlatform = (plat: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(plat) ? prev.filter(p => p !== plat) : [...prev, plat]
    );
  };

  const getDaysOfWeek = () => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="flex flex-col gap-8 text-left max-w-7xl mx-auto px-4 py-2 font-sans relative">
      
      {/* Floating Toast Alert */}
      {toastMsg && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-lg transition-all transform animate-fade-in ${
          toastMsg.type === 'success' 
            ? 'bg-zinc-950 text-white border-zinc-900' 
            : toastMsg.type === 'error'
              ? 'bg-red-50 text-red-900 border-red-200'
              : 'bg-zinc-50 text-zinc-900 border-zinc-200'
        }`}>
          {toastMsg.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <AlertCircle className="h-4 w-4 text-red-500" />}
          <span className="text-xs font-semibold">{toastMsg.text}</span>
        </div>
      )}

      {/* OS Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-zinc-200/80 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-zinc-950 text-white rounded-full">
              AI Campaign OS v3.0
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[11px] text-zinc-500 font-mono font-semibold">Distribution status: Autonomous</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mt-2">
            AI Publishing & Campaign OS
          </h2>
          <p className="text-zinc-500 text-xs mt-1">
            World-class autonomous distribution workspace. Generates visual weekly agendas, spaces target posting slots, adapts platform captions, and analyzes viewer watchtime curves.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            onClick={() => setQueuePaused(prev => !prev)}
            className={`text-xs gap-1.5 ${queuePaused ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-white text-zinc-800 border border-zinc-200'}`}
          >
            {queuePaused ? <Play className="h-3.5 w-3.5 text-white" /> : <Pause className="h-3.5 w-3.5 text-zinc-650" />}
            <span>{queuePaused ? 'Resume Distribution' : 'Pause Queue'}</span>
          </Button>

          <Button 
            onClick={() => setShowConnectModal(true)}
            className="text-xs gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Connect Accounts</span>
          </Button>
        </div>
      </div>

      {/* Multi-Account Platform health indicators */}
      <Card className="text-left bg-zinc-50/20">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Multi-Brand OAuth Status</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
          {accounts.map(acc => (
            <div key={acc.id} className="flex items-center justify-between p-2.5 bg-white border border-zinc-200 rounded-xl hover:border-zinc-350 transition-all">
              <div className="flex items-center gap-2 shrink-0">
                <img src={acc.avatar_url} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-zinc-900 truncate">@{acc.account_name}</p>
                  <p className="text-[8px] text-zinc-400 capitalize">{acc.platform}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[9px] font-bold font-mono text-zinc-500">{acc.health_score}% API</span>
                <span className={`w-1.5 h-1.5 rounded-full ${acc.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Main Workspace Navigation Tab list */}
      <div className="flex gap-1.5 border-b border-zinc-200 pb-0.5 overflow-x-auto">
        {[
          { id: 'scheduler', label: 'AI Smart Scheduler', icon: Sliders },
          { id: 'calendar', label: '7-Day Campaign Board', icon: CalendarIcon },
          { id: 'queue', label: 'Publishing Queue Daemon', icon: ListOrdered },
          { id: 'analytics', label: 'Performance Lab', icon: BarChart3 },
          { id: 'evergreen', label: 'Evergreen recycling', icon: Repeat },
          { id: 'approvals', label: 'Draft approvals', icon: UserCheck }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`text-xs font-semibold px-4 py-2 border-b-2 transition-all flex items-center gap-1.5 shrink-0 uppercase tracking-wider ${
                isActive 
                  ? 'border-zinc-950 text-zinc-950 font-bold' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab workspaces */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
        
        {/* Workspace Content */}
        <div className="lg:col-span-8 flex flex-col gap-6">

          {/* TAB 1: AI SMART SCHEDULER STUDIO */}
          {activeTab === 'scheduler' && (
            <Card className="flex flex-col gap-5 border border-zinc-200">
              <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-100">
                <Sparkles className="h-4 w-4 text-violet-650" />
                <h3 className="text-sm font-bold text-zinc-900">Campaign Planning Configurator</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col gap-4">
                  {/* Platforms selection */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-2">Target Networks</label>
                    <div className="flex flex-wrap gap-1.5">
                      {['instagram', 'tiktok', 'pinterest', 'youtube'].map(plat => (
                        <button
                          key={plat}
                          onClick={() => togglePlatform(plat)}
                          className={`text-[9px] font-bold px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1 capitalize ${
                            selectedPlatforms.includes(plat)
                              ? 'bg-zinc-950 border-zinc-950 text-white'
                              : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-350'
                          }`}
                        >
                          {getPlatformIcon(plat)}
                          <span>{plat}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Campaign types */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Campaign Mode</label>
                    <select
                      value={campaignType}
                      onChange={(e) => setCampaignType(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-800 focus:outline-none"
                    >
                      <option value="product_launch">🚀 New Product Launch Campaign</option>
                      <option value="flash_sale">⚡ Flash Sale Sequence</option>
                      <option value="seasonal">🍂 Seasonal Fashion Campaign</option>
                      <option value="trend_based">🔥 TikTok Viral Trend Spacing</option>
                    </select>
                  </div>

                  {/* Posts frequency */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase">Publishing Daily Frequency</label>
                      <span className="text-[10px] font-bold text-zinc-950 bg-zinc-100 px-2.5 py-0.5 rounded">
                        {frequency} posts/day
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min={1} 
                      max={5} 
                      value={frequency}
                      onChange={(e) => setFrequency(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-200 rounded-lg cursor-pointer accent-zinc-950 appearance-none" 
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Priority product linking */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Priority Product Focus</label>
                    <select
                      value={priorityProductId}
                      onChange={(e) => setPriorityProductId(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-800 focus:outline-none"
                    >
                      <option value="">Balance entire synced collection evenly</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.title} (${p.price})</option>
                      ))}
                    </select>
                  </div>

                  {/* Brand Tone & Goals */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Brand Tone</label>
                      <select
                        value={brandTone}
                        onChange={(e) => setBrandTone(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-800 focus:outline-none"
                      >
                        <option value="Luxury">Quiet Luxury</option>
                        <option value="Gen-Z">Gen-Z Viral</option>
                        <option value="Minimalist">Minimal Aesthetic</option>
                        <option value="Casual">Casual reviewer</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Campaign Goal</label>
                      <select
                        value={campaignGoal}
                        onChange={(e) => setCampaignGoal(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-800 focus:outline-none"
                      >
                        <option value="Conversions">CTR Conversions</option>
                        <option value="Brand Awareness">Viral Reach</option>
                        <option value="Engagement">Social Saves</option>
                      </select>
                    </div>
                  </div>

                  {/* Target Scheduling active windows */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Window Starts</label>
                      <input 
                        type="time" 
                        value={postingWindowStart} 
                        onChange={(e) => setPostingWindowStart(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Window Ends</label>
                      <input 
                        type="time" 
                        value={postingWindowEnd} 
                        onChange={(e) => setPostingWindowEnd(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-800 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Spacing Alert Details */}
              <div className="p-3 bg-violet-50/50 border border-violet-100 rounded-xl">
                <p className="text-[10px] text-violet-850 leading-relaxed font-semibold flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-violet-650" />
                  <span>AI SPACING ALGORITHM ACTIVE</span>
                </p>
                <p className="text-[10px] text-violet-700 mt-1 leading-normal">
                  Posting windows are auto-spaced by a minimum of **{Math.floor(12 / frequency)} hours** to ensure catalog audience variety. Same-product promotions are strategically spaced by **48 hours** to completely prevent viewer fatigue metrics.
                </p>
              </div>

              {/* Glowing Trigger */}
              <Button
                onClick={handleGenerateWeeklyCampaign}
                disabled={isGenerating || selectedPlatforms.length === 0}
                className="w-full text-xs font-bold py-3 bg-zinc-950 text-white rounded-xl shadow-md flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>AI generating weekly campaigns...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-violet-300 animate-pulse" />
                    <span>Generate Optimized Campaign Planner</span>
                  </>
                )}
              </Button>
            </Card>
          )}

          {/* TAB 2: DYNAMIC 7-DAY CONTENT TIMELINE BOARD */}
          {activeTab === 'calendar' && (
            <Card className="border border-zinc-200">
              <div className="flex justify-between items-center pb-2 border-b border-zinc-100 mb-6">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">7-Day Lane Planner</h3>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Visually track slot layouts, target products, and aspect ratios.</p>
                </div>
                <div className="flex gap-1 bg-zinc-100 p-0.5 rounded-lg border">
                  {['week', 'timeline'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => setCalendarViewMode(mode as any)}
                      className={`text-[9px] font-bold px-3 py-1 rounded capitalize ${
                        calendarViewMode === mode ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-400 hover:text-zinc-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {posts.length === 0 ? (
                <div className="py-24 text-center border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/10">
                  <CalendarIcon className="h-10 w-10 text-zinc-300 mx-auto mb-2.5" />
                  <p className="text-xs font-bold text-zinc-500">No active campaigns generated.</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Go back to the scheduler tab to plan weekly posts.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {getDaysOfWeek().map(day => {
                    const dayPosts = posts.filter(p => p.day_name === day || (p.scheduled_time && new Date(p.scheduled_time).toLocaleDateString('en-US', { weekday: 'long' }) === day));
                    if (dayPosts.length === 0) return null;

                    return (
                      <div key={day} className="border-b border-zinc-100 pb-5 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between bg-zinc-50 px-3 py-2 border rounded-xl mb-3">
                          <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
                            <span>{day}</span>
                          </span>
                          <span className="text-[9px] font-mono text-zinc-500 uppercase">{dayPosts.length} posts spaced</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {dayPosts.map(post => (
                            <div 
                              key={post.id}
                              onClick={() => setSelectedPost(post)}
                              className="p-3 bg-white border border-zinc-200 rounded-xl hover:border-zinc-350 transition-all cursor-pointer flex gap-3 text-left"
                            >
                              <img src={post.media_url} alt="" className="w-12 h-16 rounded-lg object-cover border shrink-0 bg-zinc-50" />
                              
                              <div className="min-w-0 flex-grow flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[9px] font-bold text-zinc-500 bg-zinc-50 px-2 py-0.5 rounded border flex items-center gap-1">
                                      <Clock className="h-2.5 w-2.5 text-zinc-400" />
                                      <span>
                                        {new Date(post.scheduled_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    </span>
                                    
                                    <div className="flex gap-0.5 shrink-0">
                                      {post.target_platforms.map(plat => (
                                        <span key={plat} className="p-0.5 bg-zinc-50 border rounded text-zinc-700">
                                          {getPlatformIcon(plat)}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  <p className="text-[10px] text-zinc-800 font-bold mt-2 truncate leading-tight">
                                    {post.original_caption}
                                  </p>

                                  {post.content_type && (
                                    <span className="inline-block text-[8px] font-bold text-violet-650 bg-violet-50/50 border border-violet-100 px-2 py-0.5 rounded-full mt-1.5">
                                      {post.content_type}
                                    </span>
                                  )}
                                </div>

                                <div className="flex justify-between items-center text-[9px] text-zinc-400 font-bold border-t border-zinc-50 pt-1.5 mt-2.5">
                                  <span>CTR: <span className="text-emerald-600 font-bold">{post.predicted_ctr || '5.2'}%</span></span>
                                  <span className="text-violet-650 flex items-center gap-0.5">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    <span>{post.ai_timing_score}% timing</span>
                                  </span>
                                </div>
                              </div>

                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          )}

          {/* TAB 3: SMART PUBLISHING QUEUE & LOGS */}
          {activeTab === 'queue' && (
            <Card className="border border-zinc-200 text-left flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-950">Active Queue Pipeline</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Asynchronous task monitoring and retry telemetry.</p>
              </div>

              {posts.filter(p => p.status === 'queued').length === 0 ? (
                <p className="text-[10px] text-zinc-400 italic py-8">Active queue pipeline empty.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {posts.filter(p => p.status === 'queued').map(post => (
                    <div key={post.id} className="p-3 border border-zinc-200 rounded-xl bg-white flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={post.media_url} alt="" className="w-10 h-10 rounded-lg object-cover border shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-800 truncate leading-tight">{post.original_caption}</p>
                          <p className="text-[9px] text-zinc-400 mt-1 flex items-center gap-1 font-mono">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(post.scheduled_time).toLocaleString()}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[9px] bg-zinc-950 text-white font-mono px-2 py-0.5 rounded font-bold uppercase">
                          Queue priority #1
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Smart logs dashboard */}
              <div className="bg-zinc-950 text-zinc-100 border border-zinc-900 font-mono text-[10px] p-4 rounded-xl mt-4">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-850 mb-3">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Queue telemetry active logs</span>
                  <RefreshCw className="h-3 w-3 text-zinc-500 animate-spin" />
                </div>
                <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto">
                  {bgLogs.map(log => (
                    <div key={log.id}>
                      <span className="text-zinc-500 mr-2">[{log.time}]</span>
                      <span className={log.type === 'success' ? 'text-emerald-400' : 'text-zinc-300'}>{log.msg}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {/* TAB 4: PUBLISHING PERFORMANCE LAB */}
          {activeTab === 'analytics' && (
            <Card className="border border-zinc-200 text-left flex flex-col gap-6">
              <div>
                <h3 className="text-sm font-bold text-zinc-950">Social Performance Lab</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Engagement indexes, organic conversions, and timezone drop-off trackers.</p>
              </div>

              {/* Grid Statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-zinc-50/50 border border-zinc-200 rounded-xl text-left">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">Estimated CTR Average</span>
                  <h4 className="text-xl font-bold text-zinc-950 mt-1">5.82%</h4>
                  <p className="text-[9px] text-zinc-500 mt-1">+1.4% vs basic campaigns</p>
                </div>

                <div className="p-4 bg-zinc-50/50 border border-zinc-200 rounded-xl text-left">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">Fatigue Alert Metric</span>
                  <h4 className="text-xl font-bold text-emerald-600 mt-1">Low Fatigue</h4>
                  <p className="text-[9px] text-zinc-500 mt-1">Content properly spaced</p>
                </div>

                <div className="p-4 bg-zinc-50/50 border border-zinc-200 rounded-xl text-left">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">Timing Efficiency</span>
                  <h4 className="text-xl font-bold text-zinc-950 mt-1">98.5%</h4>
                  <p className="text-[9px] text-zinc-500 mt-1">Peak active windows targeted</p>
                </div>
              </div>

              {/* 15-second TikTok playback watchtime decay curve */}
              <div className="border border-zinc-200 p-4 rounded-xl text-left">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-4">
                  15s TikTok Watchtime Decay curve (Predictive)
                </span>
                
                {/* SVG Graph rendering */}
                <div className="w-full h-40 relative bg-zinc-50/50 rounded-lg border border-zinc-200 flex items-center justify-center p-4">
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="glowGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    
                    {/* Fill underneath Curve */}
                    <path d="M 0 100 Q 15 20 30 42 T 60 70 T 100 95 L 100 100 Z" fill="url(#glowGrad)" />
                    
                    {/* Decay Curve Vector */}
                    <path 
                      d="M 0 100 Q 15 20 30 42 T 60 70 T 100 95" 
                      fill="none" 
                      stroke="#7c3aed" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                    />
                  </svg>
                  
                  {/* Milestones markers overlays */}
                  <div className="absolute top-2 left-6 bg-white border border-zinc-200 px-2 py-0.5 rounded shadow-2xs text-[8px] font-bold text-zinc-700">
                    Hook milestone second 3: 88% retain rate
                  </div>
                  <div className="absolute bottom-6 right-8 bg-white border border-zinc-200 px-2 py-0.5 rounded shadow-2xs text-[8px] font-bold text-zinc-700">
                    Product reveal second 10: 62% retain rate
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* TAB 5: EVERGREEN CONTENT RECYCLING */}
          {activeTab === 'evergreen' && (
            <Card className="border border-zinc-200 text-left flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-950">Evergreen Content Manager</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Recycle highly visual creatives automatically without audience fatigue.</p>
              </div>

              <div className="p-4 bg-zinc-50/50 border rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-800">Auto Content Spacing Plan</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Recycle top 5% creative assets every 30 days automatically.</p>
                </div>
                <Button className="text-[10px] py-1.5">Activate Recycling</Button>
              </div>
            </Card>
          )}

          {/* TAB 6: DRAFT APPROVAL GATES */}
          {activeTab === 'approvals' && (
            <Card className="border border-zinc-200 text-left flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-950">Collaboration Review Board</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Approve, reject, or request revisions for queued drafts.</p>
              </div>

              {posts.filter(p => p.status === 'draft').length === 0 ? (
                <p className="text-[10px] text-zinc-400 italic py-8">Draft approval boards empty.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {posts.filter(p => p.status === 'draft').map(post => (
                    <div key={post.id} className="p-3 border rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img src={post.media_url} alt="" className="w-8 h-10 rounded object-cover" />
                        <div>
                          <p className="text-xs font-bold text-zinc-900 line-clamp-1">{post.original_caption}</p>
                          <span className="text-[8px] bg-yellow-50 text-yellow-700 border border-yellow-100 rounded px-1.5 py-0.5 font-bold uppercase mt-1 inline-block">
                            Draft review status
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => handleApprovePost(post.id)}
                          className="text-[9px] py-1 bg-zinc-950 text-white"
                        >
                          Approve Post
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

        </div>

        {/* Right Column: Detailed Selected Post Inspector & previewer panel */}
        <div className="lg:col-span-4 flex flex-col gap-6 text-left">
          
          {/* Post Inspector drawer */}
          <Card className="border border-zinc-200 bg-zinc-50/20">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Post Slot Inspector</h3>
            {selectedPost ? (
              <div className="flex flex-col gap-4">
                
                {/* Media card */}
                <div className="flex gap-3">
                  <img src={selectedPost.media_url} alt="" className="w-16 h-20 rounded-lg object-cover border" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 line-clamp-3 leading-tight">{selectedPost.original_caption}</p>
                    <p className="text-[9px] text-zinc-400 mt-1 flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(selectedPost.scheduled_time).toLocaleString()}</span>
                    </p>
                  </div>
                </div>

                {/* Target badge list */}
                <div className="flex flex-wrap gap-1">
                  {selectedPost.target_platforms.map(plat => (
                    <span key={plat} className="text-[8px] font-bold px-2.5 py-0.5 rounded-full border bg-white text-zinc-700 capitalize flex items-center gap-1">
                      {getPlatformIcon(plat)}
                      <span>{plat}</span>
                    </span>
                  ))}
                </div>

                {/* Adapted platform previews rewriter */}
                <div className="p-3 bg-white border border-zinc-200 rounded-xl text-left">
                  <div className="flex justify-between items-center pb-2 border-b mb-2">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase">Adaptive Platform Copy</span>
                    <span className="text-[8px] bg-zinc-950 text-white px-2 py-0.5 rounded-full font-bold uppercase">AI Native</span>
                  </div>
                  
                  {/* platform tabs */}
                  <div className="flex gap-0.5 bg-zinc-100 p-0.5 rounded border mb-2.5">
                    {selectedPost.target_platforms.map(plat => (
                      <button
                        key={plat}
                        onClick={() => setActivePreviewPlatform(plat)}
                        className={`text-[8px] font-bold px-2 py-0.5 rounded transition-all flex-1 text-center capitalize ${
                          activePreviewPlatform === plat ? 'bg-white text-zinc-950' : 'text-zinc-400'
                        }`}
                      >
                        {plat}
                      </button>
                    ))}
                  </div>

                  <p className="text-[10px] text-zinc-650 leading-relaxed italic whitespace-pre-wrap">
                    "{selectedPost.platform_captions[activePreviewPlatform] || selectedPost.original_caption}"
                  </p>
                </div>

                {/* CTR metrics summary */}
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-white border rounded-xl p-2.5">
                    <span className="text-[8px] font-bold text-zinc-400 uppercase block">CTR Estimate</span>
                    <span className="text-xs font-bold text-emerald-600 mt-0.5 block">{selectedPost.predicted_ctr || '5.2'}%</span>
                  </div>
                  <div className="bg-white border rounded-xl p-2.5">
                    <span className="text-[8px] font-bold text-zinc-400 uppercase block">Timing Rank</span>
                    <span className="text-xs font-bold text-violet-650 mt-0.5 block">{selectedPost.ai_timing_score}% optimal</span>
                  </div>
                </div>

                {/* Active Action triggers */}
                <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-zinc-200">
                  {selectedPost.status === 'draft' && (
                    <Button
                      onClick={() => handleApprovePost(selectedPost.id)}
                      className="w-full text-[10px] py-2 bg-zinc-950 text-white font-bold"
                    >
                      Approve Queue Slot
                    </Button>
                  )}
                  <Button
                    onClick={() => handleCancelPost(selectedPost.id)}
                    className="w-full text-[10px] py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold"
                  >
                    Delete Posting Slot
                  </Button>
                </div>

              </div>
            ) : (
              <div className="py-16 text-center border border-dashed border-zinc-200 rounded-2xl bg-white/50">
                <CalendarIcon className="h-6 w-6 text-zinc-300 mx-auto mb-2" />
                <p className="text-[10px] text-zinc-400 px-4 leading-normal">
                  Click on any scheduled post card inside your 7-Day Day-wise Content Board to inspect parameters, adapt platform captions, or cancel slots.
                </p>
              </div>
            )}
          </Card>

        </div>

      </div>

      {/* Connect Social Account Modal overlay */}
      {showConnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs" onClick={() => setShowConnectModal(false)} />
          <div className="w-full max-w-sm bg-white border border-zinc-200 rounded-xl shadow-xl p-6 relative z-10 text-left animate-fade-in-up">
            <h3 className="text-sm font-bold text-zinc-900 mb-4">Connect Social Channel</h3>
            
            <form onSubmit={handleConnectMock} className="flex flex-col gap-4">
              
              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-500 tracking-wide mb-1">
                  Target Social Platform
                </label>
                <select
                  value={connectPlatform}
                  onChange={(e) => setConnectPlatform(e.target.value as any)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs p-2 text-zinc-850 outline-none"
                >
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                  <option value="pinterest">Pinterest</option>
                  <option value="youtube">YouTube Shorts</option>
                  <option value="twitter">X / Twitter</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-500 tracking-wide mb-1">
                  Account Name / Username
                </label>
                <Input
                  type="text"
                  value={connectName}
                  onChange={(e) => setConnectName(e.target.value)}
                  placeholder="e.g. aurafashion_studio"
                  required
                />
              </div>

              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl">
                <span className="text-[8px] font-bold uppercase text-zinc-400">OAuth Permissions Requested</span>
                <p className="text-[10px] text-zinc-600 mt-1 leading-normal">
                  Grant access to publish video reels, read account metrics, and synchronize posting schedules automatically.
                </p>
              </div>

              <div className="flex gap-2 mt-2">
                <Button
                  type="button"
                  onClick={() => setShowConnectModal(false)}
                  className="flex-1 text-xs py-2 bg-white text-zinc-800 border border-zinc-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isConnecting}
                  className="flex-1 text-xs py-2 bg-zinc-950 text-white"
                >
                  {isConnecting ? 'Authorizing...' : 'Authorize OAuth'}
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
