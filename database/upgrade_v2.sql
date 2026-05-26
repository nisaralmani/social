-- AI Social Media Content Engine - Version 2 Relational Schema Upgrades
-- Add support for content scoring, trend pattern detection, split-testing variants, telemetry, and project campaign tracking.

-- =========================================================================
-- 1. DETECTED TRENDS TABLE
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
-- 2. PRODUCT TREND MATCHES TABLE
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
-- 3. AB VARIANTS TABLE (For A/B split variant copy/script testing)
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
-- 4. PERFORMANCE TELEMETRY TABLE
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
