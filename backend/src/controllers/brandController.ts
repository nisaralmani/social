import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

export const brandController = {
  // 1. GET BRAND VOICE & COLOR CONFIGURATION
  getBrandSettings: async (req: Request, res: Response) => {
    try {
      const { storeId } = req.query;

      if (!storeId) {
        return res.status(400).json({ error: 'storeId is a required query parameter' });
      }

      const { data: settings, error } = await supabase
        .from('brand_settings')
        .select('*')
        .eq('store_id', storeId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is PostgreSQL code for "no rows found"
        throw error;
      }

      res.status(200).json({ success: true, settings: settings || null });
    } catch (error: any) {
      console.error('Get brand settings error:', error);
      res.status(500).json({ error: 'Failed to retrieve brand configurations', details: error.message });
    }
  },

  // 2. UPSERT BRAND VOICE & COLOR CONFIGURATION
  updateBrandSettings: async (req: Request, res: Response) => {
    try {
      const { storeId, brandColors, brandTone, targetAudience, writingStyle, ctaStyle, preferredPlatforms } = req.body;

      if (!storeId) {
        return res.status(400).json({ error: 'storeId is a required parameter' });
      }

      const upsertData = {
        store_id: storeId,
        brand_colors: brandColors || { primary: '#0F172A', secondary: '#6366F1', accent: '#EC4899', background: '#FFFFFF' },
        brand_tone: brandTone || 'Professional',
        target_audience: targetAudience || 'General audience',
        writing_style: writingStyle || 'Conversational',
        cta_style: ctaStyle || 'Shop Now',
        preferred_platforms: preferredPlatforms || ['instagram', 'tiktok', 'pinterest', 'facebook'],
        updated_at: new Date().toISOString()
      };

      const { data: updatedSettings, error } = await supabase
        .from('brand_settings')
        .upsert(upsertData, { onConflict: 'store_id' })
        .select()
        .single();

      if (error) {
        throw error;
      }

      res.status(200).json({ success: true, message: 'Brand settings updated successfully!', settings: updatedSettings });
    } catch (error: any) {
      console.error('Update brand settings error:', error);
      res.status(500).json({ error: 'Failed to save brand configurations', details: error.message });
    }
  },

  // 3. LIST ALL SYSTEM + CUSTOM PROMPT TEMPLATES
  getPromptTemplates: async (req: Request, res: Response) => {
    try {
      const { storeId } = req.query;

      // Select templates where store_id is NULL (system level) OR matches the user store ID
      let query = supabase.from('prompt_templates').select('*');
      
      if (storeId) {
        query = query.or(`store_id.is.null,store_id.eq.${storeId}`);
      } else {
        query = query.is('store_id', null);
      }

      const { data: templates, error } = await query.order('is_default', { ascending: false });

      if (error) {
        throw error;
      }

      res.status(200).json({ success: true, templates });
    } catch (error: any) {
      console.error('Get prompts error:', error);
      res.status(500).json({ error: 'Failed to retrieve prompt templates', details: error.message });
    }
  },

  // 4. CREATE CUSTOM PROMPT TEMPLATES
  createPromptTemplate: async (req: Request, res: Response) => {
    try {
      const { storeId, name, description, category, systemPrompt, userPrompt } = req.body;

      if (!storeId || !name || !category || !systemPrompt || !userPrompt) {
        return res.status(400).json({ error: 'storeId, name, category, systemPrompt, and userPrompt are required parameters' });
      }

      const { data: newTemplate, error } = await supabase
        .from('prompt_templates')
        .insert({
          store_id: storeId,
          name,
          description,
          category,
          system_prompt: systemPrompt,
          user_prompt: userPrompt,
          is_default: false
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      res.status(201).json({ success: true, message: 'Custom prompt template created successfully!', template: newTemplate });
    } catch (error: any) {
      console.error('Create template error:', error);
      res.status(500).json({ error: 'Failed to save custom prompt design', details: error.message });
    }
  },

  // 5. DELETE CUSTOM PROMPT TEMPLATE
  deletePromptTemplate: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { storeId } = req.query;

      if (!id || !storeId) {
        return res.status(400).json({ error: 'Template ID and storeId are required' });
      }

      const { error } = await supabase
        .from('prompt_templates')
        .delete()
        .eq('id', id)
        .eq('store_id', storeId); // Prevent deleting global system templates or other stores' templates

      if (error) {
        throw error;
      }

      res.status(200).json({ success: true, message: 'Prompt template deleted successfully!' });
    } catch (error: any) {
      console.error('Delete template error:', error);
      res.status(500).json({ error: 'Failed to delete template', details: error.message });
    }
  }
};
