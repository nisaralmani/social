-- =========================================================================
-- Version 3.0: Social Media Auto Posting & Smart Scheduling Schema
-- =========================================================================

CREATE TYPE social_platform_t AS ENUM ('instagram', 'facebook', 'tiktok', 'pinterest', 'twitter', 'youtube', 'linkedin');
CREATE TYPE account_status_t AS ENUM ('active', 'expired', 'error');
CREATE TYPE scheduled_post_status_t AS ENUM ('draft', 'pending_approval', 'queued', 'published', 'failed');
CREATE TYPE queue_item_status_t AS ENUM ('pending', 'processing', 'success', 'failed');

-- 1. Social Accounts Connectivity
CREATE TABLE IF NOT EXISTS social_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    platform social_platform_t NOT NULL,
    account_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    scopes TEXT[],
    status account_status_t NOT NULL DEFAULT 'active',
    health_score NUMERIC(5, 2) NOT NULL DEFAULT 98.50,
    connected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Smart Scheduled & Dynamic Posts
CREATE TABLE IF NOT EXISTS scheduled_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    video_project_id UUID, -- References video projects if attached
    original_caption TEXT NOT NULL,
    platform_captions JSONB DEFAULT '{}'::jsonb, -- Custom tailored text per platform
    media_url TEXT,
    target_platforms TEXT[] NOT NULL DEFAULT '{}',
    scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status scheduled_post_status_t NOT NULL DEFAULT 'queued',
    ai_timing_score NUMERIC(5, 2) DEFAULT 95.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Asynchronous Publishing Queue Workers
CREATE TABLE IF NOT EXISTS publishing_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES scheduled_posts(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    status queue_item_status_t NOT NULL DEFAULT 'pending',
    retry_count INTEGER NOT NULL DEFAULT 0,
    max_retries INTEGER NOT NULL DEFAULT 3,
    last_error TEXT,
    next_attempt_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Analytical Published Posts Tracker
CREATE TABLE IF NOT EXISTS published_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES scheduled_posts(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    external_post_id VARCHAR(255) NOT NULL,
    external_url TEXT NOT NULL,
    impressions INTEGER NOT NULL DEFAULT 0,
    clicks INTEGER NOT NULL DEFAULT 0,
    engagement INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Detailed Automated Auditing Logs
CREATE TABLE IF NOT EXISTS publishing_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    post_id UUID REFERENCES scheduled_posts(id) ON DELETE SET NULL,
    action_type VARCHAR(100) NOT NULL, -- 'auth_connect', 'auto_schedule', 'publish_attempt', 'retry'
    platform VARCHAR(50),
    log_level VARCHAR(20) NOT NULL DEFAULT 'info',
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create optimization indexes
CREATE INDEX IF NOT EXISTS idx_social_accounts_store ON social_accounts(store_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_time ON scheduled_posts(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_publishing_queue_attempt ON publishing_queue(next_attempt_at, status);
