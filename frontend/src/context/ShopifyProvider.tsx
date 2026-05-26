'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface ShopifyContextType {
  isEmbedded: boolean;
  shop: string | null;
  host: string | null;
}

const ShopifyContext = createContext<ShopifyContextType>({
  isEmbedded: false,
  shop: null,
  host: null,
});

export function ShopifyProvider({ children }: { children: React.ReactNode }) {
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [shop, setShop] = useState<string | null>(null);
  const [host, setHost] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const shopParam = params.get('shop');
      const hostParam = params.get('host');

      // Detect if we are inside an iframe or have active shop/host query parameters from Shopify
      const inIframe = window.self !== window.top;
      const hasShopifyParams = !!(shopParam || hostParam);

      if (inIframe || hasShopifyParams) {
        setIsEmbedded(true);
        if (shopParam) setShop(shopParam);
        if (hostParam) setHost(hostParam);

        // Load Shopify App Bridge dynamically if not loaded yet
        if (!document.getElementById('shopify-app-bridge-script')) {
          const script = document.createElement('script');
          script.id = 'shopify-app-bridge-script';
          script.src = 'https://cdn.shopify.com/shopifycloud/app-bridge.js';
          script.async = true;
          document.head.appendChild(script);
        }
      }
    }
  }, []);

  return (
    <ShopifyContext.Provider value={{ isEmbedded, shop, host }}>
      {children}
    </ShopifyContext.Provider>
  );
}

export function useShopify() {
  return useContext(ShopifyContext);
}
