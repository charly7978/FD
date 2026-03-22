/*
  # Complete Schema Redesign v2 - Production-Ready Vehicle Marketplace

  ## Overview
  Transforms the MVP schema into a production-grade system with:
  - Proper vehicle hierarchy (brand > model > trim)
  - Rich listing attributes (transmission, fuel, traction, currency, seller type)
  - Price history tracking
  - Listing lifecycle events
  - Market snapshots with percentiles
  - Deduplication groups
  - Multi-layer scoring
  - User profiles, watchlists, saved searches
  - Ingestion run tracking and audit logs
  - Seller entity tracking
  - Manual review queue

  ## Security
  - RLS enabled on ALL new tables
  - System tables (ingestion, scoring, market) restricted to service_role only
  - User tables restricted to authenticated owner
  - Read-only public access only where appropriate

  ## Tables Modified
  - vehicle_models: add transmission, fuel_type, engine, traction, body_type, doors
  - listings: add 20+ columns for enrichment, lifecycle, currency, seller, quality

  ## New Tables
  - listing_price_history
  - listing_events
  - market_snapshots
  - dedupe_groups
  - seller_entities
  - ingestion_runs
  - scoring_runs
  - user_profiles
  - user_watchlists
  - saved_searches
  - manual_review_queue
*/

-- ============================================================
-- 1. ENRICH vehicle_models with trim-level attributes
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='transmission') THEN
    ALTER TABLE vehicle_models ADD COLUMN transmission text DEFAULT 'unknown';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='fuel_type') THEN
    ALTER TABLE vehicle_models ADD COLUMN fuel_type text DEFAULT 'unknown';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='engine') THEN
    ALTER TABLE vehicle_models ADD COLUMN engine text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='traction') THEN
    ALTER TABLE vehicle_models ADD COLUMN traction text DEFAULT 'unknown';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='body_type') THEN
    ALTER TABLE vehicle_models ADD COLUMN body_type text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='doors') THEN
    ALTER TABLE vehicle_models ADD COLUMN doors integer DEFAULT 4;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vehicle_models' AND column_name='trim_name') THEN
    ALTER TABLE vehicle_models ADD COLUMN trim_name text DEFAULT '';
  END IF;
END $$;

-- ============================================================
-- 2. ENRICH listings with production-grade columns
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='transmission') THEN
    ALTER TABLE listings ADD COLUMN transmission text DEFAULT 'unknown';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='fuel_type') THEN
    ALTER TABLE listings ADD COLUMN fuel_type text DEFAULT 'unknown';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='traction') THEN
    ALTER TABLE listings ADD COLUMN traction text DEFAULT 'unknown';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='engine') THEN
    ALTER TABLE listings ADD COLUMN engine text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='trim_name') THEN
    ALTER TABLE listings ADD COLUMN trim_name text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='body_type') THEN
    ALTER TABLE listings ADD COLUMN body_type text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='doors') THEN
    ALTER TABLE listings ADD COLUMN doors integer DEFAULT 4;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='seller_type') THEN
    ALTER TABLE listings ADD COLUMN seller_type text DEFAULT 'particular';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='seller_name') THEN
    ALTER TABLE listings ADD COLUMN seller_name text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='seller_entity_id') THEN
    ALTER TABLE listings ADD COLUMN seller_entity_id uuid;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='currency') THEN
    ALTER TABLE listings ADD COLUMN currency text DEFAULT 'ARS';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='original_price') THEN
    ALTER TABLE listings ADD COLUMN original_price numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='normalized_price_ars') THEN
    ALTER TABLE listings ADD COLUMN normalized_price_ars numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='fx_rate_used') THEN
    ALTER TABLE listings ADD COLUMN fx_rate_used numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='fx_timestamp') THEN
    ALTER TABLE listings ADD COLUMN fx_timestamp timestamptz;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='province') THEN
    ALTER TABLE listings ADD COLUMN province text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='city') THEN
    ALTER TABLE listings ADD COLUMN city text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='external_id') THEN
    ALTER TABLE listings ADD COLUMN external_id text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='canonical_url') THEN
    ALTER TABLE listings ADD COLUMN canonical_url text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='content_hash') THEN
    ALTER TABLE listings ADD COLUMN content_hash text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='image_hash') THEN
    ALTER TABLE listings ADD COLUMN image_hash text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='parse_confidence') THEN
    ALTER TABLE listings ADD COLUMN parse_confidence numeric DEFAULT 1.0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='data_quality_score') THEN
    ALTER TABLE listings ADD COLUMN data_quality_score numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='published_at_source') THEN
    ALTER TABLE listings ADD COLUMN published_at_source timestamptz;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='last_seen_at') THEN
    ALTER TABLE listings ADD COLUMN last_seen_at timestamptz DEFAULT now();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='inactive_at') THEN
    ALTER TABLE listings ADD COLUMN inactive_at timestamptz;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='dedupe_group_id') THEN
    ALTER TABLE listings ADD COLUMN dedupe_group_id uuid;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='ingestion_run_id') THEN
    ALTER TABLE listings ADD COLUMN ingestion_run_id uuid;
  END IF;

  -- Multi-layer scoring columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='market_fit_score') THEN
    ALTER TABLE listings ADD COLUMN market_fit_score numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='listing_quality_score') THEN
    ALTER TABLE listings ADD COLUMN listing_quality_score numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='seller_risk_score') THEN
    ALTER TABLE listings ADD COLUMN seller_risk_score numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='freshness_score') THEN
    ALTER TABLE listings ADD COLUMN freshness_score numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='confidence_score') THEN
    ALTER TABLE listings ADD COLUMN confidence_score numeric DEFAULT 0;
  END IF;
