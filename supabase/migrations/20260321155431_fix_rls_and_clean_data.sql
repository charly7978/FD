/*
  # Fix RLS Policies and Clean Corrupt Data

  ## Changes
  1. Drop all existing RLS policies that used `TO public`
  2. Recreate them with `TO anon, authenticated` for proper Supabase access
  3. Delete all corrupt listings and market_prices data
  4. Data will be re-seeded correctly in a separate migration

  ## Security
  - Listings, vehicle_models, market_prices: readable by anon and authenticated
  - Insert/update: only service_role (via edge functions) or authenticated
  - user_alerts and notifications: only the owning authenticated user
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view vehicle models" ON vehicle_models;
DROP POLICY IF EXISTS "Authenticated users can insert vehicle models" ON vehicle_models;
DROP POLICY IF EXISTS "Anyone can view market prices" ON market_prices;
DROP POLICY IF EXISTS "Authenticated users can insert market prices" ON market_prices;
DROP POLICY IF EXISTS "Authenticated users can update market prices" ON market_prices;
DROP POLICY IF EXISTS "Anyone can view active listings" ON listings;
DROP POLICY IF EXISTS "Authenticated users can insert listings" ON listings;
DROP POLICY IF EXISTS "Authenticated users can update listings" ON listings;
DROP POLICY IF EXISTS "Users can view own alerts" ON user_alerts;
DROP POLICY IF EXISTS "Users can insert own alerts" ON user_alerts;
DROP POLICY IF EXISTS "Users can update own alerts" ON user_alerts;
DROP POLICY IF EXISTS "Users can delete own alerts" ON user_alerts;
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;

-- vehicle_models: readable by anyone (anon + authenticated)
CREATE POLICY "anon and auth can read vehicle_models"
  ON vehicle_models FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "auth can insert vehicle_models"
  ON vehicle_models FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- market_prices: readable by anyone
CREATE POLICY "anon and auth can read market_prices"
  ON market_prices FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "auth can insert market_prices"
  ON market_prices FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "auth can update market_prices"
  ON market_prices FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- listings: readable by anyone (only active ones)
CREATE POLICY "anon and auth can read active listings"
  ON listings FOR SELECT
  TO anon, authenticated
  USING (status = 'activo');

CREATE POLICY "auth can insert listings"
  ON listings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "auth can update listings"
  ON listings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- user_alerts: each user sees only their own
CREATE POLICY "auth users read own alerts"
  ON user_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "auth users insert own alerts"
  ON user_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "auth users update own alerts"
  ON user_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "auth users delete own alerts"
  ON user_alerts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- notifications: each user sees only their own (through alert ownership)
CREATE POLICY "auth users read own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_alerts
      WHERE user_alerts.id = notifications.alert_id
      AND user_alerts.user_id = auth.uid()
    )
  );

CREATE POLICY "auth users update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_alerts
      WHERE user_alerts.id = notifications.alert_id
      AND user_alerts.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_alerts
      WHERE user_alerts.id = notifications.alert_id
      AND user_alerts.user_id = auth.uid()
    )
  );

-- Clean all corrupt data
DELETE FROM notifications;
DELETE FROM listings;
DELETE FROM market_prices;