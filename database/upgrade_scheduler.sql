-- =========================================================================
-- AI Smart Campaign Scheduler Tables
-- =========================================================================

CREATE TABLE IF NOT EXISTS weekly_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    campaign_name VARCHAR(255) NOT NULL,
    frequency_per_day INTEGER NOT NULL DEFAULT 2,
    duration_days INTEGER NOT NULL DEFAULT 7,
    brand_tone VARCHAR(50) NOT NULL DEFAULT 'Casual',
    goal VARCHAR(100) NOT NULL DEFAULT 'Conversions',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS posting_windows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform VARCHAR(50) NOT NULL,
    day_of_week INTEGER NOT NULL, -- 0 (Sunday) to 6 (Saturday)
    peak_hour TIME NOT NULL,
    engagement_multiplier NUMERIC(3, 2) NOT NULL DEFAULT 1.00
);

-- Pre-populate peak posting hours heuristics
INSERT INTO posting_windows (platform, day_of_week, peak_hour, engagement_multiplier) VALUES
('instagram', 1, '10:15:00', 1.25),
('instagram', 1, '18:30:00', 1.45),
('instagram', 3, '18:30:00', 1.50),
('tiktok', 1, '12:00:00', 1.30),
('tiktok', 1, '19:45:00', 1.65),
('tiktok', 4, '19:45:00', 1.70),
('pinterest', 0, '15:00:00', 1.20),
('pinterest', 6, '20:00:00', 1.35)
ON CONFLICT DO NOTHING;