END $$;

-- ============================================================
-- 3. LISTING PRICE HISTORY
-- ============================================================

CREATE TABLE IF NOT EXISTS listing_price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  price numeric NOT NULL CHECK (price > 0),
  currency text NOT NULL DEFAULT 'ARS',
  normalized_price_ars numeric NOT NULL DEFAULT 0,
  detected_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE listing_price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages price history"
  ON listing_price_history FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users read price history"
  ON listing_price_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anon users read price history"
  ON listing_price_history FOR SELECT
  TO anon
  USING (true);

-- ============================================================
-- 4. LISTING EVENTS (lifecycle tracking)
-- ============================================================

CREATE TABLE IF NOT EXISTS listing_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  old_value text DEFAULT '',
  new_value text DEFAULT '',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE listing_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages listing events"
  ON listing_events FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users read listing events"
  ON listing_events FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anon users read listing events"
  ON listing_events FOR SELECT
  TO anon
  USING (true);

-- ============================================================
-- 5. MARKET SNAPSHOTS (replaces static market_prices over time)
-- ============================================================

CREATE TABLE IF NOT EXISTS market_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_model_id uuid REFERENCES vehicle_models(id) ON DELETE CASCADE,
  year integer NOT NULL,
  transmission text DEFAULT 'all',
  fuel_type text DEFAULT 'all',
  traction text DEFAULT 'all',
  province text DEFAULT 'all',
  km_bucket text DEFAULT 'all',
  sample_count integer NOT NULL DEFAULT 0,
  median_price numeric NOT NULL DEFAULT 0,
  p10_price numeric NOT NULL DEFAULT 0,
  p25_price numeric NOT NULL DEFAULT 0,
  p50_price numeric NOT NULL DEFAULT 0,
  p75_price numeric NOT NULL DEFAULT 0,
  p90_price numeric NOT NULL DEFAULT 0,
  std_dev numeric NOT NULL DEFAULT 0,
  outliers_excluded integer NOT NULL DEFAULT 0,
  snapshot_date date NOT NULL DEFAULT CURRENT_DATE,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE market_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages market snapshots"
  ON market_snapshots FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users read market snapshots"
  ON market_snapshots FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anon users read market snapshots"
  ON market_snapshots FOR SELECT
  TO anon
  USING (true);

-- ============================================================
-- 6. DEDUPE GROUPS
-- ============================================================

CREATE TABLE IF NOT EXISTS dedupe_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survivor_listing_id uuid REFERENCES listings(id),
  confidence numeric NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  match_reason text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE dedupe_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages dedupe groups"
  ON dedupe_groups FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users read dedupe groups"
  ON dedupe_groups FOR SELECT
  TO authenticated
  USING (true);

-- ============================================================
-- 7. SELLER ENTITIES
-- ============================================================

