'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { 
  ShoppingBag, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  X, 
  Download, 
  ExternalLink, 
  ArrowRight, 
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Plus,
  Upload,
  Grid,
  List,
  Table,
  Columns,
  Copy,
  Trash2,
  Tag as TagIcon,
  SlidersHorizontal,
  TrendingUp,
  Check,
  ChevronDown,
  ArrowUpDown,
  FileSpreadsheet,
  Video
} from 'lucide-react';
import Link from 'next/link';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Skeleton } from '../../../components/ui/Skeleton';
import { ToastContainer, ToastMessage } from '../../../components/ui/Toast';
import { useProducts, Product, ProductView, MarketingStage } from '../../../hooks/useProducts';

const BACKEND_URL = 'http://localhost:5000/api';

export default function DashboardProducts() {
  const [isPending, startTransition] = useTransition();

  // Store Auth states
  const [connectedStore, setConnectedStore] = useState<any>(null);
  const [shopDomainInput, setShopDomainInput] = useState('');
  
  // Custom hook containing robust database visualizer states and handlers
  const {
    products,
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
    
    // Sync states
    isSyncing,
    syncProgress,
    syncMetrics,
    syncLogs,
    triggerMockSync,
  } = useProducts();

  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showSyncLogDrawer, setShowSyncLogDrawer] = useState(false);

  // Manual product modal states
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [manualPrice, setManualPrice] = useState('49.99');
  const [manualInventory, setManualInventory] = useState('50');
  const [manualImages, setManualImages] = useState(
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=600&auto=format&fit=crop\nhttps://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop'
  );
  const [isManualSubmitting, setIsManualSubmitting] = useState(false);

  // CSV import modal states
  const [isImportCSVOpen, setIsImportCSVOpen] = useState(false);
  const [isCSVImporting, setIsCSVImporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isDecoupleConfirmOpen, setIsDecoupleConfirmOpen] = useState(false);

  // Image detail state in drawer
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const showToast = (message: string, type: 'success' | 'info' | 'error') => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    // Read session configurations
    const storeObj = localStorage.getItem('connected_store');
    if (storeObj) {
      const parsedStore = JSON.parse(storeObj);
      setConnectedStore(parsedStore);
      loadInventoryCatalog(parsedStore.id);
    }
  }, []);

  const loadInventoryCatalog = async (storeId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/shopify/products?storeId=${storeId}`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.products);
        // Persist to local sandbox cache to prevent loss during tab switching
        localStorage.setItem('sandbox_products', JSON.stringify(data.products));
      }
    } catch (err) {
      console.warn('Backend offline. Triggering offline sandbox products list.');
      loadOfflineCatalog();
    } finally {
      setIsLoading(false);
    }
  };

  const loadOfflineCatalog = () => {
    const saved = localStorage.getItem('sandbox_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          setProducts(parsed);
          return;
        }
      } catch (e) {
        console.error('Failed to parse sandbox_products', e);
      }
    }

    const mockProducts: Product[] = [
      {
        id: 'mock-1',
        title: 'Aura Minimalist Ceramic Vase',
        description: 'A hand-thrown terracotta ceramic vase with unique ribbed textures and matte off-white glaze. Crafted sustainably for premium spaces.',
        handle: 'aura-ceramic-vase',
        price: 89.00,
        inventory_quantity: 45,
        status: 'active',
        product_url: 'https://sandbox.myshopify.com/products/aura-ceramic-vase',
        product_images: [
          { id: 'img-v1', image_url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop' },
          { id: 'img-v2', image_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=600&auto=format&fit=crop' }
        ],
        products_collections: [{ collections: { title: 'Home Decor' } }],
        variants: [
          { title: 'Matte White', price: '89.00', sku: 'AURA-VASE-WHT', inventory_quantity: 25 },
          { title: 'Terracotta Brown', price: '95.00', sku: 'AURA-VASE-TER', inventory_quantity: 20 }
        ]
      },
      {
        id: 'mock-2',
        title: 'Zen Ergonomic Office Chair',
        description: 'Elevate your office space with fully adjustable premium leather lumbar support and high-density memory cushions.',
        handle: 'zen-office-chair',
        price: 349.99,
        inventory_quantity: 12,
        status: 'active',
        product_url: 'https://sandbox.myshopify.com/products/zen-office-chair',
        product_images: [
          { id: 'img-c1', image_url: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?q=80&w=600&auto=format&fit=crop' }
        ],
        products_collections: [{ collections: { title: 'Furniture' } }],
        variants: [
          { title: 'Saddle Leather', price: '349.99', sku: 'ZEN-CHAIR-SAD', inventory_quantity: 12 }
        ]
      },
      {
        id: 'mock-3',
        title: 'HyperCharge 100W Power Bank',
        description: 'Super-compact 100W Power Bank equipped with smart power allocation and fast charge. Power up your laptop, phone, and tablet.',
        handle: 'hypercharge-powerbank',
        price: 59.99,
        inventory_quantity: 120,
        status: 'active',
        product_url: 'https://sandbox.myshopify.com/products/hypercharge-powerbank',
        product_images: [
          { id: 'img-p1', image_url: 'https://images.unsplash.com/photo-1609592424109-dd235b01ba90?q=80&w=600&auto=format&fit=crop' }
        ],
        products_collections: [{ collections: { title: 'Tech Essentials' } }],
        variants: [
          { title: 'Carbon Gray', price: '59.99', sku: 'HYPER-CHARGE-100', inventory_quantity: 120 }
        ]
      }
    ];

    setProducts(mockProducts);
    localStorage.setItem('sandbox_products', JSON.stringify(mockProducts));
  };

  const connectSandboxStore = async () => {
    setIsLoading(true);
    showToast('Initializing sandbox credentials...', 'info');

    try {
      const response = await fetch(`${BACKEND_URL}/shopify/mock-connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          shopDomain: shopDomainInput || 'sandbox-lifestyle', 
          storeName: 'Aura Lifestyle Sandbox' 
        })
      });

      const data = await response.json();
      if (data.success) {
        localStorage.setItem('connected_store', JSON.stringify(data.store));
        setConnectedStore(data.store);
        await loadInventoryCatalog(data.store.id);
        showToast('Connected successfully! Sandbox products synced.', 'success');
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      // Offline fallback
      const mockStoreObj = { id: 'mock-id', shopify_domain: 'sandbox.myshopify.com', store_name: 'Sandbox Lifestyle Studio' };
      localStorage.setItem('connected_store', JSON.stringify(mockStoreObj));
      setConnectedStore(mockStoreObj);
      loadOfflineCatalog();
      showToast('Offline Sandbox active successfully.', 'info');
    } finally {
      setIsLoading(false);
    }
  };

  const triggerLiveOAuthConnect = () => {
    if (!shopDomainInput) {
      return showToast('Please enter your shopify domain name first.', 'error');
    }
    showToast('Redirecting to secure Shopify OAuth handshake...', 'info');
    window.location.href = `${BACKEND_URL}/shopify/auth?shop=${shopDomainInput}`;
  };

  const handleManualSync = () => {
    if (!connectedStore) return;
    showToast('Initiating visual background queue synchronization...', 'info');
    setShowSyncLogDrawer(true);
    
    triggerMockSync(async () => {
      await loadInventoryCatalog(connectedStore.id);
      showToast('Catalog workspace fully updated from Shopify!', 'success');
    });
  };

  const clearStoreSession = () => {
    localStorage.removeItem('connected_store');
    setConnectedStore(null);
    setProducts([]);
    showToast('Shopify token credentials decoupled successfully.', 'info');
  };

  const handleConfirmDecouple = () => {
    clearStoreSession();
    setIsDecoupleConfirmOpen(false);
  };

  const handleManualProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectedStore) return;
    if (!manualTitle.trim()) {
      showToast('Product title is required.', 'error');
      return;
    }

    setIsManualSubmitting(true);
    showToast('Creating product...', 'info');

    try {
      const imageList = manualImages
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);

      const response = await fetch(`${BACKEND_URL}/shopify/products/manual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: connectedStore.id,
          title: manualTitle.trim(),
          description: manualDescription.trim(),
          price: manualPrice,
          inventory_quantity: manualInventory,
          images: imageList
        })
      });

      const data = await response.json();
      if (data.success) {
        showToast('Manual product created successfully!', 'success');
        setIsManualModalOpen(false);
        setManualTitle('');
        setManualDescription('');
        setManualPrice('49.99');
        setManualInventory('50');
        setManualImages(
          'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=600&auto=format&fit=crop\nhttps://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop'
        );
        await loadInventoryCatalog(connectedStore.id);
      } else {
        showToast(data.error || 'Failed to create manual product.', 'error');
      }
    } catch (err) {
      console.error('Manual product submit failed:', err);
      // Local sandbox fallback
      const mockNewProduct: Product = {
        id: `mock-${Math.random().toString(36).substring(2, 9)}`,
        title: manualTitle.trim(),
        description: manualDescription.trim(),
        handle: manualTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        price: parseFloat(manualPrice) || 0,
        inventory_quantity: parseInt(manualInventory) || 0,
        status: 'active',
        product_url: 'https://sandbox.myshopify.com/products/' + manualTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        product_images: manualImages.split('\n').filter(u => u.trim()).map((u, i) => ({ id: `img-${i}`, image_url: u.trim() })),
        products_collections: [{ collections: { title: 'Manual Uploads' } }],
        variants: [
          { title: 'Default Option', price: manualPrice, sku: 'MAN-PROD-SKU', inventory_quantity: parseInt(manualInventory) || 0 }
        ]
      };
      const updatedProducts = [mockNewProduct, ...products];
      setProducts(updatedProducts);
      localStorage.setItem('sandbox_products', JSON.stringify(updatedProducts));
      showToast('Sandbox Local bypass: Mock manual product created.', 'success');
      setIsManualModalOpen(false);
    } finally {
      setIsManualSubmitting(false);
    }
  };

  const handleCSVImport = async (csvTextContent: string) => {
    if (!connectedStore) return;
    setIsCSVImporting(true);
    showToast('Ingesting Shopify CSV catalog...', 'info');

    try {
      const response = await fetch(`${BACKEND_URL}/shopify/products/import-csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: connectedStore.id,
          csvText: csvTextContent
        })
      });

      const data = await response.json();
      if (data.success) {
        showToast(data.message || 'CSV Ingestion completed successfully!', 'success');
        setIsImportCSVOpen(false);
        await loadInventoryCatalog(connectedStore.id);
      } else {
        showToast(data.error || 'Failed to import CSV.', 'error');
      }
    } catch (err) {
      console.error('CSV Import failed:', err);
      // Sandbox fallback parser
      try {
        const cleanContent = csvTextContent.replace(/^\ufeff/, '');
        const lines = cleanContent.split(/\r?\n/);
        if (lines.length < 2) throw new Error('Empty CSV file structure.');
        
        const parseCSVLine = (line: string): string[] => {
          const result: string[] = [];
          let current = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            const nextChar = line[i + 1];
            if (char === '"') {
              if (inQuotes && nextChar === '"') {
                current += '"';
                i++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if (char === ',' && !inQuotes) {
              result.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          result.push(current.trim());
          return result.map(val => {
            let cleaned = val.trim();
            if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
              cleaned = cleaned.slice(1, -1);
            }
            return cleaned.replace(/""/g, '"');
          });
        };

        const header = parseCSVLine(lines[0]);
        const cleanHeaderCell = (cell: string): string => {
          return cell.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        };
        const cleanHeaders = header.map(h => cleanHeaderCell(h));

        const colIndex = {
          handle: cleanHeaders.findIndex(h => h === 'handle'),
          title: cleanHeaders.findIndex(h => h === 'title'),
          price: cleanHeaders.findIndex(h => h === 'variantprice' || h === 'price'),
          imgSrc: cleanHeaders.findIndex(h => h === 'imagesrc' || h === 'image' || h === 'imagesource')
        };
        
        let parseCount = 0;
        const mockParsedList: Product[] = [];
        
        for (let i = 1; i < Math.min(lines.length, 10); i++) {
          if (!lines[i].trim()) continue;
          const cols = parseCSVLine(lines[i]);
          const title = cols[colIndex.title] || `CSV Imported Product ${i}`;
          const price = parseFloat(cols[colIndex.price]) || 45.00;
          const imgSrc = cols[colIndex.imgSrc] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=600&auto=format&fit=crop';
          const handle = cols[colIndex.handle] || `csv-imported-${i}`;
          
          mockParsedList.push({
            id: `mock-csv-${i}-${Math.random().toString(36).substring(2, 5)}`,
            title,
            description: 'Imported dynamically from Shopify product CSV spreadsheet.',
            handle,
            price,
            inventory_quantity: 80,
            status: 'active',
            product_url: 'https://sandbox.myshopify.com',
            product_images: [{ id: `img-c-${i}`, image_url: imgSrc }],
            products_collections: [{ collections: { title: 'CSV Imports' } }],
            variants: [{ title: 'Standard Variant', price: price.toString(), sku: 'CSV-SKU', inventory_quantity: 80 }]
          });
          parseCount++;
        }
        
        const updatedProducts = [...mockParsedList, ...products];
        setProducts(updatedProducts);
        localStorage.setItem('sandbox_products', JSON.stringify(updatedProducts));
        showToast(`Sandbox offline success! Loaded ${parseCount} mockup items.`, 'success');
        setIsImportCSVOpen(false);
      } catch (parseErr) {
        showToast('Sandbox offline fallback parser failed.', 'error');
      }
    } finally {
      setIsCSVImporting(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const text = event.target?.result as string;
          await handleCSVImport(text);
        };
        reader.readAsText(file);
      } else {
        showToast('Please upload a valid .csv file.', 'error');
      }
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const text = event.target?.result as string;
          await handleCSVImport(text);
        };
        reader.readAsText(file);
      } else {
        showToast('Please select a valid .csv file.', 'error');
      }
    }
  };

  const handleStageChange = (productId: string, newStage: MarketingStage) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, marketing_stage: newStage };
      }
      return p;
    }));
    showToast('Marketing stage updated successfully!', 'success');
  };

  const handleSort = (field: any) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Bulk Actions
  const handleBulkAction = (action: string) => {
    if (checkedIds.size === 0) return;
    const selectedList = products.filter(p => checkedIds.has(p.id));
    
    if (action === 'export') {
      const headers = 'Handle,Title,Price,Inventory Qty,Marketing Stage,AI Score\n';
      const rows = selectedList.map(p => 
        `"${p.handle}","${p.title}",${p.price},${p.inventory_quantity},"${p.marketing_stage || 'pending'}",${p.ai_insights?.marketing_score || 0}`
      ).join('\n');
      
      const blob = new Blob([headers + rows], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aura_bulk_export_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Exported CSV for ${checkedIds.size} selected items successfully!`, 'success');
    } else if (action === 'tags') {
      // Bulk add mock tags
      setProducts(prev => prev.map(p => {
        if (checkedIds.has(p.id)) {
          const originalTags = p.ai_insights?.tags || [];
          return {
            ...p,
            ai_insights: {
              ...p.ai_insights!,
              tags: Array.from(new Set([...originalTags, 'bulk-campaign-2026']))
            }
          };
        }
        return p;
      }));
      showToast(`Added tag "bulk-campaign-2026" to ${checkedIds.size} products!`, 'success');
    } else if (action === 'generate') {
      showToast(`Generating bulk AI social hooks & content for ${checkedIds.size} products...`, 'info');
      setTimeout(() => {
        showToast('Bulk AI copywriting generated! Check slide drawers for new hooks.', 'success');
      }, 1500);
    }
    clearChecked();
  };

  // Drag and reposition indicators helper
  const handleDragImageStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDropImage = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (isNaN(sourceIndex) || sourceIndex === targetIndex || !selectedProduct?.product_images) return;

    const reorderedImages = [...selectedProduct.product_images];
    const [movedImage] = reorderedImages.splice(sourceIndex, 1);
    reorderedImages.splice(targetIndex, 0, movedImage);

    // Update main products state
    setProducts(prev => prev.map(p => {
      if (p.id === selectedProduct.id) {
        return {
          ...p,
          product_images: reorderedImages
        };
      }
      return p;
    }));
    setActiveImageIndex(targetIndex);
    showToast('Media assets gallery order updated!', 'success');
  };

  return (
    <div className="flex flex-col gap-6 text-zinc-900 bg-white">
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* =========================================================================
          STATE A: NO CONNECTED STORE
          ========================================================================= */}
      {!connectedStore ? (
        <div className="max-w-md w-full mx-auto mt-12 px-4">
          <Card className="p-8 border-zinc-200 text-center shadow-xl flex flex-col gap-6 bg-white rounded-2xl">
            <div className="p-4 bg-zinc-50 border border-zinc-100 text-zinc-900 rounded-2xl w-16 h-16 flex items-center justify-center mx-auto shadow-sm">
              <ShoppingBag className="h-8 w-8 text-zinc-800" />
            </div>

            <div>
              <h3 className="font-extrabold text-xl text-zinc-900 tracking-tight">Sync Shopify Catalog</h3>
              <p className="text-xs text-zinc-500 mt-2 leading-relaxed max-w-xs mx-auto">
                Connect your store catalog securely to ingest products, prices, variants, and product images relationally.
              </p>
            </div>

            <div className="flex flex-col gap-4 text-left mt-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none">Shop Domain</label>
                <div className="relative w-full">
                  <input
                    type="text"
                    placeholder="my-lifestyle-brand"
                    value={shopDomainInput}
                    onChange={(e) => setShopDomainInput(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-4 pr-32 py-3 text-sm text-zinc-800 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/20 transition-all font-medium"
                  />
                  <span className="absolute right-4 top-3 text-xs text-zinc-400 font-semibold select-none">.myshopify.com</span>
                </div>
              </div>

              <Button onClick={triggerLiveOAuthConnect} loading={isLoading} className="w-full py-3.5 bg-zinc-950 text-white hover:bg-zinc-800 transition-colors shadow-sm">
                <span>Connect Store</span>
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>

              <div className="flex items-center my-1.5">
                <hr className="flex-grow border-zinc-100" />
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold px-3">Or</span>
                <hr className="flex-grow border-zinc-100" />
              </div>

              <Button onClick={connectSandboxStore} loading={isLoading} variant="secondary" className="w-full py-3.5 bg-zinc-50 border border-zinc-200 text-zinc-900 hover:bg-zinc-100 transition-colors shadow-sm">
                <Layers className="h-4.5 w-4.5 text-zinc-500 mr-2 shrink-0" />
                <span>1-Click Sandbox Environment</span>
              </Button>
            </div>

          </Card>
        </div>
      ) : (
        /* =========================================================================
            STATE B: CONNECTED WORKSPACE CATALOG
            ========================================================================= */
        <div className="flex flex-col gap-6 animate-fade-in-up">
          
          {/* Connection Status Bar & Admin Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-50 border border-zinc-200 text-zinc-800 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="h-5 w-5 text-zinc-800" />
              </div>
              <div className="overflow-hidden">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest leading-none">Catalog Workspace</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">Live Syncing</span>
                </div>
                <h1 className="text-lg font-bold text-zinc-900 truncate mt-1">{connectedStore.store_name || 'Lifestyle Store'}</h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button 
                onClick={() => setIsManualModalOpen(true)} 
                variant="secondary"
                size="sm" 
                className="bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-50 hover:border-zinc-300 py-2 shadow-sm font-semibold rounded-lg text-xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5 text-zinc-500 shrink-0" />
                <span>Add Product</span>
              </Button>
              <Button 
                onClick={() => setIsImportCSVOpen(true)} 
                variant="secondary"
                size="sm" 
                className="bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-50 hover:border-zinc-300 py-2 shadow-sm font-semibold rounded-lg text-xs"
              >
                <Upload className="h-3.5 w-3.5 mr-1.5 text-zinc-500 shrink-0" />
                <span>Import CSV</span>
              </Button>
              <Button 
                onClick={handleManualSync} 
                loading={isSyncing} 
                size="sm" 
                className="bg-zinc-950 text-white hover:bg-zinc-850 py-2 shadow-sm font-semibold rounded-lg text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Shopify Sync</span>
              </Button>
              <button 
                onClick={() => setIsDecoupleConfirmOpen(true)}
                className="px-3 py-2 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300 rounded-lg text-xs font-semibold tracking-wide transition-colors shadow-sm"
              >
                Disconnect
              </button>
            </div>
          </div>

          {/* =========================================================================
              REAL-TIME SYNC LOGS & DASHBOARD (ACTIVITY STREAM)
              ========================================================================= */}
          {showSyncLogDrawer && (
            <Card className="border border-zinc-200 shadow-sm overflow-hidden p-0 animate-fade-in-up bg-zinc-50">
              <div className="px-5 py-4 border-b border-zinc-200 bg-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-indigo-600 animate-ping" />
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950">Shopify Real-Time Synchronization Pipeline</h3>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-widest mt-0.5 font-bold">Background Sync Engine Active</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {isSyncing && (
                    <span className="text-xs text-zinc-500 font-medium">
                      Syncing catalog ({syncMetrics.current}/{syncMetrics.total} completed)
                    </span>
                  )}
                  <button 
                    onClick={() => setShowSyncLogDrawer(false)}
                    className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Progress Slider Bar */}
              <div className="w-full bg-zinc-150 h-1.5 overflow-hidden">
                <div 
                  className="bg-zinc-900 h-full transition-all duration-300 ease-out rounded-r-full"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>

              <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-zinc-200">
                {/* Stats panel */}
                <div className="w-full lg:w-1/3 p-5 flex flex-col gap-4 bg-white">
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Active Store Credentials</h4>
                    <p className="text-sm font-semibold text-zinc-950 mt-1">{connectedStore.shopify_domain}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-zinc-100 p-3.5 rounded-xl bg-zinc-50">
                      <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Synced Products</p>
                      <p className="text-xl font-black text-zinc-950 mt-1">{syncMetrics.completed}</p>
                    </div>
                    <div className="border border-zinc-100 p-3.5 rounded-xl bg-zinc-50">
                      <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Failures/Skips</p>
                      <p className="text-xl font-black text-zinc-950 mt-1">{syncMetrics.failed}</p>
                    </div>
                  </div>

                  <div className="border-t border-zinc-100 pt-4 mt-auto">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 font-medium">Automatic Check Schedule</span>
                      <span className="font-semibold text-zinc-950 bg-zinc-100 px-2 py-0.5 rounded-md">Every 6 Hours</span>
                    </div>
                  </div>
                </div>

                {/* Log list terminal */}
                <div className="w-full lg:w-2/3 p-5 bg-zinc-950 font-mono text-zinc-300 text-[11px] h-48 overflow-y-auto flex flex-col-reverse gap-2">
                  {syncLogs.length === 0 ? (
                    <p className="text-zinc-500 italic">Logs pipeline awaiting active ingestion session...</p>
                  ) : (
                    syncLogs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-3 border-b border-zinc-900 pb-1.5 leading-relaxed">
                        <span className="text-zinc-500 shrink-0">{log.timestamp}</span>
                        <span className={`uppercase font-bold shrink-0 text-[9px] px-1 py-0.2 rounded-sm ${
                          log.level === 'success' ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-900' :
                          log.level === 'warn' ? 'bg-amber-950/80 text-amber-400 border border-amber-900' :
                          log.level === 'error' ? 'bg-red-950/80 text-red-400 border border-red-900' :
                          'bg-zinc-800 text-zinc-300'
                        }`}>{log.level}</span>
                        <span className="text-zinc-150">{log.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* =========================================================================
              SEARCH & DETAILED FILTERS COMPONENT DOCK
              ========================================================================= */}
          <Card className="p-4 border-zinc-200 shadow-sm flex flex-col gap-4 bg-white rounded-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              {/* Left side: Integrated search and view toggler */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:max-w-2xl">
                
                {/* Search query box */}
                <div className="flex items-center gap-2.5 bg-zinc-50 rounded-lg px-3.5 py-2 border border-zinc-200 flex-1">
                  <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search product handle, title, or collection..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none outline-none text-xs text-zinc-800 w-full focus:ring-0 placeholder-zinc-400 font-medium"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="text-zinc-400 hover:text-zinc-600">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* View togglers */}
                <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-lg p-0.5 shrink-0 self-start sm:self-auto">
                  <button
                    onClick={() => startTransition(() => setView('grid'))}
                    aria-label="Grid View"
                    className={`p-1.5 rounded-md transition-all ${view === 'grid' ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-950'}`}
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => startTransition(() => setView('table'))}
                    aria-label="Table View"
                    className={`p-1.5 rounded-md transition-all ${view === 'table' ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-950'}`}
                  >
                    <Table className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => startTransition(() => setView('list'))}
                    aria-label="List View"
                    className={`p-1.5 rounded-md transition-all ${view === 'list' ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-950'}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => startTransition(() => setView('kanban'))}
                    aria-label="Kanban View"
                    className={`p-1.5 rounded-md transition-all ${view === 'kanban' ? 'bg-white text-zinc-950 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-950'}`}
                  >
                    <Columns className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Right side: quick stage or reset tag */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                <button
                  onClick={resetFilters}
                  className="px-3 py-1.5 border border-dashed border-zinc-250 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>

            </div>

            {/* Expanded Advanced Filters Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 border-t border-zinc-150 pt-3">
              {/* Collection selector */}
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Collection</span>
                <select
                  value={selectedCollection}
                  onChange={(e) => setSelectedCollection(e.target.value)}
                  className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 outline-none focus:border-zinc-400 transition-colors"
                >
                  <option value="all">All Collections</option>
                  {collectionsList.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {/* Marketing stage */}
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Marketing Stage</span>
                <select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value as any)}
                  className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 outline-none focus:border-zinc-400 transition-colors"
                >
                  <option value="all">All Stages</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending Content</option>
                  <option value="ready">Ready for Campaign</option>
                  <option value="viral">Viral Active</option>
                </select>
              </div>

              {/* Price range */}
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Price Range</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 text-xs text-zinc-700 placeholder-zinc-400 focus:outline-none focus:border-zinc-400"
                  />
                  <span className="text-zinc-400 text-xs">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 text-xs text-zinc-700 placeholder-zinc-400 focus:outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              {/* AI tag pill list */}
              <div className="flex flex-col gap-1 text-left">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">AI Target Tags</span>
                <div className="flex flex-wrap gap-1 max-h-12 overflow-y-auto border border-zinc-150 p-1 rounded-lg bg-zinc-50">
                  {tagsList.length === 0 ? (
                    <span className="text-[10px] text-zinc-400 italic px-1">No custom tag fields</span>
                  ) : (
                    tagsList.map(tag => {
                      const isSel = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => {
                            if (isSel) {
                              setSelectedTags(prev => prev.filter(t => t !== tag));
                            } else {
                              setSelectedTags(prev => [...prev, tag]);
                            }
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-semibold transition-all ${
                            isSel 
                              ? 'bg-zinc-900 text-white' 
                              : 'bg-zinc-200/60 text-zinc-600 hover:bg-zinc-300'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* =========================================================================
              ACTIVE DATABASE VISUALIZATION VIEWPORT
              ========================================================================= */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(s => (
                <Card key={s} className="border-zinc-200 flex flex-col gap-4 min-h-[300px] bg-white">
                  <Skeleton className="h-44 w-full rounded-t-xl" />
                  <Skeleton className="h-6 w-3/4 mx-5" />
                  <Skeleton className="h-4 w-1/2 mx-5" />
                  <Skeleton className="h-10 w-full mt-auto rounded-b-xl" />
                </Card>
              ))}
            </div>
          ) : processedProducts.length === 0 ? (
            <Card className="p-16 text-center border-zinc-200 bg-white shadow-sm rounded-2xl flex flex-col items-center">
              <ShoppingBag className="h-12 w-12 text-zinc-300 mb-4" />
              <h3 className="text-base font-bold text-zinc-950 mb-1">No sync matches</h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto">No inventory items correspond to active filters. Adjust your search parameters or reset selectors.</p>
              <button 
                onClick={resetFilters} 
                className="mt-4 px-4 py-2 border border-zinc-200 rounded-lg text-xs font-bold text-zinc-800 hover:bg-zinc-50"
              >
                Reset Selectors
              </button>
            </Card>
          ) : (
            <div className="relative">
              
              {/* =========================================================================
                  1. GRID VIEW LAYOUT
                  ========================================================================= */}
              {view === 'grid' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {processedProducts.map(p => {
                    const mainImgSrc = p.product_images && p.product_images.length > 0
                      ? p.product_images[0].image_url
                      : 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop';
                    
                    const isChecked = checkedIds.has(p.id);

                    return (
                      <Card 
                        key={p.id} 
                        className={`border overflow-hidden p-0 flex flex-col group relative transition-all duration-300 bg-white rounded-xl ${
                          isChecked 
                            ? 'border-zinc-900 ring-1 ring-zinc-900 shadow-md' 
                            : 'border-zinc-200 hover:border-zinc-450 hover:shadow-lg shadow-sm'
                        }`}
                      >
                        {/* Checkbox Trigger Top-Left */}
                        <div className="absolute top-3 left-3 z-10">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCheck(p.id)}
                            className="h-4.5 w-4.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer shadow-sm bg-white"
                          />
                        </div>

                        {/* Image banner */}
                        <div className="relative h-48 w-full overflow-hidden bg-zinc-50 border-b border-zinc-150">
                          <img 
                            src={mainImgSrc} 
                            alt={p.title} 
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out" 
                          />
                          
                          {/* AI trending score indicator badge */}
                          {p.ai_insights && (
                            <span className="absolute bottom-3 left-3 px-2 py-0.5 text-[9px] font-bold tracking-wider bg-white/90 backdrop-blur-md border border-zinc-200 text-zinc-800 rounded-full flex items-center gap-1 shadow-sm">
                              <TrendingUp className="h-2.5 w-2.5 text-zinc-900" />
                              <span>{p.ai_insights.marketing_score}% Trending</span>
                            </span>
                          )}

                          <span className="absolute top-3 right-3 px-2 py-0.5 text-[9px] font-extrabold tracking-wider bg-zinc-950 text-white rounded-full uppercase leading-none shadow-sm">
                            {p.status}
                          </span>
                        </div>

                        {/* Metadata fields */}
                        <div className="p-5 flex flex-col flex-1 gap-2.5 text-left">
                          <div className="flex flex-wrap gap-1">
                            {p.products_collections?.[0]?.collections?.title && (
                              <span className="text-[8px] font-bold text-zinc-450 uppercase tracking-widest bg-zinc-100 px-1.5 py-0.5 rounded">
                                {p.products_collections[0].collections.title}
                              </span>
                            )}
                            {p.marketing_stage && (
                              <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border ${
                                p.marketing_stage === 'viral' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                p.marketing_stage === 'ready' ? 'bg-zinc-100 text-zinc-800 border-zinc-300' :
                                p.marketing_stage === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                'bg-red-50 text-red-800 border-red-200'
                              }`}>
                                {p.marketing_stage === 'viral' ? 'Viral' :
                                 p.marketing_stage === 'ready' ? 'Campaign Ready' :
                                 p.marketing_stage === 'pending' ? 'Pending Copy' : 'Inactive'}
                              </span>
                            )}
                          </div>

                          <h3 className="font-extrabold text-sm text-zinc-900 line-clamp-1 group-hover:text-zinc-650 transition-colors">
                            {p.title}
                          </h3>
                          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>

                          <div className="flex items-center justify-between border-t border-zinc-100 pt-3 mt-auto">
                            <div>
                              <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest leading-none">Catalog Price</p>
                              <p className="font-black text-zinc-900 text-sm mt-1">${p.price}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest leading-none">Stock Levels</p>
                              <p className="text-[11px] text-zinc-600 font-bold mt-1">{p.inventory_quantity || 0} in stock</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 mt-2.5">
                            <Button
                              onClick={() => {
                                setDrawerProductId(p.id);
                                setActiveImageIndex(0);
                              }}
                              variant="secondary"
                              size="sm"
                              className="flex-1 border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100 text-xs font-bold py-2 rounded-lg transition-all"
                            >
                              <span>Workspace Studio</span>
                            </Button>
                            <Link href={`/dashboard/ai-video?productId=${p.id}`}>
                              <Button
                                size="sm"
                                className="bg-zinc-950 text-white hover:bg-zinc-850 text-xs font-bold py-2 px-3.5 rounded-lg transition-all flex items-center justify-center gap-1 shadow-sm shrink-0"
                                title="Create UGC Video Ad"
                              >
                                <Video className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          </div>
                        </div>

                      </Card>
                    );
                  })}
                </div>
              )}

              {/* =========================================================================
                  2. ADVANCED TABLE VIEW LAYOUT
                  ========================================================================= */}
              {view === 'table' && (
                <div className="overflow-x-auto border border-zinc-200 rounded-xl shadow-sm bg-white">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-zinc-50 border-b border-zinc-200 sticky top-0 z-10 text-zinc-600 uppercase tracking-wider text-[9px] font-bold">
                      <tr>
                        <th className="p-4 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={checkedIds.size === processedProducts.length}
                            onChange={toggleAllChecked}
                            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer shadow-sm"
                          />
                        </th>
                        <th className="p-4 cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => handleSort('title')}>
                          <div className="flex items-center gap-1">
                            <span>Product Details</span>
                            <ArrowUpDown className="h-3 w-3 text-zinc-400" />
                          </div>
                        </th>
                        <th className="p-4 cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => handleSort('price')}>
                          <div className="flex items-center gap-1">
                            <span>Price</span>
                            <ArrowUpDown className="h-3 w-3 text-zinc-400" />
                          </div>
                        </th>
                        <th className="p-4 cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => handleSort('inventory_quantity')}>
                          <div className="flex items-center gap-1">
                            <span>Stock Levels</span>
                            <ArrowUpDown className="h-3 w-3 text-zinc-400" />
                          </div>
                        </th>
                        <th className="p-4 cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => handleSort('collection')}>
                          <div className="flex items-center gap-1">
                            <span>Collection</span>
                            <ArrowUpDown className="h-3 w-3 text-zinc-400" />
                          </div>
                        </th>
                        <th className="p-4 cursor-pointer hover:bg-zinc-100 transition-colors" onClick={() => handleSort('marketing_stage')}>
                          <div className="flex items-center gap-1">
                            <span>Marketing Stage</span>
                            <ArrowUpDown className="h-3 w-3 text-zinc-400" />
                          </div>
                        </th>
                        <th className="p-4">AI Score</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-150">
                      {processedProducts.map(p => {
                        const isChecked = checkedIds.has(p.id);
                        const mainImgSrc = p.product_images && p.product_images.length > 0
                          ? p.product_images[0].image_url
                          : 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop';
                        
                        return (
                          <tr 
                            key={p.id} 
                            className={`hover:bg-zinc-50 transition-colors ${
                              isChecked ? 'bg-zinc-50/70' : ''
                            }`}
                          >
                            <td className="p-4 text-center">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleCheck(p.id)}
                                className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer"
                              />
                            </td>
                            <td className="p-4 font-medium text-zinc-900">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded bg-zinc-50 overflow-hidden shrink-0 border border-zinc-200">
                                  <img src={mainImgSrc} alt="" className="h-full w-full object-cover" />
                                </div>
                                <div className="max-w-[240px] truncate">
                                  <p className="font-extrabold text-sm text-zinc-900 truncate">{p.title}</p>
                                  <p className="text-[10px] text-zinc-400 font-mono mt-0.5 truncate">{p.handle}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 font-extrabold text-zinc-950">${p.price}</td>
                            <td className="p-4">
                              <span className={`font-semibold ${p.inventory_quantity <= 15 ? 'text-amber-600 font-bold' : 'text-zinc-650'}`}>
                                {p.inventory_quantity || 0} items
                              </span>
                            </td>
                            <td className="p-4">
                              {p.products_collections?.[0]?.collections?.title ? (
                                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide bg-zinc-100 px-2 py-0.5 rounded">
                                  {p.products_collections[0].collections.title}
                                </span>
                              ) : (
                                <span className="text-zinc-400 italic">None</span>
                              )}
                            </td>
                            <td className="p-4">
                              {p.marketing_stage && (
                                <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                                  p.marketing_stage === 'viral' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                  p.marketing_stage === 'ready' ? 'bg-zinc-100 text-zinc-800 border-zinc-300' :
                                  p.marketing_stage === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                  'bg-red-50 text-red-800 border-red-200'
                                }`}>
                                  {p.marketing_stage === 'viral' ? 'Viral Active' :
                                   p.marketing_stage === 'ready' ? 'Ready' :
                                   p.marketing_stage === 'pending' ? 'Pending' : 'Inactive'}
                                </span>
                              )}
                            </td>
                            <td className="p-4 font-bold">
                              {p.ai_insights ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="h-2 w-2 rounded-full bg-zinc-900" />
                                  <span className="font-bold">{p.ai_insights.marketing_score}%</span>
                                </div>
                              ) : (
                                <span className="text-zinc-400 italic">N/A</span>
                              )}
                            </td>
                            <td className="p-4 text-right flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  setDrawerProductId(p.id);
                                  setActiveImageIndex(0);
                                }}
                                className="px-2.5 py-1.5 border border-zinc-200 rounded-lg text-[10px] uppercase font-bold text-zinc-800 hover:bg-zinc-100 transition-colors"
                              >
                                Manage
                              </button>
                              <Link href={`/dashboard/ai-video?productId=${p.id}`}>
                                <button
                                  className="px-2.5 py-1.5 bg-zinc-950 text-white rounded-lg text-[10px] uppercase font-bold hover:bg-zinc-850 transition-colors flex items-center gap-1.5 shadow-sm"
                                  title="Create UGC Video Ad"
                                >
                                  <Video className="h-3 w-3" />
                                  <span>Ad Video</span>
                                </button>
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* =========================================================================
                  3. COMPACT LIST VIEW LAYOUT
                  ========================================================================= */}
              {view === 'list' && (
                <div className="flex flex-col border border-zinc-200 rounded-xl overflow-hidden shadow-sm divide-y divide-zinc-150 bg-white">
                  {processedProducts.map(p => {
                    const isChecked = checkedIds.has(p.id);
                    const mainImgSrc = p.product_images && p.product_images.length > 0
                      ? p.product_images[0].image_url
                      : 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop';
                    
                    return (
                      <div 
                        key={p.id} 
                        className={`flex items-center justify-between p-3 text-xs hover:bg-zinc-50 transition-colors ${
                          isChecked ? 'bg-zinc-50/70' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3.5 flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCheck(p.id)}
                            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 cursor-pointer shadow-sm"
                          />
                          <div className="h-8 w-8 rounded overflow-hidden bg-zinc-50 shrink-0 border border-zinc-250">
                            <img src={mainImgSrc} alt="" className="h-full w-full object-cover" />
                          </div>
                          
                          <div className="truncate flex-1">
                            <h4 className="font-extrabold text-sm text-zinc-950 truncate leading-snug">{p.title}</h4>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                              {p.products_collections?.[0]?.collections?.title && (
                                <span className="text-zinc-500 font-semibold">{p.products_collections[0].collections.title}</span>
                              )}
                              {p.products_collections?.[0]?.collections?.title && <span className="text-zinc-300">•</span>}
                              <span className="font-mono text-zinc-400">{p.handle}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right columns */}
                        <div className="flex items-center gap-6 shrink-0 ml-4">
                          <div className="text-left w-20">
                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block leading-none">Price</span>
                            <span className="font-black text-zinc-950 mt-0.5 block">${p.price}</span>
                          </div>

                          <div className="text-left w-20">
                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block leading-none">Stock</span>
                            <span className="font-semibold text-zinc-650 mt-0.5 block">{p.inventory_quantity || 0} in stock</span>
                          </div>

                          <div className="w-24">
                            {p.marketing_stage && (
                              <span className={`inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border text-center w-full ${
                                p.marketing_stage === 'viral' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                p.marketing_stage === 'ready' ? 'bg-zinc-100 text-zinc-800 border-zinc-300' :
                                p.marketing_stage === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                'bg-red-50 text-red-800 border-red-200'
                              }`}>
                                {p.marketing_stage === 'viral' ? 'Viral Active' :
                                 p.marketing_stage === 'ready' ? 'Campaign Ready' :
                                 p.marketing_stage === 'pending' ? 'Pending Copy' : 'Inactive'}
                              </span>
                            )}
                          </div>

                          <Link href={`/dashboard/ai-video?productId=${p.id}`}>
                            <button
                              className="p-1.5 text-white bg-zinc-950 hover:bg-zinc-850 rounded-lg border border-zinc-950 shadow-sm"
                              title="Create UGC Video Ad"
                            >
                              <Video className="h-4 w-4" />
                            </button>
                          </Link>
                          <button
                            onClick={() => {
                              setDrawerProductId(p.id);
                              setActiveImageIndex(0);
                            }}
                            className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* =========================================================================
                  4. KANBAN BOARD VIEW LAYOUT
                  ========================================================================= */}
              {view === 'kanban' && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start select-none">
                  {/* Stages lanes */}
                  {(['inactive', 'pending', 'ready', 'viral'] as MarketingStage[]).map(stage => {
                    const laneProducts = processedProducts.filter(p => p.marketing_stage === stage);
                    const stageLabel = 
                      stage === 'inactive' ? 'Inactive' :
                      stage === 'pending' ? 'Pending Copy' :
                      stage === 'ready' ? 'Campaign Ready' : 'Viral Active';
                    
                    const laneHeaderStyles = 
                      stage === 'viral' ? 'text-emerald-800 border-emerald-200 bg-emerald-50/50' :
                      stage === 'ready' ? 'text-zinc-800 border-zinc-300 bg-zinc-50' :
                      stage === 'pending' ? 'text-amber-800 border-amber-200 bg-amber-50/40' :
                      'text-red-800 border-red-200 bg-red-50/30';

                    return (
                      <div key={stage} className="flex flex-col gap-3.5 bg-zinc-50/70 border border-zinc-200/80 rounded-xl p-3.5 min-h-[500px]">
                        
                        {/* Lane Header */}
                        <div className={`px-3 py-2 border rounded-lg flex justify-between items-center shadow-sm ${laneHeaderStyles}`}>
                          <span className="font-extrabold tracking-tight text-xs uppercase">{stageLabel}</span>
                          <span className="text-[10px] font-black bg-white/80 border border-inherit px-2 py-0.5 rounded-full shadow-sm">{laneProducts.length}</span>
                        </div>

                        {/* Lane Cards Container */}
                        <div className="flex flex-col gap-3 overflow-y-auto max-h-[600px] pr-0.5">
                          {laneProducts.length === 0 ? (
                            <div className="border border-dashed border-zinc-200 py-10 rounded-lg text-center text-[10px] text-zinc-400 font-medium">
                              Empty Stage
                            </div>
                          ) : (
                            laneProducts.map(p => {
                              const mainImgSrc = p.product_images && p.product_images.length > 0
                                ? p.product_images[0].image_url
                                : 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop';
                              
                              return (
                                <Card 
                                  key={p.id} 
                                  className="p-3 border border-zinc-200 hover:border-zinc-400 bg-white shadow-sm flex flex-col gap-2.5 text-left group transition-all"
                                >
                                  {/* Thumbnail + Title */}
                                  <div 
                                    onClick={() => {
                                      setDrawerProductId(p.id);
                                      setActiveImageIndex(0);
                                    }}
                                    className="flex items-start gap-2.5 cursor-pointer hover:opacity-85 transition-opacity"
                                  >
                                    <div className="h-12 w-12 rounded bg-zinc-50 border border-zinc-150 overflow-hidden shrink-0">
                                      <img src={mainImgSrc} alt="" className="h-full w-full object-cover" />
                                    </div>
                                    <div className="overflow-hidden flex-1">
                                      <h4 className="font-black text-xs text-zinc-950 truncate group-hover:text-zinc-650 transition-colors leading-tight">
                                        {p.title}
                                      </h4>
                                      <p className="text-[10px] text-zinc-400 truncate mt-0.5 font-mono">{p.handle}</p>
                                    </div>
                                  </div>

                                  <div className="flex justify-between items-center text-[10px] text-zinc-500 border-t border-zinc-100 pt-2">
                                    <span className="font-bold text-zinc-950">${p.price}</span>
                                    <span>{p.inventory_quantity || 0} in stock</span>
                                  </div>

                                  {/* Action stages move dropdown */}
                                  <div className="grid grid-cols-2 gap-1.5 border-t border-zinc-100 pt-2.5">
                                    <select
                                      value={stage}
                                      onChange={(e) => handleStageChange(p.id, e.target.value as MarketingStage)}
                                      className="bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-md px-1.5 py-1 text-[9px] font-bold text-zinc-650 outline-none w-full cursor-pointer"
                                    >
                                      <option value="inactive">Inactive</option>
                                      <option value="pending">Pending</option>
                                      <option value="ready">Ready</option>
                                      <option value="viral">Viral</option>
                                    </select>
                                    <Link href={`/dashboard/ai-video?productId=${p.id}`} className="w-full">
                                      <button
                                        className="bg-zinc-950 hover:bg-zinc-850 text-white rounded-md text-[9px] font-bold py-1 text-center w-full uppercase flex items-center justify-center gap-1 shadow-sm"
                                      >
                                        <Video className="h-3 w-3" />
                                        <span>Video</span>
                                      </button>
                                    </Link>
                                  </div>

                                </Card>
                              );
                            })
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

        </div>
      )}

      {/* =========================================================================
          FLOATING BULK ACTIONS COMMAND BAR
          ========================================================================= */}
      {checkedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-slide-in-bottom">
          <div className="backdrop-blur-md bg-zinc-950/95 text-white rounded-full px-6 py-3 border border-zinc-800 shadow-2xl flex items-center gap-4.5">
            <span className="text-xs font-extrabold tracking-wide">
              {checkedIds.size} items selected
            </span>
            <div className="h-4 w-px bg-zinc-850" />
            
             {checkedIds.size === 1 ? (
              <Link 
                href={`/dashboard/ai-video?productId=${Array.from(checkedIds)[0]}`}
                className="text-xs font-semibold hover:text-indigo-400 transition-colors flex items-center gap-1.5 py-1"
              >
                <Video className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                <span>Create UGC Ad</span>
              </Link>
            ) : (
              <button 
                onClick={() => handleBulkAction('generate')}
                className="text-xs font-semibold hover:text-indigo-400 transition-colors flex items-center gap-1.5 py-1"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                <span className="hidden sm:inline">Bulk AI Hooks</span>
              </button>
            )}

            <button 
              onClick={() => handleBulkAction('tags')}
              className="text-xs font-semibold hover:text-zinc-200 transition-colors flex items-center gap-1.5 py-1"
            >
              <TagIcon className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Bulk Tag</span>
            </button>

            <button 
              onClick={() => handleBulkAction('export')}
              className="text-xs font-semibold hover:text-zinc-200 transition-colors flex items-center gap-1.5 py-1"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-zinc-400" />
              <span>Export CSV</span>
            </button>

            <div className="h-4 w-px bg-zinc-850" />
            <button 
              onClick={clearChecked}
              className="p-1 hover:bg-zinc-850 rounded-full text-zinc-400 hover:text-white transition-all"
              aria-label="Clear selection"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          NOTION-STYLE SLIDE-OUT SIDE PANEL DRAWER
          ========================================================================= */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop glass */}
          <div 
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs animate-fade-in"
            onClick={() => setDrawerProductId(null)}
          />

          {/* Right drawer body panel */}
          <div className="relative w-full max-w-2xl bg-white border-l border-zinc-200 h-full flex flex-col shadow-2xl z-10 animate-slide-in-right overflow-hidden">
            
            {/* Header info */}
            <div className="px-6 py-4.5 border-b border-zinc-200 flex justify-between items-center bg-zinc-50 shrink-0">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-zinc-900 text-white text-[9px] font-bold uppercase tracking-widest">
                  Notion Studio
                </span>
                <span className="text-zinc-300">/</span>
                <span className="text-xs font-bold text-zinc-500 font-mono max-w-[150px] truncate">
                  {selectedProduct.handle}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link href={`/dashboard/ai-video?productId=${selectedProduct.id}`}>
                  <Button size="sm" className="text-[10px] h-7.5 px-3.5 font-bold flex items-center gap-1.5 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 transition-all">
                    <Video className="h-3.5 w-3.5" />
                    <span>Create UGC Ad</span>
                  </Button>
                </Link>
                <button
                  onClick={() => setDrawerProductId(null)}
                  className="p-1.5 hover:bg-zinc-200 rounded-lg text-zinc-400 hover:text-zinc-800 transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable body content split */}
            <div className="flex-1 overflow-y-auto flex flex-col divide-y divide-zinc-200">
              
              {/* Part 1: Interactive Media Positioning & Basic info */}
              <div className="p-6 flex flex-col md:flex-row gap-6">
                
                {/* Visual image manager (Drag gallery mockups) */}
                <div className="w-full md:w-1/2 flex flex-col gap-3">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block text-left">
                    Media Gallery (Drag order to sort)
                  </span>
                  
                  <div className="h-56 w-full rounded-xl overflow-hidden bg-zinc-50 border border-zinc-200 relative group shadow-sm">
                    <img
                      src={selectedProduct.product_images && selectedProduct.product_images.length > 0
                        ? selectedProduct.product_images[activeImageIndex]?.image_url
                        : 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop'
                      }
                      className="w-full h-full object-cover"
                      alt="active preview item"
                    />
                    <span className="absolute bottom-2.5 right-2.5 text-[9px] font-bold px-2 py-0.5 rounded bg-zinc-950/80 backdrop-blur-md text-white border border-zinc-800">
                      Primary Aspect
                    </span>
                  </div>

                  {/* Drag-position interactive thumbnails */}
                  {selectedProduct.product_images && selectedProduct.product_images.length > 0 && (
                    <div className="flex flex-wrap gap-2 w-full pt-1.5">
                      {selectedProduct.product_images.map((img, idx) => (
                        <div
                          key={img.id}
                          draggable
                          onDragStart={(e) => handleDragImageStart(e, idx)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleDropImage(e, idx)}
                          onClick={() => setActiveImageIndex(idx)}
                          className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 cursor-grab active:cursor-grabbing transition-all select-none relative ${
                            activeImageIndex === idx ? 'border-zinc-950 shadow-md scale-98' : 'border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <img src={img.image_url} className="w-full h-full object-cover pointer-events-none" alt="" />
                          <span className="absolute top-0.5 left-0.5 bg-black/60 text-white text-[8px] px-1 rounded-sm">
                            {idx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <span className="text-[9px] text-zinc-400 italic text-left block leading-normal">
                    Tip: Drag and drop thumbnail items on top of each other to dynamically reorder their positions.
                  </span>
                </div>

                {/* Main Data inputs fields */}
                <div className="w-full md:w-1/2 flex flex-col gap-4 text-left">
                  <div>
                    <h3 className="font-extrabold text-lg text-zinc-900 leading-snug">{selectedProduct.title}</h3>
                    <p className="font-black text-indigo-600 text-base mt-1">${selectedProduct.price}</p>
                  </div>

                  <hr className="border-zinc-150" />

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Description</span>
                    <p className="text-xs text-zinc-650 leading-relaxed max-h-32 overflow-y-auto bg-zinc-50 border border-zinc-200 rounded-lg p-3">
                      {selectedProduct.description || 'No description synchronized for this item.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">Collection</span>
                      <span className="inline-block text-xs font-semibold text-zinc-700 bg-zinc-100 border border-zinc-200/50 px-2 py-0.5 rounded mt-1">
                        {selectedProduct.products_collections?.[0]?.collections?.title || 'None'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">Status</span>
                      <span className="inline-block text-xs font-semibold text-zinc-700 bg-zinc-100 border border-zinc-200/50 px-2 py-0.5 rounded mt-1 uppercase">
                        {selectedProduct.status}
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Part 2: Premium AI Marketing Cockpit & SEO Metrics */}
              <div className="p-6 text-left flex flex-col gap-5 bg-zinc-50">
                
                <div className="flex items-center gap-2 border-b border-zinc-200 pb-2">
                  <Sparkles className="h-4.5 w-4.5 text-zinc-900" />
                  <h4 className="text-xs font-bold text-zinc-950 uppercase tracking-wider">AI Marketing Studio Cockpit</h4>
                </div>

                {selectedProduct.ai_insights && (
                  <div className="flex flex-col gap-4">
                    {/* Scores and match channels row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* AI trending circular indicator */}
                      <div className="border border-zinc-200 bg-white rounded-xl p-4 flex items-center gap-4 shadow-sm">
                        <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
                          {/* Circle progress overlay */}
                          <svg className="absolute transform -rotate-90 w-full h-full">
                            <circle cx="28" cy="28" r="24" stroke="#F4F4F5" strokeWidth="4.5" fill="transparent" />
                            <circle cx="28" cy="28" r="24" stroke="#18181B" strokeWidth="4.5" fill="transparent" 
                                    strokeDasharray={`${2 * Math.PI * 24}`}
                                    strokeDashoffset={`${2 * Math.PI * 24 * (1 - selectedProduct.ai_insights.marketing_score / 100)}`} />
                          </svg>
                          <span className="font-extrabold text-sm text-zinc-950">{selectedProduct.ai_insights.marketing_score}%</span>
                        </div>
                        
                        <div>
                          <p className="text-[9px] font-bold text-zinc-450 uppercase tracking-widest leading-none">AI Market Score</p>
                          <p className="text-xs font-black text-zinc-950 mt-1">{selectedProduct.ai_insights.trending_label}</p>
                        </div>
                      </div>

                      {/* Recommended channels match strength */}
                      <div className="border border-zinc-200 bg-white rounded-xl p-4 flex flex-col gap-2 shadow-sm">
                        <span className="text-[9px] font-bold text-zinc-450 uppercase tracking-widest">Recommended Channels</span>
                        <div className="flex gap-1.5 mt-0.5">
                          {selectedProduct.ai_insights.suggested_channels.map(ch => (
                            <span key={ch} className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-900 text-white">
                              {ch}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Copy-paste hooks streams */}
                    <div className="flex flex-col gap-2 bg-white border border-zinc-200 p-4 rounded-xl shadow-sm">
                      <span className="text-[9px] font-bold text-zinc-450 uppercase tracking-widest block">AI Copywriting Hooks</span>
                      <div className="flex flex-col gap-2 mt-1.5">
                        {selectedProduct.ai_insights.hooks.map((hook, idx) => (
                          <div key={idx} className="bg-zinc-50 border border-zinc-150 p-2.5 rounded-lg text-xs flex justify-between gap-3 items-center group">
                            <span className="text-zinc-650 leading-relaxed font-medium">{hook}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(hook);
                                showToast('Hook copied to clipboard!', 'success');
                              }}
                              className="p-1 hover:bg-zinc-200 rounded text-zinc-400 hover:text-zinc-800 transition-all opacity-80 group-hover:opacity-100 shrink-0"
                              title="Copy to clipboard"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI trending keywords */}
                    <div className="flex flex-col gap-1 text-left bg-white border border-zinc-200 p-4 rounded-xl shadow-sm">
                      <span className="text-[9px] font-bold text-zinc-450 uppercase tracking-widest block">AI Recommended Tags</span>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {selectedProduct.ai_insights.tags.map(t => (
                          <span key={t} className="px-2 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-700 rounded text-[10px] font-bold">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Part 3: Variants listing */}
              {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                <div className="p-6 text-left flex flex-col gap-4">
                  <h4 className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">Variant Stocks Details ({selectedProduct.variants.length} items)</h4>
                  <div className="flex flex-col gap-2.5">
                    {selectedProduct.variants.map((v, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs shadow-sm">
                        <div>
                          <p className="font-extrabold text-zinc-950 text-sm">{v.title}</p>
                          <p className="text-[9px] text-zinc-400 font-mono mt-0.5">SKU: {v.sku || 'N/A'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-indigo-650">${v.price}</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5 font-bold">{v.inventory_quantity || 0} items available</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Part 4: Google SEO Preview */}
              <div className="p-6 text-left flex flex-col gap-3.5 bg-zinc-50/50">
                <span className="text-[9px] font-bold text-zinc-450 uppercase tracking-widest">Search Engine Listing Preview</span>
                <div className="bg-white border border-zinc-200 rounded-xl p-4.5 shadow-sm max-w-xl">
                  <p className="text-xs text-zinc-550 leading-none truncate select-none">https://sandbox.myshopify.com/products/{selectedProduct.handle}</p>
                  <p className="text-base text-indigo-900 font-bold hover:underline cursor-pointer leading-tight truncate mt-1.5">{selectedProduct.title}</p>
                  <p className="text-xs text-zinc-650 leading-normal line-clamp-2 mt-2">{selectedProduct.description || 'No description synchronized for this item.'}</p>
                </div>
              </div>

            </div>

            {/* Footer triggers */}
            <div className="px-6 py-4 border-t border-zinc-200 flex justify-between gap-3 bg-zinc-50 shrink-0">
              <a href={selectedProduct.product_url || '#'} target="_blank" rel="noreferrer" className="flex-1">
                <Button variant="outline" size="sm" className="w-full text-xs font-bold uppercase tracking-wider py-3.5 bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50 shadow-sm rounded-lg">
                  <ExternalLink className="h-4 w-4 mr-2 text-zinc-500 shrink-0" />
                  <span>View in Shopify Admin</span>
                </Button>
              </a>
              <Button 
                onClick={() => {
                  showToast('Preparing script editor workspace...', 'info');
                  setDrawerProductId(null);
                }} 
                size="sm" 
                className="flex-1 text-xs font-bold uppercase tracking-wider py-3.5 bg-zinc-950 text-white hover:bg-zinc-850 shadow-sm rounded-lg"
              >
                <Sparkles className="h-4 w-4 mr-2 text-indigo-400 shrink-0" />
                <span>Create Video Campaign</span>
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          MANUAL PRODUCT UPLOADER MODAL
          ========================================================================= */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-sm overflow-y-auto">
          <Card className="max-w-md w-full p-8 border border-zinc-200 bg-white text-zinc-900 rounded-2xl relative shadow-2xl animate-fade-in-up my-8">
            <button
              onClick={() => setIsManualModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-zinc-150 text-zinc-400 hover:text-zinc-800 rounded-lg transition-all"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col gap-5">
              <div className="text-center sm:text-left">
                <div className="p-3 bg-zinc-50 border border-zinc-100 text-zinc-850 rounded-2xl w-12 h-12 flex items-center justify-center mb-3 shadow-sm">
                  <Plus className="h-6 w-6" />
                </div>
                <h3 className="font-extrabold text-lg text-zinc-950">Add product item manual</h3>
                <p className="text-xs text-zinc-500 mt-1">Create and syndicate a custom product directly to the local active inventory.</p>
              </div>

              <form onSubmit={handleManualProductSubmit} className="flex flex-col gap-4">
                <Input
                  label="Product Title *"
                  required
                  placeholder="e.g. Aura Eco Silk Pajamas"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                />

                <Input
                  type="textarea"
                  label="Description"
                  placeholder="Premium sustainable organic mulberry silk lounge pajamas set..."
                  rows={3}
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    label="Price ($ USD) *"
                    required
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value)}
                  />
                  <Input
                    type="number"
                    label="Inventory Quantity *"
                    required
                    value={manualInventory}
                    onChange={(e) => setManualInventory(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5 text-left">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Image Source URLs (One per line)</label>
                  <textarea
                    placeholder="https://images.unsplash.com/...&#10;https://images.unsplash.com/..."
                    rows={3}
                    value={manualImages}
                    onChange={(e) => setManualImages(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-[11px] font-mono text-zinc-700 focus:outline-none focus:border-zinc-400 transition-colors"
                  />
                  <span className="text-[9px] text-zinc-400 leading-normal">Unsplash image URLs pre-populated by default. You can insert your own images.</span>
                </div>

                <div className="flex gap-3 mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsManualModalOpen(false)}
                    className="flex-1 py-3 border-zinc-200 text-zinc-500 hover:bg-zinc-50 rounded-lg"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={isManualSubmitting}
                    className="flex-1 py-3 bg-zinc-950 text-white hover:bg-zinc-850 rounded-lg"
                  >
                    Uplink Product
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}

      {/* =========================================================================
          SHOPIFY CSV DRAG & DROP IMPORT SUITE
          ========================================================================= */}
      {isImportCSVOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-sm overflow-y-auto">
          <Card className="max-w-md w-full p-8 border border-zinc-200 bg-white text-zinc-900 rounded-2xl relative shadow-2xl animate-fade-in-up my-8">
            <button
              onClick={() => setIsImportCSVOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-zinc-150 text-zinc-400 hover:text-zinc-800 rounded-lg transition-all"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col gap-5">
              <div className="text-center sm:text-left">
                <div className="p-3 bg-zinc-50 border border-zinc-100 text-zinc-850 rounded-2xl w-12 h-12 flex items-center justify-center mb-3 shadow-sm">
                  <Upload className="h-6 w-6" />
                </div>
                <h3 className="font-extrabold text-lg text-zinc-950">Shopify CSV Ingestion</h3>
                <p className="text-xs text-zinc-500 mt-1">Upload a standard Shopify export CSV to bulk-ingest catalog variants relationally.</p>
              </div>

              {isCSVImporting ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <Loader2 className="h-10 w-10 text-zinc-900 animate-spin" />
                  <div className="text-center">
                    <p className="text-xs font-bold text-zinc-900">Executing relational synchronization pipeline...</p>
                    <p className="text-[10px] text-zinc-450 mt-1 leading-normal font-semibold">Parsing line tokenizer, merging variants, and linking media nodes.</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                      dragActive
                        ? 'border-zinc-900 bg-zinc-50 shadow-md'
                        : 'border-zinc-200 hover:border-zinc-400 bg-zinc-50/50'
                    }`}
                  >
                    <Upload className="h-8 w-8 text-zinc-400 animate-bounce" />
                    <div>
                      <p className="text-xs font-bold text-zinc-800">Drag & drop your product export CSV here</p>
                      <p className="text-[10px] text-zinc-400 mt-1 font-semibold uppercase tracking-wider">or</p>
                    </div>
                    
                    <label className="cursor-pointer">
                      <span className="px-4 py-2 bg-zinc-950 hover:bg-zinc-855 text-white rounded-lg text-xs font-bold transition-all uppercase tracking-wider inline-block">
                        Browse Files
                      </span>
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex gap-3 items-start text-left">
                    <AlertCircle className="h-4.5 w-4.5 text-zinc-800 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest">Shopify Format Guide</h4>
                      <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
                        Expected columns include: <code className="text-zinc-900 font-mono">Handle</code>, <code className="text-zinc-900 font-mono">Title</code>, <code className="text-zinc-900 font-mono">Body (HTML)</code>, <code className="text-zinc-900 font-mono">Variant Price</code>, <code className="text-zinc-900 font-mono">Variant Inventory Qty</code>, <code className="text-zinc-900 font-mono">Image Src</code>. Multiple variants will group cleanly under matching handles.
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsImportCSVOpen(false)}
                    className="w-full py-3 border-zinc-200 text-zinc-500 hover:bg-zinc-50 rounded-lg"
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* =========================================================================
          STORE DECOUPLE CONFIRMATION DIALOG MODAL
          ========================================================================= */}
      {isDecoupleConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs animate-fade-in"
            onClick={() => setIsDecoupleConfirmOpen(false)}
          />
          <Card className="w-full max-w-md border border-zinc-200 shadow-2xl p-6 relative z-10 bg-white text-left animate-fade-in-up rounded-2xl">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 border-b border-zinc-155 pb-3.5">
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl shrink-0">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-950 uppercase tracking-wider">Disconnect Shopify Store?</h3>
                  <p className="text-[10px] text-red-500 mt-0.5 uppercase tracking-wider font-semibold">Destructive Action</p>
                </div>
              </div>
              
              <p className="text-xs text-zinc-500 leading-relaxed">
                You are about to decouple your merchant credentials from AuraSocial. This will clear the active synced session cache, product catalog, active video configurations, and brand settings.
              </p>

              <div className="grid grid-cols-2 gap-3 mt-2">
                <Button 
                  onClick={() => setIsDecoupleConfirmOpen(false)} 
                  variant="outline" 
                  size="sm" 
                  className="w-full py-3 border-zinc-200 text-zinc-500 hover:bg-zinc-50 rounded-lg"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleConfirmDecouple} 
                  variant="danger" 
                  size="sm" 
                  className="w-full py-3 bg-red-650 hover:bg-red-700 text-white rounded-lg"
                >
                  Yes, Disconnect
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
}
