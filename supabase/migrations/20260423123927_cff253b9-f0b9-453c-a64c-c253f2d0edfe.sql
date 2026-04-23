ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS hero_badge text NOT NULL DEFAULT 'Enrollment Open · ব্যাচ ৮',
  ADD COLUMN IF NOT EXISTS hero_badge_status text NOT NULL DEFAULT 'open',
  ADD COLUMN IF NOT EXISTS next_batch_start text NOT NULL DEFAULT 'September 10, 2026',
  ADD COLUMN IF NOT EXISTS next_batch_end text NOT NULL DEFAULT 'September 24, 2026',
  ADD COLUMN IF NOT EXISTS stat1_value text NOT NULL DEFAULT '৬০০+',
  ADD COLUMN IF NOT EXISTS stat1_label text NOT NULL DEFAULT 'Competitive Programmers',
  ADD COLUMN IF NOT EXISTS stat2_value text NOT NULL DEFAULT '৬৫০০+',
  ADD COLUMN IF NOT EXISTS stat2_label text NOT NULL DEFAULT 'Academic Success',
  ADD COLUMN IF NOT EXISTS stat3_value text NOT NULL DEFAULT '২০০+',
  ADD COLUMN IF NOT EXISTS stat3_label text NOT NULL DEFAULT 'Job Placements',
  ADD COLUMN IF NOT EXISTS counselling_phone text NOT NULL DEFAULT '01894164643';