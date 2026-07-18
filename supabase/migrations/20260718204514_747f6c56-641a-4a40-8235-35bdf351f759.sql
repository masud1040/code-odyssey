ALTER TABLE public.site_settings 
  ADD COLUMN IF NOT EXISTS hero_banner_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS hero_video_url TEXT NOT NULL DEFAULT '';