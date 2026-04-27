
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS cover_image text NOT NULL DEFAULT '';

ALTER TABLE public.lesson_assignments
  ADD COLUMN IF NOT EXISTS marks numeric,
  ADD COLUMN IF NOT EXISTS max_marks numeric NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS feedback text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS recheck_requested boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS link text NOT NULL DEFAULT '';

-- Allow admins to update lesson_assignments (for grading)
DROP POLICY IF EXISTS "Admins update all lesson assignments" ON public.lesson_assignments;
CREATE POLICY "Admins update all lesson assignments"
ON public.lesson_assignments
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications" ON public.notifications
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications" ON public.notifications
FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own notifications" ON public.notifications;
CREATE POLICY "Users delete own notifications" ON public.notifications
FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins create notifications" ON public.notifications;
CREATE POLICY "Admins create notifications" ON public.notifications
FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications (user_id, read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lesson_assignments_lesson ON public.lesson_assignments (lesson_id);
