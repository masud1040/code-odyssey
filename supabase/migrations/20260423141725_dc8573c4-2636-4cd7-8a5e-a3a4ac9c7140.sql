-- Reusable timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Support session schedule
CREATE TABLE IF NOT EXISTS public.support_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day text NOT NULL,
  slots text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.support_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read support sessions" ON public.support_sessions FOR SELECT USING (true);
CREATE POLICY "Admins write support sessions" ON public.support_sessions FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_support_sessions_updated BEFORE UPDATE ON public.support_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.support_sessions (day, slots, sort_order) VALUES
  ('Tue','11:00 AM | 04:00 PM | 09:00 PM - 2h',1),
  ('Wed','11:00 AM | 04:00 PM | 09:00 PM - 2h',2),
  ('Thu','11:00 AM | 04:00 PM | 09:00 PM - 2h',3),
  ('Fri','11:00 AM | 04:00 PM | 09:00 PM - 2h',4),
  ('Sat','04:00 PM | 09:00 PM - 2h',5),
  ('Sun','11:00 AM | 04:00 PM | 09:00 PM - 2h',6),
  ('Mon','11:00 AM | 04:00 PM | 09:00 PM - 2h',7);

-- Course content weeks
CREATE TABLE IF NOT EXISTS public.course_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id text NOT NULL,
  week_number int NOT NULL DEFAULT 1,
  title text NOT NULL,
  modules jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_course_weeks_course ON public.course_weeks(course_id, sort_order);
ALTER TABLE public.course_weeks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read course weeks" ON public.course_weeks FOR SELECT USING (true);
CREATE POLICY "Admins write course weeks" ON public.course_weeks FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_course_weeks_updated BEFORE UPDATE ON public.course_weeks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.course_weeks (course_id, week_number, title, sort_order, modules) VALUES
('cse-fundamentals', 1, 'Week 01: C Programming Basics', 1, '[{"title":"Module 01: Introduction to C","videoUrl":"","duration":"12 min"},{"title":"Module 02: Variables & Data Types","videoUrl":"","duration":"15 min"},{"title":"Module 03: Operators & Expressions","videoUrl":"","duration":"18 min"},{"title":"Module 04: Input / Output","videoUrl":"","duration":"10 min"}]'::jsonb),
('cse-fundamentals', 2, 'Week 02: Conditionals & Loops', 2, '[{"title":"Module 01: if-else & nested if","videoUrl":"","duration":"14 min"},{"title":"Module 02: switch case","videoUrl":"","duration":"9 min"},{"title":"Module 03: for / while loops","videoUrl":"","duration":"20 min"},{"title":"Module 04: Pattern problems","videoUrl":"","duration":"22 min"}]'::jsonb),
('cse-fundamentals', 3, 'Week 03: Arrays, Strings & Functions', 3, '[{"title":"Module 01: 1D Arrays","videoUrl":"","duration":"16 min"},{"title":"Module 02: 2D Arrays","videoUrl":"","duration":"18 min"},{"title":"Module 03: String basics","videoUrl":"","duration":"15 min"},{"title":"Module 04: Functions & Recursion","videoUrl":"","duration":"24 min"}]'::jsonb),
('software-development', 1, 'Week 01: Python Foundations', 1, '[{"title":"Module 01: Setup & Hello World","videoUrl":"","duration":"8 min"},{"title":"Module 02: Data Types & Collections","videoUrl":"","duration":"20 min"},{"title":"Module 03: OOP in Python","videoUrl":"","duration":"25 min"},{"title":"Module 04: Virtual Env & pip","videoUrl":"","duration":"10 min"}]'::jsonb),
('software-development', 2, 'Week 02: FastAPI Essentials', 2, '[{"title":"Module 01: First FastAPI App","videoUrl":"","duration":"12 min"},{"title":"Module 02: Pydantic Models","videoUrl":"","duration":"18 min"},{"title":"Module 03: Routes & Path Params","videoUrl":"","duration":"15 min"},{"title":"Module 04: Dependency Injection","videoUrl":"","duration":"20 min"}]'::jsonb),
('software-development', 3, 'Week 03: Database & Auth', 3, '[{"title":"Module 01: PostgreSQL setup","videoUrl":"","duration":"14 min"},{"title":"Module 02: SQLAlchemy ORM","videoUrl":"","duration":"22 min"},{"title":"Module 03: JWT Authentication","videoUrl":"","duration":"25 min"},{"title":"Module 04: Deployment with Docker","videoUrl":"","duration":"28 min"}]'::jsonb),
('competitive-programming', 1, 'Week 01: CP Foundations', 1, '[{"title":"Module 01: Codeforces account & rating","videoUrl":"","duration":"10 min"},{"title":"Module 02: Time complexity intuition","videoUrl":"","duration":"18 min"},{"title":"Module 03: Implementation problems","videoUrl":"","duration":"24 min"},{"title":"Module 04: Greedy basics","videoUrl":"","duration":"20 min"}]'::jsonb),
('competitive-programming', 2, 'Week 02: Number Theory', 2, '[{"title":"Module 01: Primes & Sieve","videoUrl":"","duration":"22 min"},{"title":"Module 02: GCD / LCM","videoUrl":"","duration":"15 min"},{"title":"Module 03: Modular Arithmetic","videoUrl":"","duration":"20 min"},{"title":"Module 04: Combinatorics intro","videoUrl":"","duration":"18 min"}]'::jsonb),
('competitive-programming', 3, 'Week 03: Graph Algorithms', 3, '[{"title":"Module 01: BFS / DFS","videoUrl":"","duration":"24 min"},{"title":"Module 02: Dijkstra","videoUrl":"","duration":"28 min"},{"title":"Module 03: MST (Kruskal/Prim)","videoUrl":"","duration":"22 min"},{"title":"Module 04: Topological sort","videoUrl":"","duration":"16 min"}]'::jsonb);