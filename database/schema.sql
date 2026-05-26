-- AI Social Media Content Engine - PostgreSQL/Supabase Relational Schema Definitions

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. STORES TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.stores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shopify_domain VARCHAR(255) UNIQUE NOT NULL,
    store_name VARCHAR(255),
    email VARCHAR(255),
    status VARCHAR(50) DEFAULT 'connected',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 2. SHOPIFY TOKENS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.shopify_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE UNIQUE NOT NULL,
    access_token VARCHAR(512) NOT NULL,
    refresh_token VARCHAR(512),
    expires_in INTEGER,
    expires_at TIMESTAMP WITH TIME ZONE,
    scopes TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 3. PRODUCTS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    shopify_product_id VARCHAR(255) NOT NULL,
    title VARCHAR(512) NOT NULL,
    description TEXT,
    handle VARCHAR(255),
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    compare_at_price DECIMAL(10, 2),
    currency VARCHAR(10) DEFAULT 'USD',
    inventory_quantity INTEGER DEFAULT 0,
    product_url TEXT,
    status VARCHAR(50) DEFAULT 'active',
    synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(store_id, shopify_product_id)
);

-- =========================================================================
-- 4. COLLECTIONS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    shopify_collection_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    handle VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(store_id, shopify_collection_id)
);

-- =========================================================================
-- 5. PRODUCTS_COLLECTIONS (JOIN TABLE)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.products_collections (
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    collection_id UUID REFERENCES public.collections(id) ON DELETE CASCADE NOT NULL,
    PRIMARY KEY (product_id, collection_id)
);

