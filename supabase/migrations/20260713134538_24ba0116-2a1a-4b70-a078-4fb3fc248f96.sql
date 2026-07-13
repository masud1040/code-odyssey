
-- 1) Bootstrap admin trigger: auto-grant admin role to hottered@gmail.com on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'phone');

  IF lower(NEW.email) = 'hottered@gmail.com' THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Ensure trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Promote any existing hottered@gmail.com user
INSERT INTO public.user_roles(user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE lower(email) = 'hottered@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- 2) Remove insecure demo admin function
DROP FUNCTION IF EXISTS public.grant_demo_admin();

-- 3) Admin management functions
CREATE OR REPLACE FUNCTION public.promote_admin_by_email(_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can promote users';
  END IF;
  SELECT id INTO _uid FROM auth.users WHERE lower(email) = lower(_email) LIMIT 1;
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'No user found with email %', _email;
  END IF;
  INSERT INTO public.user_roles(user_id, role) VALUES (_uid, 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN 'ok';
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_admin_by_email(_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can revoke admin';
  END IF;
  IF lower(_email) = 'hottered@gmail.com' THEN
    RAISE EXCEPTION 'Cannot revoke the primary admin';
  END IF;
  SELECT id INTO _uid FROM auth.users WHERE lower(email) = lower(_email) LIMIT 1;
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'No user found with email %', _email;
  END IF;
  DELETE FROM public.user_roles WHERE user_id = _uid AND role = 'admin';
  RETURN 'ok';
END;
$$;

CREATE OR REPLACE FUNCTION public.list_admins()
RETURNS TABLE(user_id uuid, email text, created_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can list admins';
  END IF;
  RETURN QUERY
  SELECT ur.user_id, u.email::text, ur.created_at
  FROM public.user_roles ur
  JOIN auth.users u ON u.id = ur.user_id
  WHERE ur.role = 'admin'
  ORDER BY ur.created_at;
END;
$$;

-- 4) Seed one default module + lessons (1 text, 5 video, 1 quiz) for every course without modules
DO $$
DECLARE
  c RECORD;
  new_module_id uuid;
BEGIN
  FOR c IN SELECT id, title FROM public.courses
           WHERE NOT EXISTS (SELECT 1 FROM public.course_modules m WHERE m.course_id = courses.id)
  LOOP
    INSERT INTO public.course_modules(course_id, batch_id, week_number, module_number, title, description, sort_order)
    VALUES (c.id, NULL, 1, 1, 'Module 1: Getting Started',
            'Introduction module for ' || c.title || '. Read the instructions, watch the 5 video lessons, then complete the quiz.', 1)
    RETURNING id INTO new_module_id;

    INSERT INTO public.module_lessons(module_id, lesson_type, title, video_url, duration, text_content, quiz_questions, sort_order)
    VALUES
      (new_module_id, 'text', 'Instructions & Overview', '', '5 min',
       E'Welcome to ' || c.title || E'!\n\nHow this module works:\n1. Read these instructions carefully.\n2. Watch all 5 video lessons in order.\n3. Take the final quiz to test your understanding.\n\nGood luck!', '[]'::jsonb, 1),
      (new_module_id, 'video', 'Lesson 1: Introduction', '', '10 min', '', '[]'::jsonb, 2),
      (new_module_id, 'video', 'Lesson 2: Core Concepts', '', '12 min', '', '[]'::jsonb, 3),
      (new_module_id, 'video', 'Lesson 3: Hands-on Practice', '', '15 min', '', '[]'::jsonb, 4),
      (new_module_id, 'video', 'Lesson 4: Advanced Topics', '', '15 min', '', '[]'::jsonb, 5),
      (new_module_id, 'video', 'Lesson 5: Real-world Example', '', '20 min', '', '[]'::jsonb, 6),
      (new_module_id, 'quiz',  'Module 1 Quiz', '', '10 min', '',
       '[{"question":"Did you watch all 5 video lessons?","options":["Yes","No"],"correctIndex":0},{"question":"Which lesson covered core concepts?","options":["Lesson 1","Lesson 2","Lesson 3","Lesson 4"],"correctIndex":1}]'::jsonb, 7);
  END LOOP;
END $$;
