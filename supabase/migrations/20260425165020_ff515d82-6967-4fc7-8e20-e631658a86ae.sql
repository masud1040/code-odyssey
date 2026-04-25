
-- 1. Course modules (week + module hierarchy, batch-aware)
CREATE TABLE public.course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id TEXT NOT NULL,
  batch_id UUID REFERENCES public.batches(id) ON DELETE CASCADE,
  week_number INTEGER NOT NULL DEFAULT 1,
  module_number INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read course_modules" ON public.course_modules FOR SELECT USING (true);
CREATE POLICY "Admins write course_modules" ON public.course_modules FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_course_modules_updated BEFORE UPDATE ON public.course_modules
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE INDEX idx_course_modules_course_batch ON public.course_modules(course_id, batch_id, sort_order);

-- 2. Module lessons (videos, text, quiz, assignment under each module)
CREATE TABLE public.module_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  lesson_type TEXT NOT NULL DEFAULT 'video', -- video | text | quiz | assignment
  title TEXT NOT NULL,
  video_url TEXT DEFAULT '',
  duration TEXT DEFAULT '',
  text_content TEXT DEFAULT '', -- markdown/notes shown beside video
  quiz_questions JSONB DEFAULT '[]'::jsonb, -- [{question, options:[a,b,c,d], correctIndex}]
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.module_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read module_lessons" ON public.module_lessons FOR SELECT USING (true);
CREATE POLICY "Admins write module_lessons" ON public.module_lessons FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_module_lessons_updated BEFORE UPDATE ON public.module_lessons
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE INDEX idx_module_lessons_module ON public.module_lessons(module_id, sort_order);

-- 3. Quiz attempts
CREATE TABLE public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  lesson_id UUID NOT NULL REFERENCES public.module_lessons(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '[]'::jsonb, -- [selectedIndex,...]
  score INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own attempts" ON public.quiz_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own attempts" ON public.quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own attempts" ON public.quiz_attempts FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins view all attempts" ON public.quiz_attempts FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE INDEX idx_quiz_attempts_user_lesson ON public.quiz_attempts(user_id, lesson_id, created_at DESC);

-- 4. Assignment submissions (text only)
CREATE TABLE public.lesson_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  lesson_id UUID NOT NULL REFERENCES public.module_lessons(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.lesson_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own lesson assignments" ON public.lesson_assignments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users submit own lesson assignments" ON public.lesson_assignments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own lesson assignments" ON public.lesson_assignments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own lesson assignments" ON public.lesson_assignments FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins view all lesson assignments" ON public.lesson_assignments FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_lesson_assignments_updated BEFORE UPDATE ON public.lesson_assignments
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE INDEX idx_lesson_assignments_user ON public.lesson_assignments(user_id, lesson_id);