-- =========================================================================
-- 6. PRODUCT IMAGES TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    shopify_image_id VARCHAR(255),
    image_url TEXT NOT NULL,
    position INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 7. BRAND SETTINGS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.brand_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE UNIQUE NOT NULL,
    brand_colors JSONB DEFAULT '{"primary": "#0F172A", "secondary": "#6366F1", "accent": "#EC4899"}'::jsonb,
    brand_tone VARCHAR(50) DEFAULT 'Luxury',
    target_audience TEXT,
    writing_style VARCHAR(100),
    cta_style VARCHAR(100),
    preferred_platforms JSONB DEFAULT '["instagram", "tiktok"]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 8. PROMPT TEMPLATES TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.prompt_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    system_prompt TEXT NOT NULL,
    user_prompt TEXT NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 9. GENERATED CONTENT TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.generated_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    tone VARCHAR(50) NOT NULL,
    platform VARCHAR(50) NOT NULL,
    content_type VARCHAR(50) NOT NULL,
    content_text TEXT NOT NULL,
    hashtags JSONB DEFAULT '[]'::jsonb,
    prompt_used TEXT,
    performance_rating INTEGER CHECK (performance_rating BETWEEN 1 AND 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 10. CONTENT HISTORY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.content_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    prompt_id UUID REFERENCES public.prompt_templates(id) ON DELETE SET NULL,
    tone VARCHAR(50) NOT NULL,
    platform VARCHAR(50) NOT NULL,
    content_text TEXT NOT NULL,
    hashtags JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 11. MEDIA ASSETS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    media_type VARCHAR(50) NOT NULL,
    asset_url TEXT NOT NULL,
    prompt_used TEXT NOT NULL,
    platform VARCHAR(50) DEFAULT 'all',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 12. IMAGE GENERATIONS LOG TABLE (Normalized Creative Tracking)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.image_generations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    style VARCHAR(50) NOT NULL,
    format VARCHAR(50) NOT NULL,
    prompt_text TEXT NOT NULL,
    image_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- CREATING AUTO MODIFICATION COLUMN TRIGGERS
-- =========================================================================
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_stores_modtime BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_shopify_tokens_modtime BEFORE UPDATE ON public.shopify_tokens FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_products_modtime BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_collections_modtime BEFORE UPDATE ON public.collections FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_brand_settings_modtime BEFORE UPDATE ON public.brand_settings FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

-- =========================================================================
-- 13. VIDEO SCRIPTS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.video_scripts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    hook_text TEXT NOT NULL,
    storyboard JSONB NOT NULL,
    cta_text VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 14. VIDEO GENERATIONS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.video_generations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    script_id UUID REFERENCES public.video_scripts(id) ON DELETE SET NULL,
    video_url TEXT NOT NULL,
    video_type VARCHAR(50) NOT NULL,
    engine VARCHAR(50) NOT NULL,
    duration INTEGER DEFAULT 15,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 15. RENDERING JOBS QUEUE TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.rendering_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    script_id UUID REFERENCES public.video_scripts(id) ON DELETE CASCADE NOT NULL,
    status VARCHAR(50) DEFAULT 'queued',
    progress INTEGER DEFAULT 0,
    engine VARCHAR(50) NOT NULL,
    video_type VARCHAR(50) NOT NULL,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_video_scripts_modtime BEFORE UPDATE ON public.video_scripts FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_rendering_jobs_modtime BEFORE UPDATE ON public.rendering_jobs FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

-- =========================================================================
-- 16. INDEXES FOR PERFORMANCE OPTIMIZATION (SaaS Join Accelerations)
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_shopify_tokens_store_id ON public.shopify_tokens(store_id);
CREATE INDEX IF NOT EXISTS idx_products_store_id ON public.products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_shopify_product_id ON public.products(shopify_product_id);
CREATE INDEX IF NOT EXISTS idx_collections_store_id ON public.collections(store_id);
CREATE INDEX IF NOT EXISTS idx_collections_shopify_collection_id ON public.collections(shopify_collection_id);
CREATE INDEX IF NOT EXISTS idx_products_collections_product_id ON public.products_collections(product_id);
CREATE INDEX IF NOT EXISTS idx_products_collections_collection_id ON public.products_collections(collection_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_brand_settings_store_id ON public.brand_settings(store_id);
CREATE INDEX IF NOT EXISTS idx_prompt_templates_store_id ON public.prompt_templates(store_id);
CREATE INDEX IF NOT EXISTS idx_generated_content_product_id ON public.generated_content(product_id);
CREATE INDEX IF NOT EXISTS idx_generated_content_store_id ON public.generated_content(store_id);
CREATE INDEX IF NOT EXISTS idx_content_history_store_id ON public.content_history(store_id);
CREATE INDEX IF NOT EXISTS idx_content_history_product_id ON public.content_history(product_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_store_id ON public.media_assets(store_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_product_id ON public.media_assets(product_id);
CREATE INDEX IF NOT EXISTS idx_image_generations_store_id ON public.image_generations(store_id);
CREATE INDEX IF NOT EXISTS idx_image_generations_product_id ON public.image_generations(product_id);
CREATE INDEX IF NOT EXISTS idx_video_scripts_store_id ON public.video_scripts(store_id);
CREATE INDEX IF NOT EXISTS idx_video_scripts_product_id ON public.video_scripts(product_id);
CREATE INDEX IF NOT EXISTS idx_video_generations_store_id ON public.video_generations(store_id);
CREATE INDEX IF NOT EXISTS idx_video_generations_product_id ON public.video_generations(product_id);
CREATE INDEX IF NOT EXISTS idx_rendering_jobs_store_id ON public.rendering_jobs(store_id);
CREATE INDEX IF NOT EXISTS idx_rendering_jobs_product_id ON public.rendering_jobs(product_id);

-- Indexes for status and price to optimize filter queries
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);

-- =========================================================================
-- 17. VIDEO PROJECTS TABLE (UGC Campaign Editor Settings)
-- =========================================================================
-- =========================================================================
-- 17. VIDEO PROJECTS TABLE (UGC Campaign Editor Settings)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.video_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    aspect_ratio VARCHAR(50) DEFAULT '9:16',
    creator_avatar VARCHAR(100) DEFAULT 'default',
    voiceover_tone VARCHAR(100) DEFAULT 'casual',
    subtitle_style VARCHAR(100) DEFAULT 'tiktok',
    music_track VARCHAR(100) DEFAULT 'lofi',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_video_projects_store_id ON public.video_projects(store_id);
CREATE INDEX IF NOT EXISTS idx_video_projects_product_id ON public.video_projects(product_id);

-- =========================================================================
-- 18. DETECTED TRENDS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.detected_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform VARCHAR(50) NOT NULL,
    trend_name VARCHAR(255) NOT NULL,
    aesthetic_type VARCHAR(100),
    sound_track VARCHAR(255),
    virality_score DECIMAL(5, 2) DEFAULT 0.00,
    growth_rate DECIMAL(5, 2) DEFAULT 0.00,
    description TEXT,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 19. PRODUCT TREND MATCHES TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.product_trend_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    trend_id UUID REFERENCES public.detected_trends(id) ON DELETE CASCADE NOT NULL,
    match_score DECIMAL(5, 2) DEFAULT 0.00,
    fit_rationale TEXT,
    recommended_hook TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 20. AB VARIANTS TABLE (For A/B split variant copy/script testing)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.ab_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    original_content_id UUID REFERENCES public.generated_content(id) ON DELETE SET NULL,
    variant_name VARCHAR(50) NOT NULL, -- e.g., 'Variant A', 'Variant B'
    content_text TEXT NOT NULL,
    hook_text TEXT,
    platform VARCHAR(50) NOT NULL,
    predicted_ctr DECIMAL(5, 2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 21. PERFORMANCE TELEMETRY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.performance_telemetry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE NOT NULL,
    variant_id UUID REFERENCES public.ab_variants(id) ON DELETE CASCADE,
    content_id UUID REFERENCES public.generated_content(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    ctr DECIMAL(5, 2) GENERATED ALWAYS AS (
        CASE WHEN impressions > 0 THEN (clicks::decimal / impressions::decimal) * 100.00 ELSE 0.00 END
    ) STORED,
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_detected_trends_platform ON public.detected_trends(platform);
CREATE INDEX IF NOT EXISTS idx_product_trend_matches_product ON public.product_trend_matches(product_id);
CREATE INDEX IF NOT EXISTS idx_product_trend_matches_trend ON public.product_trend_matches(trend_id);
CREATE INDEX IF NOT EXISTS idx_ab_variants_product_id ON public.ab_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_ab_variants_original_content_id ON public.ab_variants(original_content_id);
CREATE INDEX IF NOT EXISTS idx_performance_telemetry_variant_id ON public.performance_telemetry(variant_id);
CREATE INDEX IF NOT EXISTS idx_performance_telemetry_content_id ON public.performance_telemetry(content_id);


