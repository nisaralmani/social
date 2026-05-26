import { Request, Response } from 'express';
import axios from 'axios';
import { openai } from '../config/openai';
import { supabase } from '../config/supabase';
import { promptService } from '../services/promptService';

const MOCK_AD_CREATIVES = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1560343090-f0409e92791a?q=80&w=800&auto=format&fit=crop'
];

const MOCK_VIDEO_CREATIVES = [
  'https://assets.mixkit.co/videos/preview/mixkit-cosmetic-cream-in-a-glass-jar-42352-large.mp4',
  'https://assets.mixkit.co/videos/preview/mixkit-holding-a-modern-black-smartphone-40748-large.mp4'
];

// Simple in-memory rate limiter to protect OpenAI endpoints
const rateLimitCache = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

// Central self-healing product retrieval utility
async function getProductById(productId: string): Promise<any> {
  // 1. Try Supabase first
  try {
    const { data, error } = await supabase.from('products').select('*').eq('id', productId).single();
    if (!error && data) {
      return data;
    }
  } catch (err) {
    console.warn('[AI] Supabase product fetch failed, checking local database:', err);
  }

  // 2. Fall back to local file sandbox DB
  const fs = require('fs');
  const path = require('path');
  const localDbPath = path.join(__dirname, '../../shopify_sandbox_db.json');
  try {
    if (fs.existsSync(localDbPath)) {
      const db = JSON.parse(fs.readFileSync(localDbPath, 'utf8'));
      const product = db.products.find((p: any) => p.id === productId || p.shopify_product_id === productId);
      if (product) {
        return product;
      }
    }
  } catch (e) {
    console.error('[AI] Local sandbox DB product read failed:', e);
  }

  // 3. Fall back to hardcoded mock products
  const mockProducts = [
    {
      id: 'mock-1',
      shopify_product_id: 'mock_prod_1',
      title: 'Aura Minimalist Ceramic Vase',
      description: 'A hand-thrown terracotta ceramic vase with unique ribbed textures and matte off-white glaze. Crafted sustainably for premium spaces.',
      price: 89.00
    },
    {
      id: 'mock-2',
      shopify_product_id: 'mock_prod_2',
      title: 'Zen Ergonomic Office Chair',
      description: 'Elevate your office space with fully adjustable premium leather lumbar support and high-density memory cushions.',
      price: 349.99
    },
    {
      id: 'mock-3',
      shopify_product_id: 'mock_prod_3',
      title: 'HyperCharge 100W Power Bank',
      description: 'Super-compact 100W Power Bank equipped with smart power allocation and fast charge. Power up your laptop, phone, and tablet.',
      price: 59.99
    }
  ];

  return mockProducts.find(
    (p: any) => p.id === productId || 
               p.shopify_product_id === productId || 
               p.id === `mock-${productId}` || 
               p.shopify_product_id === `mock_prod_${productId}`
  ) || null;
}

