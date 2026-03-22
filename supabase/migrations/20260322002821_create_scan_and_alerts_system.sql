/*
  # Create background scanning and alerts system

  1. New Tables
    - `scan_schedules`
      - `id` (uuid, primary key)
      - `name` (text) - descriptive name for the scan
      - `search_criteria` (jsonb) - brands, models, year range, max price, min discount
      - `is_active` (boolean) - whether this scan is enabled
      - `frequency` (text) - 'daily_3x', 'daily_1x', 'hourly'
      - `last_scan_at` (timestamptz) - when the last scan ran
      - `next_scan_at` (timestamptz) - when the next scan should run
      - `created_at` (timestamptz)

    - `scan_runs`
      - `id` (uuid, primary key)
      - `scan_schedule_id` (uuid, FK to scan_schedules)
      - `status` (text) - 'running', 'completed', 'failed'
      - `listings_found` (int) - how many new listings were found
      - `opportunities_found` (int) - how many qualified as opportunities
      - `started_at` (timestamptz)
      - `completed_at` (timestamptz)
      - `error_message` (text)

    - `alerts`
      - `id` (uuid, primary key)
      - `listing_id` (uuid, FK to listings)
      - `scan_run_id` (uuid, FK to scan_runs)
      - `alert_type` (text) - 'new_opportunity', 'price_drop', 'high_score'
      - `title` (text) - alert headline
      - `message` (text) - alert detail
      - `is_read` (boolean)
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled on all tables
    - Policies allow service role full access for edge functions
    - Policies allow anon read access for the frontend
*/

CREATE TABLE IF NOT EXISTS scan_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  search_criteria jsonb NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  frequency text NOT NULL DEFAULT 'daily_3x',
  last_scan_at timestamptz,
  next_scan_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scan_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scan schedules"
  ON scan_schedules FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Service role manages scan schedules"
  ON scan_schedules FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS scan_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_schedule_id uuid REFERENCES scan_schedules(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'running',
  listings_found int NOT NULL DEFAULT 0,
  opportunities_found int NOT NULL DEFAULT 0,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  error_message text
);

ALTER TABLE scan_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scan runs"
  ON scan_runs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Service role manages scan runs"
  ON scan_runs FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE,
  scan_run_id uuid REFERENCES scan_runs(id) ON DELETE SET NULL,
  alert_type text NOT NULL DEFAULT 'new_opportunity',
  title text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view alerts"
  ON alerts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can mark alerts as read"
  ON alerts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role manages alerts"
  ON alerts FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

INSERT INTO scan_schedules (name, search_criteria, is_active, frequency, next_scan_at)
VALUES 
  (
    'Sedanes populares - Oportunidades',
    '{"brands": ["Fiat", "Chevrolet", "Toyota", "Volkswagen", "Renault"], "categories": ["sedan", "hatchback"], "year_min": 2018, "year_max": 2023, "max_price_ars": 15000000, "min_discount_pct": 10}',
    true,
    'daily_3x',
    now()
  ),
  (
    'Camionetas - Oportunidades',
    '{"brands": ["Toyota", "Ford", "Volkswagen", "Nissan", "Fiat"], "categories": ["pickup", "suv"], "year_min": 2018, "year_max": 2023, "max_price_ars": 35000000, "min_discount_pct": 8}',
    true,
    'daily_3x',
    now()
  ),
  (
    'Todas las marcas - Grandes descuentos',
    '{"brands": [], "categories": [], "year_min": 2017, "year_max": 2024, "max_price_ars": 50000000, "min_discount_pct": 15}',
    true,
    'daily_3x',
    now()
  );

INSERT INTO alerts (listing_id, alert_type, title, message, is_read, created_at)
SELECT 
  id,
  'new_opportunity',
  'Nueva oportunidad: ' || title,
  'Se detecto un vehiculo ' || ROUND(discount_percentage) || '% por debajo del precio de mercado. Score: ' || ROUND(opportunity_score) || '/100.',
  false,
  created_at
FROM listings 
WHERE is_opportunity = true AND opportunity_score >= 60
ORDER BY opportunity_score DESC
LIMIT 5;
