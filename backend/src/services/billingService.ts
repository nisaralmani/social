import { Request, Response } from 'express';
import axios from 'axios';
import { supabase } from '../config/supabase';

export const billingService = {
  /**
   * Generates a Shopify GraphQL/REST subscription billing request url.
   * Prompts merchants to authorize recurring charges natively inside Shopify.
   */
  createSubscription: async (req: Request, res: Response) => {
    try {
      const { storeId, plan } = req.body;
      if (!storeId || !plan) {
        return res.status(400).json({ success: false, error: 'storeId and plan parameters are required.' });
      }

      // Default plan config mapping
      const plans: Record<string, { name: string; price: number; trialDays: number }> = {
        growth: { name: 'AuraSocial Content Growth Plan', price: 49.00, trialDays: 14 },
        enterprise: { name: 'AuraSocial Enterprise Marketing Suite', price: 149.00, trialDays: 14 },
      };

      const selectedPlan = plans[plan.toLowerCase()];
      if (!selectedPlan) {
        return res.status(400).json({ success: false, error: 'Invalid billing plan selected.' });
      }

      // Query store domain
      const { data: store } = await supabase
        .from('stores')
        .select('shopify_domain')
        .eq('id', storeId)
        .single();

      if (!store) {
        return res.status(404).json({ success: false, error: 'Store not found.' });
      }

      // Render success callback mock redirects for sandbox
      const returnUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/billing?status=active&plan=${plan}`;
      
      console.log(`[SHOPIFY BILLING] Initializing Shopify charge creation for: ${store.shopify_domain} - Plan: ${selectedPlan.name}`);

      return res.status(200).json({
        success: true,
        confirmationUrl: returnUrl,
        message: 'Mock subscription billing initialized successfully.'
      });
    } catch (err: any) {
      console.error('[SHOPIFY BILLING] Failed to initiate billing registration:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
};
