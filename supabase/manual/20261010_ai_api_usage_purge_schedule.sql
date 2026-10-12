-- Optional scheduler for rows older than 3 days.
-- Do not run this until public.purge_ai_api_usage_older_than_3_days exists.
-- Supabase does not enable pg_cron until Cron is turned on:
-- Dashboard → Integrations → Cron → enable pg_cron.
-- A Free project pauses after one week without activity. Jobs do not run
-- while the project is paused, so this file does not guarantee daily cleanup.
-- Running the migration alone does not create this job.

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'purge-ai-api-usage-older-than-3-days',
  '15 18 * * *',
  $$select public.purge_ai_api_usage_older_than_3_days()$$
);
