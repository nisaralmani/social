'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Sparkles, 
  ShoppingBag, 
  Layers, 
  Settings, 
  Terminal, 
  LayoutDashboard, 
  Image as ImageIcon,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Search,
  Bell,
  User,
  Loader2,
  Video,
  CornerDownLeft,
  Command
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ToastContainer, ToastMessage } from '../../components/ui/Toast';
import { cn } from '../../lib/utils';

// Shared type for connected store
interface ConnectedStore {
  id: string;
  shopify_domain: string;
  store_name: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [connectedStore, setConnectedStore] = useState<ConnectedStore | null>(null);
  
  // Spotlight Search State
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Track mounted state for safe state updates
  const mountedRef = useRef(true);
  const toastTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // Clean up all toast timeouts on unmount
      toastTimeoutsRef.current.forEach(clearTimeout);
      toastTimeoutsRef.current = [];
    };
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    const timeoutId = setTimeout(() => {
      if (mountedRef.current) {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }
    }, 3000);
    toastTimeoutsRef.current.push(timeoutId);
  }, []);

  // Redirect unauthenticated users to login (client-side navigation, not full reload)
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const shop = params.get('shop');
      const storeId = params.get('storeId');

      if (shop && storeId) {
        const newStore: ConnectedStore = {
          id: storeId,
          shopify_domain: shop,
          store_name: shop.replace('.myshopify.com', '').split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        };
        localStorage.setItem('connected_store', JSON.stringify(newStore));
        setConnectedStore(newStore);
        showToast('Shopify store connected successfully!', 'success');
        
        // Clean URL query parameters
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      } else {
        try {
          const storeObj = localStorage.getItem('connected_store');
          if (storeObj) {
            setConnectedStore(JSON.parse(storeObj));
          }
        } catch (e) {
          console.error('Failed to parse cached connected store', e);
        }
      }
    }
  }, [pathname, showToast]);

  // Global Keyboard Listener: Ctrl+K (Search), Ctrl+S (Save), Esc (Close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen(prev => !prev);
        setSearchQuery('');
        setSelectedIndex(0);
      }
      
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        const customEvent = new CustomEvent('aura-global-save');
        window.dispatchEvent(customEvent);
        showToast('Triggering workspace autosave...', 'info');
      }

      if (e.key === 'Escape') {
        setSpotlightOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showToast]);

  useEffect(() => {
    if (spotlightOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [spotlightOpen]);

  const handleManualLogout = useCallback(async () => {
    // Show toast before logout navigates away
    showToast('Signing out...', 'info');
    // Small delay so toast is visible
    await new Promise(resolve => setTimeout(resolve, 300));
    await logout();
  }, [logout, showToast]);

  const navLinks = useMemo(() => [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Products Catalog', path: '/dashboard/products', icon: ShoppingBag },
    { name: 'Content Studio', path: '/dashboard/ai-content', icon: Sparkles },
    { name: 'AI Video Studio', path: '/dashboard/ai-video', icon: Video },
    { name: 'Social Publishing', path: '/dashboard/publishing', icon: Layers },
    { name: 'Media Library', path: '/dashboard/media-library', icon: ImageIcon },
    { name: 'Brand Settings', path: '/dashboard/brand-settings', icon: Settings },
    { name: 'Prompt Templates', path: '/dashboard/prompt-templates', icon: Terminal }
  ], []);

  const spotlightCommands = useMemo(() => [
    ...navLinks.map(link => ({
      name: `Navigate: Go to ${link.name}`,
      category: 'Navigation',
      action: () => router.push(link.path),
      icon: link.icon
    })),
    {
      name: 'Utility: Toggle Dark Mode',
      category: 'Utilities',
      action: () => toggleTheme(),
      icon: theme === 'dark' ? Sun : Moon
    },
    {
      name: 'Utility: Manual Sync Store Cache',
      category: 'Shopify Integration',
      action: () => {
        const syncButton = document.getElementById('shopify-sync-button');
        if (syncButton) {
          syncButton.click();
        } else {
          showToast('No active sync endpoints found on this page.', 'error');
        }
      },
      icon: ShoppingBag
    },
    {
      name: 'Session: Sign Out of AuraSocial',
      category: 'System',
      action: () => handleManualLogout(),
      icon: LogOut
    }
  ], [navLinks, theme, toggleTheme, router, showToast, handleManualLogout]);

  const filteredCommands = useMemo(() => 
    spotlightCommands.filter(cmd =>
      cmd.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.category.toLowerCase().includes(searchQuery.toLowerCase())
    ), [spotlightCommands, searchQuery]);

  const handleSpotlightKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + (filteredCommands.length || 1)) % (filteredCommands.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        setSpotlightOpen(false);
      }
    }
  }, [filteredCommands, selectedIndex]);

  // Show appropriate loading/redirect states
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 text-zinc-950 animate-spin" />
        <p className="text-xs text-zinc-400 mt-3 font-medium">Initializing workspace...</p>
      </div>
    );
  }

  // User not authenticated — show redirecting state (router.replace fires in useEffect)
  if (!user) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
        <p className="text-xs text-zinc-400 mt-3 font-medium">Redirecting to sign in...</p>
      </div>
    );
  }

  const isMockUser = user?.id === 'mock-usr-123' || user?.isSandbox;
  const { isEmbedded } = require('../../context/ShopifyProvider').useShopify();

  return (
    <div className={cn(
      "min-h-screen flex bg-background text-foreground transition-colors duration-200 font-sans",
      isEmbedded ? "bg-white text-zinc-900" : ""
    )}>
      
      <ToastContainer toasts={toasts} onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* SPOTLIGHT SEARCH OVERLAY */}
      {spotlightOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <div 
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setSpotlightOpen(false)}
          />
          <div className="w-full max-w-lg bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden animate-fade-in-up relative z-10 text-left">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-100 bg-zinc-50/50">
              <Search className="h-4 w-4 text-zinc-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleSpotlightKeyDown}
                placeholder="Type a page name or utility action..."
                className="bg-transparent border-none outline-none text-sm w-full focus:ring-0 text-zinc-900 placeholder-zinc-400"
              />
              <div className="flex items-center gap-1 bg-zinc-100 px-1.5 py-0.5 rounded text-[9px] text-zinc-500 font-semibold border border-zinc-200">
                <Command className="h-2.5 w-2.5" />
                <span>K</span>
              </div>
            </div>

            <div className="max-h-[280px] overflow-y-auto p-1.5 flex flex-col gap-0.5">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((cmd, idx) => {
                  const CmdIcon = cmd.icon;
                  const isCurrent = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.name}
                      onClick={() => {
                        cmd.action();
                        setSpotlightOpen(false);
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-xs font-medium",
                        isCurrent 
                          ? 'bg-zinc-100 text-zinc-950' 
                          : 'text-zinc-600 hover:bg-zinc-50'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <CmdIcon className={cn("h-4 w-4 shrink-0", isCurrent ? 'text-zinc-900' : 'text-zinc-400')} />
                        <div>
                          <p className="font-semibold text-zinc-900">{cmd.name}</p>
                          <p className="text-[9px] text-zinc-400 uppercase tracking-wide font-medium">{cmd.category}</p>
                        </div>
                      </div>
                      {isCurrent && (
                        <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-medium">
                          <span>Open</span>
                          <CornerDownLeft className="h-2.5 w-2.5" />
                        </div>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="py-8 text-center">
                  <p className="text-xs text-zinc-400">No commands match your query</p>
                </div>
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-zinc-100 bg-zinc-50/50 flex items-center justify-between text-[10px] text-zinc-400 font-medium">
              <div className="flex gap-3">
                <span>↑↓ to navigate</span>
                <span>Enter to select</span>
              </div>
              <span>Esc to close</span>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      {!isEmbedded && (
        <aside className="hidden md:flex w-64 bg-card border-r border-border flex-col p-4 fixed h-full z-30">
          
          {/* Sidebar Header Brand */}
          <div className="flex items-center gap-2.5 px-2 py-3 border-b border-zinc-100 mb-5">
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

          {/* Connected Store Tag */}
          <div className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg mb-5 text-left">
            <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider leading-none mb-1">Synced Store</p>
            <p className="text-xs font-semibold truncate text-zinc-900">
              {connectedStore ? connectedStore.store_name || connectedStore.shopify_domain : 'Local Sandbox Store'}
            </p>
          </div>

          {/* Offline Sandbox Banner */}
          {isMockUser && (
            <div className="mb-4 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse shrink-0" />
                <span className="text-[9px] font-bold text-yellow-800 uppercase tracking-wide">Sandbox Demo Mode</span>
              </div>
              <p className="text-[10px] text-yellow-700 mt-0.5 leading-normal">
                Running inside local evaluation environment. Connect store to persist real records.
              </p>
            </div>
          )}

          {/* Navigation list */}
          <nav className="flex-1 flex flex-col gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.path;

              return (
                <Link 
                  key={link.path} 
                  href={link.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all text-left uppercase tracking-wider",
                    isActive
                      ? 'bg-zinc-100 text-zinc-900 shadow-sm border border-zinc-200/40 font-bold'
                      : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* System parameters */}
          <div className="pt-4 border-t border-zinc-200 mt-auto flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px] text-zinc-400 px-2">
              <span>Auth Profile</span>
              <span className="font-semibold text-zinc-700 truncate max-w-[120px]">{user.email}</span>
            </div>

            <button
              onClick={handleManualLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-red-50 text-red-600 transition-colors uppercase tracking-wider text-left"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>

        </aside>
      )}

      {/* WORKSPACE LAYOUT WRAPPER */}
      <div className={cn(
        "flex-grow flex flex-col min-h-screen",
        isEmbedded ? "md:pl-0" : "md:pl-64"
      )}>
        
        {/* TOP NAVIGATION BAR */}
        {!isEmbedded && (
          <header className="h-14 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-6">
            
            {/* Menu Drawer Toggle button for Mobile viewport */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 -ml-1 md:hidden hover:bg-zinc-100 rounded-lg transition-colors text-zinc-500"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Spotlight Quick Search trigger */}
            <button
              onClick={() => setSpotlightOpen(true)}
              className="flex items-center justify-between gap-4 bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-lg w-56 hover:border-zinc-350 hover:bg-zinc-100/50 transition-all text-left text-zinc-400"
            >
              <div className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span className="text-[11px]">Search...</span>
              </div>
              <div className="flex items-center gap-0.5 bg-white border border-zinc-200 px-1 py-0.5 rounded text-[8px] text-zinc-400 font-semibold shadow-2xs">
                <span className="text-[8px] font-bold">Ctrl</span>
                <span>K</span>
              </div>
            </button>

            {/* Actions panel */}
            <div className="flex items-center gap-3 ml-auto">
              {/* Theme Toggle button */}
              <button
                onClick={toggleTheme}
                className="p-1.5 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-500 hover:text-zinc-900"
                title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Notifications */}
              <button className="p-1.5 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-500 hover:text-zinc-900 relative">
                <Bell className="h-4 w-4" />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-zinc-950" />
              </button>

              {/* Profile widget */}
              <div className="flex items-center gap-2 pl-2.5 border-l border-zinc-200">
                <div className="w-6 h-6 rounded-full bg-zinc-950 flex items-center justify-center text-[10px] font-semibold text-white shadow-sm">
                  {user.email.substring(0, 2).toUpperCase()}
                </div>
                <span className="hidden lg:inline text-xs font-semibold text-zinc-600 truncate max-w-[100px]">
                  {user.email.split('@')[0]}
                </span>
              </div>
            </div>

          </header>
        )}

        {/* MOBILE OVERLAY SIDEBAR DRAWER */}
        {mobileMenuOpen && !isEmbedded && (
          <div className="fixed inset-0 z-45 flex md:hidden">
            
            {/* Dark background overlay */}
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs transition-opacity duration-300"
            />

            {/* Mobile Sidebar content drawer */}
            <div className="relative flex-grow max-w-xs w-full bg-white p-5 border-r border-zinc-200 flex flex-col text-left transition-transform duration-300 animate-fade-in-up">
              
              {/* Close Button */}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 rounded-lg text-zinc-500"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Sidebar Header Brand */}
              <div className="flex items-center gap-2.5 px-1 py-3 border-b border-zinc-100 mb-5 mt-3">
                <div className="p-1.5 bg-zinc-950 rounded-lg text-white">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-sm text-zinc-900 leading-none">AuraSocial</h1>
                  <span className="text-[8px] tracking-wider text-zinc-400 uppercase font-semibold leading-none">Content Engine</span>
                </div>
              </div>

              {/* Synced Store Label */}
              <div className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg mb-5">
                <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider">Active Store</p>
                <p className="text-xs font-semibold truncate text-zinc-900">
                  {connectedStore ? connectedStore.shopify_domain : 'Local Sandbox Mode'}
                </p>
              </div>

              {/* Navigation list */}
              <nav className="flex-grow flex flex-col gap-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.path;

                  return (
                    <Link 
                      key={link.path} 
                      href={link.path} 
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all text-left uppercase tracking-wider",
                        isActive
                          ? 'bg-zinc-100 text-zinc-900 border border-zinc-200/40 font-bold'
                          : 'text-zinc-500 hover:bg-zinc-50'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{link.name}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-4 border-t border-zinc-200 mt-auto flex flex-col gap-2">
                <button
                  onClick={handleManualLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-red-50 text-red-600 transition-colors uppercase tracking-wider text-left"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ACTIVE CHILD COMPONENT LOADERS */}
        <main className={cn(
          "flex-1 overflow-y-auto",
          isEmbedded ? "p-0" : "p-6 md:p-8"
        )}>
          {children}
        </main>

      </div>
    </div>
  );
}
