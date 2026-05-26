'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';

export type ProductView = 'grid' | 'table' | 'list' | 'kanban';
export type MarketingStage = 'inactive' | 'pending' | 'ready' | 'viral';

export interface ProductVariant {
  title: string;
  price: string;
  sku: string;
  inventory_quantity: number;
}

export interface ProductImage {
  id: string;
  image_url: string;
  position?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  handle: string;
  price: number;
  compare_at_price?: number;
  currency?: string;
  inventory_quantity: number;
  product_url?: string;
  status: string;
  marketing_stage?: MarketingStage;
  product_images?: ProductImage[];
  products_collections?: { collections: { title: string } }[];
  variants?: ProductVariant[];
  ai_insights?: {
    marketing_score: number;
    trending_label: string;
    suggested_channels: string[];
    hooks: string[];
    tags: string[];
  };
}

export interface SyncLog {
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
}

export interface SyncMetrics {
  total: number;
  current: number;
  completed: number;
  failed: number;
}

export const useProducts = (initialProducts: Product[] = []) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [view, setView] = useState<ProductView>('grid');
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [selectedStage, setSelectedStage] = useState<MarketingStage | 'all'>('all');
  const [priceRange, setPriceRange] = useState<{ min: string; max: string }>({ min: '', max: '' });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // Sorting state
  const [sortField, setSortField] = useState<keyof Product | 'collection' | 'marketing_stage'>('title');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  // Checked/Selected items for bulk actions
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  
  // Drawer state
  const [drawerProductId, setDrawerProductId] = useState<string | null>(null);
  
  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncMetrics, setSyncMetrics] = useState<SyncMetrics>({ total: 0, current: 0, completed: 0, failed: 0 });
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);

  // Sync progress interval ref to prevent memory leaks on unmount
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, []);

  // Local storage caching triggers
  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setProducts(initialProducts);
    }
  }, [initialProducts]);

  // Seed default AI insights for products if they don't have them
  const enrichedProducts = useMemo(() => {
    return products.map((p) => {
      // If product has no marketing stage, assign one deterministically or default
      const marketing_stage: MarketingStage = p.marketing_stage || 
        (p.inventory_quantity === 0 ? 'inactive' : 
         p.price > 150 ? 'ready' : 
         p.inventory_quantity > 100 ? 'viral' : 'pending');

      const ai_insights = p.ai_insights || {
        marketing_score: Math.min(100, Math.max(40, Math.floor(((p.price + p.inventory_quantity) % 40) + 55))),
        trending_label: p.inventory_quantity > 80 ? 'Viral Velocity' : p.price > 100 ? 'Premium Standard' : 'Rising Demand',
        suggested_channels: p.price > 150 
          ? ['Pinterest', 'Instagram'] 
          : ['TikTok', 'Instagram', 'Pinterest'],
        hooks: [
          `Why this is the perfect addition to your minimal aesthetic ✨`,
          `Obsessed is an understatement. Unboxing the ${p.title} 📦`,
          `This minor upgrade made a massive difference in my daily setup.`,
        ],
        tags: ['minimalist', 'aesthetic', 'lifestyle', 'd2c-favs'],
      };

      return {
        ...p,
        marketing_stage,
        ai_insights,
      };
    });
  }, [products]);

  // Extract all unique collections available
  const collectionsList = useMemo(() => {
    const list = new Set<string>();
    enrichedProducts.forEach((p) => {
      p.products_collections?.forEach((pc) => {
        if (pc.collections?.title) {
          list.add(pc.collections.title);
        }
      });
    });
    return Array.from(list);
  }, [enrichedProducts]);

  // Extract all unique tags
  const tagsList = useMemo(() => {
    const list = new Set<string>();
    enrichedProducts.forEach((p) => {
      p.ai_insights?.tags?.forEach((t) => list.add(t));
    });
    return Array.from(list);
  }, [enrichedProducts]);

  // Filtered & Sorted inventory list
  const processedProducts = useMemo(() => {
    let result = [...enrichedProducts];

    // 1. Search Query (Fuzzy Search)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.handle || '').toLowerCase().includes(q)
      );
    }

    // 2. Collection filter
    if (selectedCollection !== 'all') {
      result = result.filter((p) =>
        p.products_collections?.some((pc) => pc.collections?.title === selectedCollection)
      );
    }

    // 3. Marketing Stage filter
    if (selectedStage !== 'all') {
      result = result.filter((p) => p.marketing_stage === selectedStage);
    }

    // 4. Price range filter
    if (priceRange.min) {
      const minVal = parseFloat(priceRange.min);
      if (!isNaN(minVal)) {
        result = result.filter((p) => p.price >= minVal);
      }
    }
    if (priceRange.max) {
      const maxVal = parseFloat(priceRange.max);
      if (!isNaN(maxVal)) {
        result = result.filter((p) => p.price <= maxVal);
      }
    }

    // 5. Selected tags filter (matches all selected tags)
    if (selectedTags.length > 0) {
      result = result.filter((p) =>
        selectedTags.every((t) => p.ai_insights?.tags?.includes(t))
      );
    }

    // 6. Sorting logic
    result.sort((a, b) => {
      let aVal: any = a[sortField as keyof Product];
      let bVal: any = b[sortField as keyof Product];

      // Handle nested or complex fields
      if (sortField === 'collection') {
        aVal = a.products_collections?.[0]?.collections?.title || '';
        bVal = b.products_collections?.[0]?.collections?.title || '';
      }

      // Safe checks
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal || '').toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [enrichedProducts, searchQuery, selectedCollection, selectedStage, priceRange, selectedTags, sortField, sortDirection]);

  // Checked lists toggle operations
  const toggleCheck = useCallback((id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleAllChecked = useCallback(() => {
    setCheckedIds((prev) => {
      if (prev.size === processedProducts.length) {
        return new Set();
      } else {
        return new Set(processedProducts.map((p) => p.id));
      }
    });
  }, [processedProducts]);

  const clearChecked = useCallback(() => {
    setCheckedIds(new Set());
  }, []);

  // Preset Filters
  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCollection('all');
    setSelectedStage('all');
    setPriceRange({ min: '', max: '' });
    setSelectedTags([]);
  }, []);

  // Slide drawer active item
  const selectedProduct = useMemo(() => {
    return enrichedProducts.find((p) => p.id === drawerProductId) || null;
  }, [enrichedProducts, drawerProductId]);

  // Mock Premium Sync Trigger
  const triggerMockSync = useCallback((onComplete?: (updatedProducts: Product[]) => void) => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncProgress(0);
    setSyncMetrics({ total: 10, current: 0, completed: 0, failed: 0 });
    setSyncLogs([]);

    const addLog = (message: string, level: 'info' | 'success' | 'warn' | 'error' = 'info') => {
      setSyncLogs((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          level,
          message,
        },
        ...prev,
      ]);
    };

    addLog('Establishing handshake with Shopify store api...', 'info');

    // Simulate stepping through progress
    const steps = [
      { progress: 10, msg: 'OAuth connection handshake secured.', level: 'success' },
      { progress: 20, msg: 'Retrieving Shopify product meta-fields.', level: 'info' },
      { progress: 30, msg: 'Comparing duplicate product handles.', level: 'info' },
      { progress: 40, msg: 'Importing "Aura Minimalist Ceramic Vase" - Syncing image gallery and SEO.', level: 'success' },
      { progress: 55, msg: 'Importing "Zen Ergonomic Office Chair" - Resolved 1 custom variant tag.', level: 'success' },
      { progress: 70, msg: 'Importing "HyperCharge 100W Power Bank" - Auto matched collection "Tech Essentials".', level: 'success' },
      { progress: 85, msg: 'AI processing active - calculating market trending metrics and generating promo hooks.', level: 'info' },
      { progress: 95, msg: 'Compiling product relationships and updating PostgreSQL join indexes.', level: 'info' },
      { progress: 100, msg: 'Shopify Sync Workspace fully active. Ready for campaign generation.', level: 'success' },
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        const step = steps[stepIdx];
        setSyncProgress(step.progress);
        addLog(step.msg, step.level as any);
        
        // Update sync metrics based on progress
        setSyncMetrics((prev) => {
          const syncedCount = Math.floor((step.progress / 100) * 3); // mock 3 synced
          return {
            total: 3,
            current: syncedCount,
            completed: syncedCount,
            failed: 0,
          };
        });

        stepIdx++;
      } else {
        if (syncIntervalRef.current) {
          clearInterval(syncIntervalRef.current);
          syncIntervalRef.current = null;
        }
        setIsSyncing(false);
        if (onComplete) {
          onComplete([]);
        }
      }
    }, 900);
    syncIntervalRef.current = interval;
  }, [isSyncing]);

  return {
    products: enrichedProducts,
    setProducts,
    view,
    setView,
    searchQuery,
    setSearchQuery,
    selectedCollection,
    setSelectedCollection,
    selectedStage,
    setSelectedStage,
    priceRange,
    setPriceRange,
    selectedTags,
    setSelectedTags,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    checkedIds,
    toggleCheck,
    toggleAllChecked,
    clearChecked,
    resetFilters,
    collectionsList,
    tagsList,
    processedProducts,
    drawerProductId,
    setDrawerProductId,
    selectedProduct,
    
    // Sync hooks
    isSyncing,
    syncProgress,
    syncMetrics,
    syncLogs,
    triggerMockSync,
  };
};
