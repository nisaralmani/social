'use client';

import React, { useState } from 'react';
import { Terminal, Plus, Trash2, Layers, Check } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ToastContainer, ToastMessage } from '../../../components/ui/Toast';

export default function DashboardPromptTemplates() {
  const [prompts, setPrompts] = useState<any[]>([
    {
      id: 'p1',
      name: 'Viral TikTok/Reel Hooks',
      category: 'viral_hook',
      description: 'Generate high-energy opening visual cues and spoken hooks for short form clips.',
      system_prompt: 'You are a viral growth coach specialize in split-second triggers.',
      is_default: true
    },
    {
      id: 'p2',
      name: 'High-End Luxury Branding',
      category: 'luxury_branding',
      description: 'Draft elegant sensory-driven descriptions highlighting custom fine-details.',
      system_prompt: 'You are a senior copywriter representing elite D2C luxury houses.',
      is_default: true
    },
    {
      id: 'p3',
      name: 'Problem-Solution PAS Ad Script',
      category: 'problem_solution',
      description: 'Position product as hero addressing real user pain points directly.',
      system_prompt: 'You are a direct response marketing legend optimizing convert metrics.',
      is_default: true
    }
  ]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('viral_hook');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [userPrompt, setUserPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'error') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleAddPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !systemPrompt || !userPrompt) {
      return showToast('Please fill out all required fields.', 'error');
    }

    setIsLoading(true);
    showToast('Registering custom prompt blueprint...', 'info');

    setTimeout(() => {
      const mockObj = {
        id: 'p-custom-' + Math.random(),
        name,
        category,
        description,
        system_prompt: systemPrompt,
        is_default: false
      };

      setPrompts(prev => [...prev, mockObj]);
      setName('');
      setDescription('');
      setSystemPrompt('');
      setUserPrompt('');
      setIsLoading(false);
      showToast('Custom prompt blueprint created successfully!', 'success');
    }, 1000);
  };

  const handleDeletePrompt = (id: string) => {
    setPrompts(prev => prev.filter(p => p.id !== id));
    showToast('Prompt template deleted from workspace database.', 'success');
  };

  return (
    <div className="flex flex-col gap-6">
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-white/5 pb-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Prompt Template Registry</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Build and optimize reusable copywriting blueprints for social content runs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Prompts list column */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <Card className="border-slate-200/50 dark:border-white/5 flex flex-col gap-4 shadow-xl">
            <h3 className="font-bold text-sm text-slate-700 dark:text-indigo-200 flex items-center gap-2">
              <Terminal className="h-4.5 w-4.5 text-indigo-500" />
              <span>Available Blueprints ({prompts.length})</span>
            </h3>

            <div className="flex flex-col gap-3.5 max-h-[460px] overflow-y-auto pr-2">
              {prompts.map(p => (
                <div key={p.id} className="p-4 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 rounded-2xl flex items-start justify-between gap-4 group transition-all">
                  <div>
                    <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">{p.name}</h4>
                    <span className="text-[9px] bg-indigo-500/10 border border-indigo-500/15 text-indigo-500 px-2 py-0.5 rounded-full inline-block mt-1 font-mono uppercase tracking-wider">
                      {p.category}
                    </span>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.description || 'No description cataloged.'}</p>
                  </div>

                  {!p.is_default && (
                    <button
                      onClick={() => handleDeletePrompt(p.id)}
                      className="p-1.5 bg-red-950/40 border border-red-900 rounded-lg text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Create prompt form column */}
        <div className="lg:col-span-6">
          <Card className="border-slate-200/50 dark:border-white/5 flex flex-col gap-4 shadow-xl">
            <h3 className="font-bold text-sm text-slate-700 dark:text-indigo-200 flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 text-indigo-500 animate-pulse" />
              <span>Compile New Custom Framework</span>
            </h3>

            <form onSubmit={handleAddPromptSubmit} className="flex flex-col gap-4">
              <Input
                label="Blueprint framework name"
                placeholder="e.g. AIDA Content Structurer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Prompt Category classification</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-white"
                >
                  <option value="viral_hook">Viral video hooks</option>
                  <option value="luxury_branding">Luxury description structures</option>
                  <option value="problem_solution">Problem Solution PAS scripts</option>
                  <option value="ugc_format">UGC social ad storyboard</option>
                </select>
              </div>

              <Input
                label="Brief Description directive"
                placeholder="e.g. Creates structural frames using Attention-Interest-Desire-Action guides"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">System Prompt Blueprint</label>
                <textarea
                  rows={2}
                  placeholder="You are an expert direct-response copywriter representing e-commerce channels..."
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-white font-mono placeholder-slate-600"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">User Prompt Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Draft marketing ad for {product_title} in voice {brand_tone}..."
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-white font-mono placeholder-slate-600"
                  required
                />
              </div>

              <Button type="submit" loading={isLoading} className="w-full mt-2 py-3.5">
                {!isLoading && <Plus className="h-4 w-4 mr-2" />}
                <span>Register Custom Prompt</span>
              </Button>
            </form>
          </Card>
        </div>

      </div>

    </div>
  );
}