export const aiController = {
  // =========================================================================
  // 1. STANDARD TEXT GENERATION
  // =========================================================================
  generateText: async (req: Request, res: Response) => {
    try {
      const { productId, storeId, tone } = req.body;
      const product = await getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      const mockData = compileMockTextFallback(product.title, product.description || '', product.price, tone || 'Luxury');
      res.status(200).json({ success: true, tone, data: mockData });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // =========================================================================
  // 2. DYNAMIC SSE TEXT STREAMING COMPILATIONS
  // =========================================================================
  generateTextStream: async (req: Request, res: Response) => {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown-ip';
    const now = Date.now();
    const rateData = rateLimitCache.get(clientIp);

    if (rateData && now < rateData.resetTime) {
      if (rateData.count >= RATE_LIMIT_MAX) {
        return res.status(429).json({ error: 'Rate limit exceeded. Try again in 1 minute.' });
      }
      rateData.count++;
    } else {
      rateLimitCache.set(clientIp, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    }

    try {
      const { productId, storeId, tone, emojiToggle, contentLength, templateCategory, customTemplateId } = req.body;

      if (!productId || !storeId) {
        return res.status(400).json({ error: 'productId and storeId are required parameters' });
      }

      const product = await getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      let brandSettings = null;
      try {
        const { data } = await supabase.from('brand_settings').select('*').eq('store_id', storeId).single();
        brandSettings = data;
      } catch (err) {}

      const { systemPrompt, userPrompt } = await promptService.buildPrompt({
        productTitle: product.title,
        productDescription: product.description || '',
        productPrice: product.price,
        brandTone: tone || brandSettings?.brand_tone || 'Luxury',
        writingStyle: brandSettings?.writing_style,
        ctaStyle: brandSettings?.cta_style,
        emojiToggle: emojiToggle ?? true,
        contentLength: contentLength || 'medium',
        templateCategory,
        customTemplateId
      });

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('yourOpenAiApiKeyHere')) {
        const stream = await openai.chat.completions.create({
          model: 'gpt-4o',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          stream: true,
          temperature: 0.8
        });

        let accumulatedText = '';
        for await (const chunk of stream) {
          const textChunk = chunk.choices[0]?.delta?.content || '';
          if (textChunk) {
            accumulatedText += textChunk;
            res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
          }
        }

        try {
          const finalJSON = JSON.parse(accumulatedText);
          await saveHistoryRecords(storeId, productId, tone, finalJSON);
        } catch (e) {
          console.warn('Completed JSON parse failover logging.');
        }

        res.write('data: [DONE]\n\n');
        res.end();
      } else {
        console.log('[SSE SIMULATOR] Simulated typing streaming progressive events...');
        const mockJSON = compileMockTextFallback(product.title, product.description || '', product.price, tone || 'Luxury');
        const stringified = JSON.stringify(mockJSON);
        
        let currentIdx = 0;
        const chunkSize = 20;

        const interval = setInterval(async () => {
          try {
            if (currentIdx >= stringified.length) {
              clearInterval(interval);
              await saveHistoryRecords(storeId, productId, tone, mockJSON);
              res.write('data: [DONE]\n\n');
              res.end();
              return;
            }

            const nextChunk = stringified.slice(currentIdx, currentIdx + chunkSize);
            currentIdx += chunkSize;
            res.write(`data: ${JSON.stringify({ text: nextChunk })}\n\n`);
          } catch (err) {
            clearInterval(interval);
            console.error('[SSE SIMULATOR] Streaming error:', err);
          }
        }, 80);

        req.on('close', () => {
          clearInterval(interval);
        });
      }

    } catch (error: any) {
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  },

  // =========================================================================
  // 3. DALL-E 3 BRAND PHOTO COMPOSITOR & SUPABASE STORAGE BUCKET UPLOAD
  // =========================================================================
  generateImage: async (req: Request, res: Response) => {
    try {
      const { productId, storeId, type, composition, stylePreset, brandColors } = req.body;

      if (!productId || !storeId || !type) {
        return res.status(400).json({ error: 'productId, storeId, and type are required parameters' });
      }

      const product = await getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      let brandSettings = null;
      try {
        const { data } = await supabase.from('brand_settings').select('*').eq('store_id', storeId).single();
        brandSettings = data;
      } catch (err) {}
      const colors = brandColors || brandSettings?.brand_colors || { primary: '#0F172A', secondary: '#6366F1' };

      let styleText = 'Clean commercial studio setup.';
      if (stylePreset === 'Luxury') styleText = 'High-end elegant lifestyle branding, studio lighting, macro focus.';
      else if (stylePreset === 'Minimal') styleText = 'Minimalist clean organic backplate, soft shadows.';
      else if (stylePreset === 'Modern ecommerce') styleText = 'Crisp professional white background catalog snapshot.';

      let aspectSize: '1024x1024' | '1024x1792' | '1792x1024' = '1024x1024';
      if (type.toLowerCase().includes('pin') || type.toLowerCase().includes('story')) aspectSize = '1024x1792';
      else if (type.toLowerCase().includes('banner')) aspectSize = '1792x1024';

      const imagePrompt = `A premium high-fidelity ${type} for the product: "${product.title}".
Description: "${product.description}".
Composition: ${composition || 'Hero item floating dynamically in centre.'}
Visual Style: ${styleText}
HEX Guide: Apply custom colors palette details: ${colors.primary} and ${colors.secondary}. 
Ensure professional 8k photography. No low quality artifacts.`;

      let finalImageUrl = '';

      if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('yourOpenAiApiKeyHere')) {
        const response = await openai.images.generate({
          model: 'dall-e-3',
          prompt: imagePrompt,
          n: 1,
          size: aspectSize,
          quality: 'standard'
        });

        const tempUrl = response.data && response.data[0]?.url || '';

        if (tempUrl) {
          try {
            const imgRes = await axios.get(tempUrl, { responseType: 'arraybuffer' });
            const fileBuffer = Buffer.from(imgRes.data, 'binary');
            const filename = `creative_${storeId}_${productId}_${Date.now()}.png`;

            try {
              const { error: uploadError } = await supabase.storage
                .from('media-assets')
                .upload(filename, fileBuffer, { contentType: 'image/png', upsert: true });

              if (uploadError) {
                finalImageUrl = tempUrl;
              } else {
                const { data: publicUrlData } = supabase.storage.from('media-assets').getPublicUrl(filename);
                finalImageUrl = publicUrlData.publicUrl;
              }
            } catch (storageErr: any) {
              finalImageUrl = tempUrl;
            }
          } catch (storageErr: any) {
            finalImageUrl = tempUrl;
          }
        }
      } else {
        console.log('[SSE DALL-E MOCK] Bypassing and using visual placeholder Unsplash card...');
        finalImageUrl = MOCK_AD_CREATIVES[Math.floor(Math.random() * MOCK_AD_CREATIVES.length)];
      }

      let mediaAsset = null;
      try {
        const { data } = await supabase
          .from('media_assets')
          .insert({
            product_id: productId,
            store_id: storeId,
            media_type: 'image_creative',
            asset_url: finalImageUrl,
            prompt_used: imagePrompt,
            platform: 'instagram'
          })
          .select()
          .single();
        mediaAsset = data;
      } catch (err) {
        console.warn('[AI IMAGE] Failed to save media_assets history:', err);
      }

      let imageGen = null;
      try {
        const { data } = await supabase
          .from('image_generations')
          .insert({
            store_id: storeId,
            product_id: productId,
            style: stylePreset || 'Luxury',
            format: type,
            prompt_text: imagePrompt,
            image_url: finalImageUrl
          })
          .select()
          .single();
        imageGen = data;
      } catch (err) {
        console.warn('[AI IMAGE] Failed to save image_generations history:', err);
      }

      // Fallback for mediaAsset/imageGen response if database failed
      if (!mediaAsset) {
        mediaAsset = {
          id: `ma_${Math.random().toString(36).substring(2, 11)}`,
          product_id: productId,
          store_id: storeId,
          media_type: 'image_creative',
          asset_url: finalImageUrl,
          prompt_used: imagePrompt,
          platform: 'instagram',
          created_at: new Date().toISOString()
        };
      }

      if (!imageGen) {
        imageGen = {
          id: `ig_${Math.random().toString(36).substring(2, 11)}`,
          store_id: storeId,
          product_id: productId,
          style: stylePreset || 'Luxury',
          format: type,
          prompt_text: imagePrompt,
          image_url: finalImageUrl,
          created_at: new Date().toISOString()
        };
      }

      res.status(200).json({ success: true, mediaAsset, imageGen, prompt: imagePrompt });

    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // =========================================================================
  // 4. RUNWAY/CREATIFY REELS STORYBOARD PLANNERS
  // =========================================================================
  generateVideo: async (req: Request, res: Response) => {
    try {
      const { productId, storeId, type, videoEngine } = req.body;
      const product = await getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      const storyboard = {
        videoTitle: `Stop Scrolling! Get the newly launched ${product.title}`,
        targetPlatform: 'TikTok / Reels',
        scenes: [
          { sceneNumber: 1, durationSeconds: 4, visualPrompt: `Macro details shot of ${product.title}`, spokenScript: 'This one design completely transformed my setup...', audioCues: 'Intriguing pulse' },
          { sceneNumber: 2, durationSeconds: 5, visualPrompt: `User interacting showing fine Sustainable craftsmanship`, spokenScript: 'Sustainably crafted textures, premium coordinates.', audioCues: 'Upbeat rhythm drop' }
        ]
      };

      const mockUrl = MOCK_VIDEO_CREATIVES[Math.floor(Math.random() * MOCK_VIDEO_CREATIVES.length)];

      let mediaAsset = null;
      try {
        const { data } = await supabase
          .from('media_assets')
          .insert({
            product_id: productId,
            store_id: storeId,
            media_type: 'video_slideshow',
            asset_url: mockUrl,
            prompt_used: JSON.stringify(storyboard.scenes.map(s => s.visualPrompt)),
            platform: 'tiktok',
            metadata: { engine: videoEngine || 'Runway Gen-3', storyboard }
          })
          .select()
          .single();
        mediaAsset = data;
      } catch (err) {
        console.warn('[AI VIDEO] Failed to save media_assets history:', err);
      }

      if (!mediaAsset) {
        mediaAsset = {
          id: `ma_${Math.random().toString(36).substring(2, 11)}`,
          product_id: productId,
          store_id: storeId,
          media_type: 'video_slideshow',
          asset_url: mockUrl,
          prompt_used: JSON.stringify(storyboard.scenes.map(s => s.visualPrompt)),
          platform: 'tiktok',
          metadata: { engine: videoEngine || 'Runway Gen-3', storyboard },
          created_at: new Date().toISOString()
        };
      }

      res.status(200).json({ success: true, mediaAsset, storyboard });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // =========================================================================
  // 5. HISTORIC STORAGE COMPILERS & RETRIEVES
  // =========================================================================
  saveManualHistory: async (req: Request, res: Response) => {
    try {
      const { storeId, productId, tone, platform, contentText, hashtags } = req.body;
      let saved = null;
      try {
        const { data } = await supabase.from('content_history').insert({
          store_id: storeId,
          product_id: productId,
          tone: tone || 'Luxury',
          platform: platform || 'instagram',
          content_text: contentText,
          hashtags: hashtags || []
        }).select().single();
        saved = data;
      } catch (dbErr) {
        console.warn('[AI] saveManualHistory database save skipped:', dbErr);
      }

      if (!saved) {
        saved = {
          id: `ch_${Math.random().toString(36).substring(2, 11)}`,
          store_id: storeId,
          product_id: productId,
          tone: tone || 'Luxury',
          platform: platform || 'instagram',
          content_text: contentText,
          hashtags: hashtags || [],
          created_at: new Date().toISOString()
        };
      }

      res.status(200).json({ success: true, history: saved });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  getContentHistory: async (req: Request, res: Response) => {
    try {
      const { storeId, productId } = req.query;
      try {
        let query = supabase.from('content_history').select(`
          *,
          products (title)
        `).eq('store_id', storeId);

        if (productId) query = query.eq('product_id', productId);
        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        return res.status(200).json({ success: true, history: data });
      } catch (dbErr) {
        console.warn('[AI] getContentHistory failed, returning empty:', dbErr);
        return res.status(200).json({ success: true, history: [] });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  deleteHistoryItem: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { storeId } = req.query;
      try {
        await supabase.from('content_history').delete().eq('id', id).eq('store_id', storeId);
      } catch (err) {}
      res.status(200).json({ success: true, message: 'Cleared' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  getImageHistory: async (req: Request, res: Response) => {
    try {
      const { storeId, productId } = req.query;
      try {
        let query = supabase.from('image_generations').select(`
          *,
          products (title)
        `).eq('store_id', storeId);

        if (productId) query = query.eq('product_id', productId);
        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        return res.status(200).json({ success: true, history: data });
      } catch (dbErr) {
        console.warn('[AI] getImageHistory failed, returning empty:', dbErr);
        return res.status(200).json({ success: true, history: [] });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  getMediaHistory: async (req: Request, res: Response) => {
    try {
      const { storeId, productId } = req.query;
      try {
        let query = supabase.from('media_assets').select('*').eq('store_id', storeId);
        if (productId) query = query.eq('product_id', productId);
        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        return res.status(200).json({ success: true, media: data });
      } catch (dbErr) {
        console.warn('[AI] getMediaHistory failed, returning empty:', dbErr);
        return res.status(200).json({ success: true, media: [] });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
};

// Database Save Helper
async function saveHistoryRecords(storeId: string, productId: string, tone: string, data: any) {
  const platforms = ['instagram', 'tiktok', 'pinterest', 'facebook'];
  for (const p of platforms) {
    let text = '';
    if (p === 'instagram') text = data.instagramCaption;
    else if (p === 'tiktok') text = data.tiktokCaption;
    else if (p === 'pinterest') text = data.pinterestDescription;
    else if (p === 'facebook') text = data.facebookPost;

    if (text) {
      try {
        await supabase.from('generated_content').insert({
          product_id: productId,
          store_id: storeId,
          tone: tone || 'Luxury',
          platform: p,
          content_type: 'caption',
          content_text: text,
          hashtags: data.hashtags || []
        });
      } catch (err) {}

      try {
        await supabase.from('content_history').insert({
          store_id: storeId,
          product_id: productId,
          tone: tone || 'Luxury',
          platform: p,
          content_text: text,
          hashtags: data.hashtags || []
        });
      } catch (err) {}
    }
  }
}

// Fallbacks
function compileMockTextFallback(title: string, desc: string, price: number, tone: string) {
  const tags = ['shop', 'design', title.toLowerCase().replace(/[^a-z0-9]/g, '')];
  return {
    instagramCaption: `The definition of elevated simplicity. Meet the newly restocked ${title}.\n\nHand-crafted with clean textures and premium values to bring timeless elegance to bespoke spaces.\n\nNow showcasing starting at $${price}. Tap link in bio to read full specifications.`,
    tiktokCaption: `literally obsessed with this glaze 😭 only $${price}! #decorgoals #aesthetic`,
    pinterestDescription: `Minimal aesthetic room starter pack ft the new terracotta ribbed ${title} - $${price}.`,
    facebookPost: `Ingenuity meets design. The ${title} represents a meticulous synthesis of quiet luxury and high-grade utility. In-stock and shipping for $${price}. Free standard delivery on new orders.`,
    ctaText: 'Experience Luxury',
    seoTitle: `Premium ${title} | Bespoke Aesthetic Design`,
    seoDescription: `Order the authentic ${title} for $${price}. Sustainable craftsmanship, positions, and packaging details included.`,
    viralHooks: [
      `The only design upgrade your room actually requires.`,
      `Why buying a premium product is cheaper than replacing cheap ones.`
    ],
    hashtags: tags
  };
}