CREATE TABLE IF NOT EXISTS seller_entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  phone_hash text DEFAULT '',
  seller_type text NOT NULL DEFAULT 'particular',
  source text NOT NULL DEFAULT '',
  listing_count integer NOT NULL DEFAULT 0,
  avg_price_accuracy numeric DEFAULT 0,
  trust_score numeric DEFAULT 50,
  flagged boolean NOT NULL DEFAULT false,
  flag_reason text DEFAULT '',
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE seller_entities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages seller entities"
  ON seller_entities FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users read seller entities"
  ON seller_entities FOR SELECT
  TO authenticated
  USING (true);

-- ============================================================
-- 8. INGESTION RUNS
-- ============================================================

CREATE TABLE IF NOT EXISTS ingestion_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  status text NOT NULL DEFAULT 'running',
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  listings_found integer NOT NULL DEFAULT 0,
  listings_new integer NOT NULL DEFAULT 0,
  listings_updated integer NOT NULL DEFAULT 0,
  listings_deduped integer NOT NULL DEFAULT 0,
  listings_errors integer NOT NULL DEFAULT 0,
  error_details jsonb DEFAULT '[]'::jsonb,
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE ingestion_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages ingestion runs"
  ON ingestion_runs FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- 9. SCORING RUNS
-- ============================================================

CREATE TABLE IF NOT EXISTS scoring_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trigger_type text NOT NULL DEFAULT 'manual',
  status text NOT NULL DEFAULT 'running',
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  listings_scored integer NOT NULL DEFAULT 0,
  avg_score numeric DEFAULT 0,
  opportunities_found integer NOT NULL DEFAULT 0,
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE scoring_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages scoring runs"
  ON scoring_runs FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- 10. USER PROFILES
-- ============================================================

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  preferred_brands text[] DEFAULT '{}',
  preferred_categories text[] DEFAULT '{}',
  budget_min numeric DEFAULT 0,
  budget_max numeric DEFAULT 0,
  preferred_provinces text[] DEFAULT '{}',
  notification_email boolean NOT NULL DEFAULT true,
  notification_push boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- 11. USER WATCHLISTS
-- ============================================================

CREATE TABLE IF NOT EXISTS user_watchlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

ALTER TABLE user_watchlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own watchlist"
  ON user_watchlists FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own watchlist"
  ON user_watchlists FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own watchlist"
  ON user_watchlists FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- 12. SAVED SEARCHES
-- ============================================================

CREATE TABLE IF NOT EXISTS saved_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  notify_on_match boolean NOT NULL DEFAULT true,
  last_matched_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own saved searches"
  ON saved_searches FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own saved searches"
  ON saved_searches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own saved searches"
  ON saved_searches FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own saved searches"
  ON saved_searches FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- 13. MANUAL REVIEW QUEUE
-- ============================================================

CREATE TABLE IF NOT EXISTS manual_review_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE,
  reason text NOT NULL DEFAULT '',
  priority text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'pending',
  reviewer_notes text DEFAULT '',
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE manual_review_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages review queue"
  ON manual_review_queue FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- 14. INDEXES for performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_brand_model ON listings(vehicle_model_id, year);
CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price);
CREATE INDEX IF NOT EXISTS idx_listings_province ON listings(province);
CREATE INDEX IF NOT EXISTS idx_listings_opportunity ON listings(is_opportunity, opportunity_score DESC);
CREATE INDEX IF NOT EXISTS idx_listings_external_id ON listings(source, external_id) WHERE external_id != '';
CREATE INDEX IF NOT EXISTS idx_listings_canonical_url ON listings(canonical_url) WHERE canonical_url != '';
CREATE INDEX IF NOT EXISTS idx_listings_content_hash ON listings(content_hash) WHERE content_hash != '';
CREATE INDEX IF NOT EXISTS idx_listings_last_seen ON listings(last_seen_at);
CREATE INDEX IF NOT EXISTS idx_listings_dedupe_group ON listings(dedupe_group_id) WHERE dedupe_group_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_listings_seller_entity ON listings(seller_entity_id) WHERE seller_entity_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_price_history_listing ON listing_price_history(listing_id, detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_listing_events_listing ON listing_events(listing_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_snapshots_lookup ON market_snapshots(vehicle_model_id, year, snapshot_date DESC);
CREATE INDEX IF NOT EXISTS idx_market_snapshots_date ON market_snapshots(snapshot_date DESC);

CREATE INDEX IF NOT EXISTS idx_watchlists_user ON user_watchlists(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_searches_user ON saved_searches(user_id);
CREATE INDEX IF NOT EXISTS idx_review_queue_status ON manual_review_queue(status, priority);
CREATE INDEX IF NOT EXISTS idx_ingestion_runs_status ON ingestion_runs(status, started_at DESC);

-- ============================================================
-- 15. CONSTRAINTS for data quality
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listings_price_positive') THEN
    ALTER TABLE listings ADD CONSTRAINT listings_price_positive CHECK (price > 0);
  END IF;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listings_km_non_negative') THEN
    ALTER TABLE listings ADD CONSTRAINT listings_km_non_negative CHECK (kilometers >= 0);
  END IF;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listings_year_reasonable') THEN
    ALTER TABLE listings ADD CONSTRAINT listings_year_reasonable CHECK (year >= 1990 AND year <= 2030);
  END IF;
EXCEPTION WHEN others THEN NULL;
END $$;

-- ============================================================
-- 16. TIGHTEN RLS on existing system tables
-- Drop overly permissive write policies on system tables
-- ============================================================

DO $$
BEGIN
  -- Remove write access for authenticated/anon on vehicle_models
  DROP POLICY IF EXISTS "Allow read vehicle_models" ON vehicle_models;
  DROP POLICY IF EXISTS "Allow insert vehicle_models" ON vehicle_models;
  DROP POLICY IF EXISTS "Allow update vehicle_models" ON vehicle_models;

  -- Remove write access for authenticated/anon on market_prices
  DROP POLICY IF EXISTS "Allow read market_prices" ON market_prices;
  DROP POLICY IF EXISTS "Allow insert market_prices" ON market_prices;
  DROP POLICY IF EXISTS "Allow update market_prices" ON market_prices;

  -- Remove all existing listing policies
  DROP POLICY IF EXISTS "Allow read listings" ON listings;
  DROP POLICY IF EXISTS "Allow insert listings" ON listings;
  DROP POLICY IF EXISTS "Allow update listings" ON listings;

  -- Remove existing notification policies
  DROP POLICY IF EXISTS "Allow read notifications" ON notifications;
  DROP POLICY IF EXISTS "Allow insert notifications" ON notifications;
  DROP POLICY IF EXISTS "Allow update notifications" ON notifications;

  -- Remove existing user_alerts policies
  DROP POLICY IF EXISTS "Allow read user_alerts" ON user_alerts;
  DROP POLICY IF EXISTS "Allow insert user_alerts" ON user_alerts;
  DROP POLICY IF EXISTS "Allow update user_alerts" ON user_alerts;
  DROP POLICY IF EXISTS "Allow delete user_alerts" ON user_alerts;
END $$;

-- vehicle_models: read-only for public, write for service_role
CREATE POLICY "Service role manages vehicle models"
  ON vehicle_models FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can read vehicle models"
  ON vehicle_models FOR SELECT
  TO anon, authenticated
  USING (true);

-- market_prices: read-only for public, write for service_role
CREATE POLICY "Service role manages market prices"
  ON market_prices FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can read market prices"
  ON market_prices FOR SELECT
  TO anon, authenticated
  USING (true);

-- listings: read for public, write only via service_role (ingestion pipeline)
CREATE POLICY "Service role manages listings"
  ON listings FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can read active listings"
  ON listings FOR SELECT
  TO anon, authenticated
  USING (status = 'activo' OR status = 'active');

-- notifications: only accessible to owner
CREATE POLICY "Service role manages notifications"
  ON notifications FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- user_alerts: only accessible to owner
CREATE POLICY "Users read own alerts"
  ON user_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own alerts"
  ON user_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own alerts"
  ON user_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own alerts"
  ON user_alerts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- 17. REPLACE the scoring trigger with multi-layer version
-- ============================================================

CREATE OR REPLACE FUNCTION calculate_multilayer_score()
RETURNS trigger AS $$
DECLARE
  v_market_avg numeric;
  v_market_min numeric;
  v_market_max numeric;
  v_sample_count integer;
  v_discount numeric := 0;
  v_market_fit numeric := 0;
  v_quality numeric := 0;
  v_risk numeric := 0;
  v_freshness numeric := 0;
  v_confidence numeric := 0;
  v_final numeric := 0;
  v_days_age numeric;
  v_desc_len integer;
BEGIN
  -- Get market reference
  SELECT avg_price, min_price, max_price, sample_count
  INTO v_market_avg, v_market_min, v_market_max, v_sample_count
  FROM market_prices
  WHERE vehicle_model_id = NEW.vehicle_model_id
    AND year = NEW.year
  ORDER BY last_updated DESC
  LIMIT 1;

  -- LAYER 1: Market fit (price relative to market)
  IF v_market_avg IS NOT NULL AND v_market_avg > 0 THEN
    v_discount := ((v_market_avg - NEW.price) / v_market_avg) * 100;
    NEW.discount_percentage := GREATEST(v_discount, 0);

    IF v_discount > 0 THEN
      v_market_fit := LEAST(v_discount * 2.5, 100);
    ELSE
      v_market_fit := GREATEST(0, 20 + v_discount);
    END IF;

    -- KM bonus within market fit
    IF NEW.kilometers < 30000 THEN
      v_market_fit := LEAST(v_market_fit + 15, 100);
    ELSIF NEW.kilometers < 60000 THEN
      v_market_fit := LEAST(v_market_fit + 8, 100);
    ELSIF NEW.kilometers > 150000 THEN
      v_market_fit := GREATEST(v_market_fit - 10, 0);
    END IF;

    -- Condition bonus
    IF NEW.condition = 'excelente' THEN
      v_market_fit := LEAST(v_market_fit + 10, 100);
    ELSIF NEW.condition = 'muy_bueno' THEN
      v_market_fit := LEAST(v_market_fit + 5, 100);
    END IF;
  END IF;

  -- LAYER 2: Listing quality (completeness and content)
  v_desc_len := COALESCE(length(NEW.description), 0);
  v_quality := 20; -- base

  IF v_desc_len > 200 THEN v_quality := v_quality + 15; END IF;
  IF v_desc_len > 500 THEN v_quality := v_quality + 10; END IF;
  IF NEW.location IS NOT NULL AND NEW.location != '' THEN v_quality := v_quality + 10; END IF;
  IF NEW.source_url IS NOT NULL AND NEW.source_url != '' THEN v_quality := v_quality + 10; END IF;
  IF NEW.transmission != 'unknown' THEN v_quality := v_quality + 10; END IF;
  IF NEW.fuel_type != 'unknown' THEN v_quality := v_quality + 10; END IF;
  IF NEW.trim_name != '' THEN v_quality := v_quality + 10; END IF;
  IF NEW.province != '' THEN v_quality := v_quality + 5; END IF;
  v_quality := LEAST(v_quality, 100);

  -- LAYER 3: Seller risk
  v_risk := 50; -- neutral default
  IF lower(COALESCE(NEW.description, '')) LIKE '%urgente%' THEN v_risk := v_risk - 5; END IF;
  IF lower(COALESCE(NEW.description, '')) LIKE '%viaje%' THEN v_risk := v_risk - 3; END IF;
  IF lower(COALESCE(NEW.title, '')) LIKE '%urgente%' THEN v_risk := v_risk - 5; END IF;
  IF NEW.seller_type = 'concesionario' THEN v_risk := v_risk + 10; END IF;
  IF NEW.seller_type = 'particular' THEN v_risk := v_risk + 0; END IF;
  IF v_discount > 35 THEN v_risk := v_risk - 15; END IF;
  IF v_discount > 25 THEN v_risk := v_risk - 5; END IF;
  v_risk := GREATEST(LEAST(v_risk, 100), 0);

  -- LAYER 4: Freshness
  v_days_age := EXTRACT(EPOCH FROM (now() - COALESCE(NEW.first_seen, now()))) / 86400.0;
  IF v_days_age < 1 THEN v_freshness := 100;
  ELSIF v_days_age < 3 THEN v_freshness := 85;
  ELSIF v_days_age < 7 THEN v_freshness := 65;
  ELSIF v_days_age < 14 THEN v_freshness := 40;
  ELSIF v_days_age < 30 THEN v_freshness := 20;
  ELSE v_freshness := 5;
  END IF;

  -- LAYER 5: Confidence
  IF v_sample_count IS NOT NULL THEN
    IF v_sample_count >= 30 THEN v_confidence := 90;
    ELSIF v_sample_count >= 15 THEN v_confidence := 70;
    ELSIF v_sample_count >= 5 THEN v_confidence := 50;
    ELSE v_confidence := 25;
    END IF;
  ELSE
    v_confidence := 10;
  END IF;

  IF NEW.parse_confidence < 0.8 THEN
    v_confidence := v_confidence * NEW.parse_confidence;
  END IF;

  -- FINAL COMPOSITE SCORE (weighted)
  v_final :=
    (v_market_fit * 0.40) +
    (v_quality * 0.10) +
    (v_risk * 0.15) +
    (v_freshness * 0.15) +
    (v_confidence * 0.20);

  NEW.market_fit_score := round(v_market_fit, 1);
  NEW.listing_quality_score := round(v_quality, 1);
  NEW.seller_risk_score := round(v_risk, 1);
  NEW.freshness_score := round(v_freshness, 1);
  NEW.confidence_score := round(v_confidence, 1);
  NEW.opportunity_score := round(v_final, 1);
  NEW.is_opportunity := (v_final >= 55 AND v_discount >= 12 AND v_confidence >= 30);
  NEW.data_quality_score := round(v_quality, 1);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop old trigger and create new one
DROP TRIGGER IF EXISTS calculate_opportunity_score ON listings;
DROP TRIGGER IF EXISTS calculate_multilayer_score_trigger ON listings;
CREATE TRIGGER calculate_multilayer_score_trigger
  BEFORE INSERT OR UPDATE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION calculate_multilayer_score();

-- ============================================================
-- 18. RPC: Server-side filtered search with pagination
-- ============================================================

CREATE OR REPLACE FUNCTION search_listings(
  p_search text DEFAULT '',
  p_brand text DEFAULT '',
  p_category text DEFAULT '',
  p_year_min integer DEFAULT NULL,
  p_year_max integer DEFAULT NULL,
  p_price_max numeric DEFAULT NULL,
  p_km_max integer DEFAULT NULL,
  p_condition text DEFAULT '',
  p_transmission text DEFAULT '',
  p_fuel_type text DEFAULT '',
  p_province text DEFAULT '',
  p_only_opportunities boolean DEFAULT false,
  p_sort_by text DEFAULT 'score',
  p_page integer DEFAULT 1,
  p_per_page integer DEFAULT 24
)
RETURNS json AS $$
DECLARE
  v_offset integer;
  v_total bigint;
  v_results json;
BEGIN
  v_offset := (GREATEST(p_page, 1) - 1) * p_per_page;

  SELECT count(*) INTO v_total
  FROM listings l
  LEFT JOIN vehicle_models vm ON l.vehicle_model_id = vm.id
  WHERE l.status = 'activo'
    AND (p_search = '' OR (
      l.title ILIKE '%' || p_search || '%' OR
      l.description ILIKE '%' || p_search || '%' OR
      vm.brand ILIKE '%' || p_search || '%' OR
      vm.model ILIKE '%' || p_search || '%' OR
      l.location ILIKE '%' || p_search || '%'
    ))
    AND (p_brand = '' OR vm.brand = p_brand)
    AND (p_category = '' OR vm.category = p_category)
    AND (p_year_min IS NULL OR l.year >= p_year_min)
    AND (p_year_max IS NULL OR l.year <= p_year_max)
    AND (p_price_max IS NULL OR l.price <= p_price_max)
    AND (p_km_max IS NULL OR l.kilometers <= p_km_max)
    AND (p_condition = '' OR l.condition = p_condition)
    AND (p_transmission = '' OR l.transmission = p_transmission)
    AND (p_fuel_type = '' OR l.fuel_type = p_fuel_type)
    AND (p_province = '' OR l.province = p_province)
    AND (NOT p_only_opportunities OR l.is_opportunity = true);

  SELECT json_agg(row_to_json(t)) INTO v_results
  FROM (
    SELECT
      l.*,
      json_build_object(
        'id', vm.id,
        'brand', vm.brand,
        'model', vm.model,
        'category', vm.category,
        'year_start', vm.year_start,
        'year_end', vm.year_end,
        'transmission', vm.transmission,
        'fuel_type', vm.fuel_type,
        'engine', vm.engine,
        'traction', vm.traction,
        'body_type', vm.body_type,
        'trim_name', vm.trim_name
      ) as vehicle_models
    FROM listings l
    LEFT JOIN vehicle_models vm ON l.vehicle_model_id = vm.id
    WHERE l.status = 'activo'
      AND (p_search = '' OR (
        l.title ILIKE '%' || p_search || '%' OR
        l.description ILIKE '%' || p_search || '%' OR
        vm.brand ILIKE '%' || p_search || '%' OR
        vm.model ILIKE '%' || p_search || '%' OR
        l.location ILIKE '%' || p_search || '%'
      ))
      AND (p_brand = '' OR vm.brand = p_brand)
      AND (p_category = '' OR vm.category = p_category)
      AND (p_year_min IS NULL OR l.year >= p_year_min)
      AND (p_year_max IS NULL OR l.year <= p_year_max)
      AND (p_price_max IS NULL OR l.price <= p_price_max)
      AND (p_km_max IS NULL OR l.kilometers <= p_km_max)
      AND (p_condition = '' OR l.condition = p_condition)
      AND (p_transmission = '' OR l.transmission = p_transmission)
      AND (p_fuel_type = '' OR l.fuel_type = p_fuel_type)
      AND (p_province = '' OR l.province = p_province)
      AND (NOT p_only_opportunities OR l.is_opportunity = true)
    ORDER BY
      CASE WHEN p_sort_by = 'score' THEN l.opportunity_score END DESC NULLS LAST,
      CASE WHEN p_sort_by = 'price_asc' THEN l.price END ASC NULLS LAST,
      CASE WHEN p_sort_by = 'price_desc' THEN l.price END DESC NULLS LAST,
      CASE WHEN p_sort_by = 'km_asc' THEN l.kilometers END ASC NULLS LAST,
      CASE WHEN p_sort_by = 'newest' THEN l.created_at END DESC NULLS LAST,
      CASE WHEN p_sort_by = 'discount' THEN l.discount_percentage END DESC NULLS LAST,
      l.opportunity_score DESC
    LIMIT p_per_page
    OFFSET v_offset
  ) t;

  RETURN json_build_object(
    'data', COALESCE(v_results, '[]'::json),
    'total', v_total,
    'page', p_page,
    'per_page', p_per_page,
    'total_pages', CEIL(v_total::numeric / p_per_page)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 19. RPC: Dashboard stats (no need to load all listings)
-- ============================================================

CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS json AS $$
DECLARE
  v_result json;
BEGIN
  SELECT json_build_object(
    'total', (SELECT count(*) FROM listings WHERE status = 'activo'),
    'opportunities', (SELECT count(*) FROM listings WHERE status = 'activo' AND is_opportunity = true),
    'avg_discount', (SELECT COALESCE(round(avg(discount_percentage)), 0) FROM listings WHERE status = 'activo' AND is_opportunity = true AND discount_percentage > 0),
    'total_savings', (SELECT COALESCE(round(sum(price * discount_percentage / 100)), 0) FROM listings WHERE status = 'activo' AND discount_percentage > 0),
    'brands_count', (SELECT count(DISTINCT vm.brand) FROM listings l JOIN vehicle_models vm ON l.vehicle_model_id = vm.id WHERE l.status = 'activo'),
    'avg_confidence', (SELECT COALESCE(round(avg(confidence_score), 1), 0) FROM listings WHERE status = 'activo' AND is_opportunity = true),
    'freshest_listing', (SELECT COALESCE(max(first_seen), now()) FROM listings WHERE status = 'activo'),
    'last_ingestion', (SELECT json_build_object('source', source, 'finished_at', finished_at, 'status', status) FROM ingestion_runs ORDER BY started_at DESC LIMIT 1)
  ) INTO v_result;
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 20. Recalculate scores on existing data
-- ============================================================

UPDATE listings SET last_checked = now() WHERE status = 'activo';
