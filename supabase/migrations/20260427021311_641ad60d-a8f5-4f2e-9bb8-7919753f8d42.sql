
ALTER TABLE public.enrollments DROP CONSTRAINT IF EXISTS enrollments_user_id_fkey;
ALTER TABLE public.lesson_assignments DROP CONSTRAINT IF EXISTS lesson_assignments_user_id_fkey;
ALTER TABLE public.assignments DROP CONSTRAINT IF EXISTS assignments_user_id_fkey;
ALTER TABLE public.quiz_attempts DROP CONSTRAINT IF EXISTS quiz_attempts_user_id_fkey;
ALTER TABLE public.lesson_progress DROP CONSTRAINT IF EXISTS lesson_progress_user_id_fkey;
