/*
  # Set up pg_cron for automatic background scanning

  1. Extensions enabled
    - `pg_cron` - Job scheduler for PostgreSQL
    - `pg_net` - Async HTTP requests from PostgreSQL

  2. Scheduled jobs
    - 3 scans per day at 08:00, 14:00, and 20:00 (Argentina time, UTC-3)
    - Each scan calls the auto-scan edge function
    - The edge function checks all active scan schedules and creates alerts

  3. Notes
    - pg_cron runs in UTC, so times are adjusted (+3h for Argentina)
    - The edge function is called via pg_net http_post
    - Uses the service role key for authentication
*/

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

SELECT cron.schedule(
  'auto-scan-morning',
  '0 11 * * *',
  $$
  SELECT net.http_post(
    url := current_setting('app.settings.supabase_url') || '/functions/v1/auto-scan?action=scan',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);

SELECT cron.schedule(
  'auto-scan-afternoon',
  '0 17 * * *',
  $$
  SELECT net.http_post(
    url := current_setting('app.settings.supabase_url') || '/functions/v1/auto-scan?action=scan',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);

SELECT cron.schedule(
  'auto-scan-night',
  '0 23 * * *',
  $$
  SELECT net.http_post(
    url := current_setting('app.settings.supabase_url') || '/functions/v1/auto-scan?action=scan',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);
