import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { supabase } from '../config/supabase';

const LOCAL_DB_PATH = path.join(__dirname, '../../shopify_sandbox_db.json');

// Helper to interact with local database sandbox
function getLocalDb() {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const data = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
      if (!data.social_accounts) data.social_accounts = [];
      if (!data.scheduled_posts) data.scheduled_posts = [];
      if (!data.published_posts) data.published_posts = [];
      if (!data.publishing_queue) data.publishing_queue = [];
      if (!data.publishing_logs) data.publishing_logs = [];
      if (!data.weekly_campaigns) data.weekly_campaigns = [];
      return data;
    }
  } catch (e) {
    console.error('Local DB read failed in socialController:', e);
  }
  return {
    stores: [],
    products: [],
    social_accounts: [],
    scheduled_posts: [],
    published_posts: [],
    publishing_queue: [],
    publishing_logs: [],
    weekly_campaigns: []
  };
}

function saveLocalDb(db: any) {
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  } catch (e) {
    console.error('Local DB write failed in socialController:', e);
  }
}

export const socialController = {
  // =========================================================================
  // 1. GET CONNECTED CHANNELS & OAUTH STATUS
  // =========================================================================
  getAccounts: async (req: Request, res: Response) => {
    try {
      try {
        const { data, error } = await supabase
          .from('social_accounts')
          .select('*')
          .order('connected_at', { ascending: false });
        if (error) throw error;
        return res.status(200).json({ success: true, accounts: data });
      } catch (dbErr) {
        const db = getLocalDb();
        return res.status(200).json({ success: true, accounts: db.social_accounts });
      }
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch connected social accounts', details: error.message });
    }
  },

  // =========================================================================
  // 2. CONNECT MOCK CHANNEL (OAUTH FLOW HANDSHAKE SIMULATION)
  // =========================================================================
  connectMockAccount: async (req: Request, res: Response) => {
    try {
      const { platform, accountName } = req.body;
      if (!platform || !accountName) {
        return res.status(400).json({ error: 'platform and accountName are required' });
      }

      const mockAvatarMap: Record<string, string> = {
        instagram: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
        tiktok: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
        pinterest: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop',
        twitter: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
        youtube: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop'
      };

      const newAccount = {
        id: `sa_${Math.random().toString(36).substring(2, 9)}`,
        store_id: '00000000-0000-0000-0000-000000000000',
        platform,
        account_name: accountName,
        avatar_url: mockAvatarMap[platform] || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop',
        access_token: `mock_tok_${Math.random().toString(36).substring(2, 15)}`,
        refresh_token: `mock_ref_${Math.random().toString(36).substring(2, 15)}`,
        scopes: [`${platform}_basic`, `${platform}_publish`],
        status: 'active',
        health_score: 99.8,
        connected_at: new Date().toISOString()
      };

      try {
        await supabase.from('social_accounts').insert(newAccount);
      } catch (e) {}

      const db = getLocalDb();
      db.social_accounts.push(newAccount);
      saveLocalDb(db);

      return res.status(200).json({ success: true, account: newAccount });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to connect mock account', details: error.message });
    }
  },

  // =========================================================================
  // 3. RETRIEVE INTEGRATED PUBLISHING CALENDAR & QUEUE
  // =========================================================================
  getQueue: async (req: Request, res: Response) => {
    try {
      try {
        const { data, error } = await supabase
          .from('scheduled_posts')
          .select('*')
          .order('scheduled_time', { ascending: true });
        if (error) throw error;
        return res.status(200).json({ success: true, posts: data });
      } catch (dbErr) {
        const db = getLocalDb();
        return res.status(200).json({ success: true, posts: db.scheduled_posts });
      }
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to retrieve scheduling queue', details: error.message });
    }
  },

  // =========================================================================
  // 4. ADD NEW PUBLISHING POST EVENT (SMART SCHEDULING ENGINE)
  // =========================================================================
  schedulePost: async (req: Request, res: Response) => {
    try {
      const { productId, videoProjectId, caption, targetPlatforms, scheduledTime, mediaUrl, status } = req.body;
      if (!caption || !targetPlatforms || targetPlatforms.length === 0 || !scheduledTime) {
        return res.status(400).json({ error: 'caption, targetPlatforms, and scheduledTime are required' });
      }

      // Dynamic AI adaptions per platform
      const platformCaptions: Record<string, string> = {};
      targetPlatforms.forEach((plat: string) => {
        if (plat === 'instagram') {
          platformCaptions[plat] = `${caption} ✨\n\n#fashion #style #trending #summerstyle`;
        } else if (plat === 'tiktok') {
          platformCaptions[plat] = `POV: ${caption.toLowerCase()} 😭 Stop scrolling! ⚡📦 #foryou #fyp #fashiontiktok #wfh`;
        } else if (plat === 'pinterest') {
          platformCaptions[plat] = `${caption} - styling guides & aesthetic home product catalogs.`;
        } else {
          platformCaptions[plat] = caption;
        }
      });

      const newPost = {
        id: `sp_${Math.random().toString(36).substring(2, 9)}`,
        store_id: '00000000-0000-0000-0000-000000000000',
        product_id: productId || null,
        video_project_id: videoProjectId || null,
        original_caption: caption,
        platform_captions: platformCaptions,
        media_url: mediaUrl || 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop',
        target_platforms: targetPlatforms,
        scheduled_time: new Date(scheduledTime).toISOString(),
        status: status || 'queued',
        ai_timing_score: parseFloat((90 + Math.random() * 9.5).toFixed(2)),
        created_at: new Date().toISOString()
      };

      try {
        await supabase.from('scheduled_posts').insert(newPost);
      } catch (err) {}

      const db = getLocalDb();
      db.scheduled_posts.push(newPost);
      saveLocalDb(db);

      return res.status(200).json({ success: true, post: newPost });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to schedule new publishing event', details: error.message });
    }
  },

  // =========================================================================
  // 5. APPROVE/DRAFT WORKFLOW TRANSITION
  // =========================================================================
  approvePost: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const db = getLocalDb();
      const post = db.scheduled_posts.find((p: any) => p.id === id);
      if (!post) {
        return res.status(404).json({ error: 'Scheduled post not found' });
      }

      post.status = 'queued';
      post.updated_at = new Date().toISOString();

      try {
        await supabase.from('scheduled_posts').update({ status: 'queued' }).eq('id', id);
      } catch (err) {}

      saveLocalDb(db);

      return res.status(200).json({ success: true, post });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to approve post', details: error.message });
    }
  },

  // =========================================================================
  // 6. AI CAPTION DYNAMIC ADAPTATION SERVICE
  // =========================================================================
  adaptCaption: async (req: Request, res: Response) => {
    try {
      const { caption, platform } = req.body;
      if (!caption || !platform) {
        return res.status(400).json({ error: 'caption and platform are required' });
      }

      let adapted = caption;
      if (platform === 'instagram') {
        adapted = `${caption} ✨\n\nInspired by editorial studio aesthetics. Shop bio catalog link now.\n\n#aesthetic #quietluxury #ootd #fashioninspo`;
      } else if (platform === 'tiktok') {
        adapted = `POV: You literally found the cheat-code of the season... 😭🔥\n\n"${caption}"\n\nTap visual below to grab before we go viral! ⚡ #fashionhack #musthaves #tiktokmademebuyit`;
      } else if (platform === 'pinterest') {
        adapted = `${caption} | Outfit inspiration boards, styling manuals, and architectural catalog lookbooks.`;
      } else if (platform === 'twitter') {
        adapted = `Stop wearing basic outfits this season. Clean form, bespoke fabrics. Link in bio: ${caption} ⚡`;
      } else if (platform === 'youtube') {
        adapted = `Satisfying apparel fit breakdown: ${caption} #shorts #outfittips #lifestyle`;
      }

      return res.status(200).json({ success: true, adaptedCaption: adapted });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to adapt caption', details: error.message });
    }
  },

  // =========================================================================
  // 7. REMOVE/CANCEL A POST
  // =========================================================================
  cancelPost: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      try {
        await supabase.from('scheduled_posts').delete().eq('id', id);
      } catch (err) {}

      const db = getLocalDb();
      const initialLength = db.scheduled_posts.length;
      db.scheduled_posts = db.scheduled_posts.filter((p: any) => p.id !== id);

      if (db.scheduled_posts.length === initialLength) {
        return res.status(404).json({ error: 'Scheduled post not found' });
      }

      saveLocalDb(db);

      return res.status(200).json({ success: true, message: 'Scheduled post cancelled successfully' });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to cancel scheduled post', details: error.message });
    }
  },

  // =========================================================================
  // 8. AUTO 7-DAY SCHEDULER ENGINE
  // =========================================================================
  generateWeeklyPlan: async (req: Request, res: Response) => {
    try {
      const { platforms, frequencyPerDay, durationDays, brandTone, goal, contentTypes } = req.body;
      if (!platforms || platforms.length === 0 || !frequencyPerDay) {
        return res.status(400).json({ error: 'platforms and frequencyPerDay are required' });
      }

      const totalDays = durationDays || 7;
      const db = getLocalDb();

      // Ensure catalog has products
      const availableProducts = db.products.length > 0 ? db.products : [
        { id: 'mock_1', title: 'Aura Silk Backless Mini Dress', price: 89.00, product_url: 'https://sandbox-lifestyle.myshopify.com/products/silk-dress' },
        { id: 'mock_2', title: 'Matte Ceramic Sculptural Vase', price: 65.00, product_url: 'https://sandbox-lifestyle.myshopify.com/products/ceramic-vase' },
        { id: 'mock_3', title: 'Zen Adjustable Leather Lounge Chair', price: 299.00, product_url: 'https://sandbox-lifestyle.myshopify.com/products/lounge-chair' }
      ];

      const generatedPlan: any[] = [];
      const now = new Date();

      // Dynamic spacing hours matching peak window multiplier indexes
      const timeSlotsMap: Record<number, string[]> = {
        1: ['18:30'],
        2: ['11:15', '18:30'],
        3: ['10:00', '14:30', '19:45'],
        4: ['09:15', '12:00', '16:30', '20:15'],
        5: ['08:00', '11:00', '14:00', '17:30', '21:00']
      };

      const selectedSlots = timeSlotsMap[frequencyPerDay] || ['18:30'];

      const mockAssets = [
        'https://cdn.shopify.com/s/files/1/0572/1391/1111/files/square-neck-sleeveless-low-cut-sling-backless-criss-mini-dress-159.webp?v=1735143598',
        'https://cdn.shopify.com/s/files/1/0572/1391/1111/files/elegant-off-shoulder-solid-color-long-sleeve-party-mini-dress-black-s-257.webp?v=1735143496',
        'https://cdn.shopify.com/s/files/1/0572/1391/1111/files/lace-floral-see-through-irregular-hem-long-flare-mini-dress-175.webp?v=1735143458'
      ];

      const typesList = contentTypes && contentTypes.length > 0 
        ? contentTypes 
        : ['AI Reels', 'UGC style ad', 'Satisfying ASMR unboxing', ' luxury catwalk walk'];

      let productCursor = 0;
      let assetCursor = 0;

      // Iteratively build each day's campaign structure
      for (let dayOffset = 0; dayOffset < totalDays; dayOffset++) {
        const publishDate = new Date(now);
        publishDate.setDate(now.getDate() + dayOffset);
        const dayStr = publishDate.toLocaleDateString('en-US', { weekday: 'long' });

        selectedSlots.forEach((slotTime: string, slotIdx: number) => {
          // Smart Product Rotation
          const product = availableProducts[productCursor % availableProducts.length];
          productCursor++;

          // Select platform & dynamic visual layouts
          const platform = platforms[slotIdx % platforms.length];
          const contentType = typesList[(dayOffset + slotIdx) % typesList.length];
          const mediaUrl = mockAssets[assetCursor % mockAssets.length];
          assetCursor++;

          // Build custom caption adapted per brand style
          let rawCaption = `Aesthetically presenting the architectural details behind our premium ${product.title}. Crafted for modern sensibilities.`;
          if (brandTone === 'Gen-Z') {
            rawCaption = `No because literally nobody is talking about how aesthetic this ${product.title} actually looks. A absolute styling cheat code.`;
          } else if (brandTone === 'Luxury') {
            rawCaption = `Bespoke tailoring, minimalist profiles, and exquisite materials defines the signature ${product.title}. Available now.`;
          }

          // Build platform captions adaptation
          const platformCaptions: Record<string, string> = {};
          platforms.forEach((plat: string) => {
            if (plat === 'instagram') {
              platformCaptions[plat] = `${rawCaption} ✨ #quietluxury #aesthetic #fashioninspo`;
            } else if (plat === 'tiktok') {
              platformCaptions[plat] = `POV: styling the satisfying ${product.title.toLowerCase()}... 😭📦 #tiktokmademebuyit #wfhsetup`;
            } else {
              platformCaptions[plat] = `${rawCaption} Shop now: ${product.product_url}`;
            }
          });

          // Composite post
          const post = {
            id: `sp_weekly_${Math.random().toString(36).substring(2, 9)}`,
            store_id: '00000000-0000-0000-0000-000000000000',
            product_id: product.id,
            original_caption: rawCaption,
            platform_captions: platformCaptions,
            media_url: mediaUrl,
            target_platforms: [platform],
            scheduled_time: `${publishDate.toISOString().split('T')[0]}T${slotTime}:00`,
            status: 'queued',
            ai_timing_score: parseFloat((92 + Math.random() * 7.5).toFixed(2)),
            content_type: contentType,
            day_name: dayStr,
            predicted_ctr: parseFloat((3.5 + Math.random() * 8.2).toFixed(2))
          };

          generatedPlan.push(post);
        });
      }

      // Overwrite the current active queues in Sandbox to simulate immediate success
      db.scheduled_posts = db.scheduled_posts.filter((p: any) => !p.id.startsWith('sp_weekly_'));
      db.scheduled_posts.push(...generatedPlan);
      
      db.weekly_campaigns.push({
        id: `wc_${Math.random().toString(36).substring(2, 9)}`,
        store_id: '00000000-0000-0000-0000-000000000000',
        campaign_name: `Automated ${brandTone} ${goal} Plan`,
        frequency_per_day: frequencyPerDay,
        duration_days: totalDays,
        brand_tone: brandTone,
        goal: goal,
        created_at: new Date().toISOString()
      });

      saveLocalDb(db);

      return res.status(200).json({
        success: true,
        plan: generatedPlan,
        message: `Successfully generated ${generatedPlan.length} optimized publishing entries over ${totalDays} days.`
      });

    } catch (error: any) {
      res.status(500).json({ error: 'Failed to generate weekly plan', details: error.message });
    }
  }
};
