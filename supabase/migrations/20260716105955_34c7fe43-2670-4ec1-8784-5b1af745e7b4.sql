
-- Internships
CREATE TABLE public.internships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text,
  description text,
  duration text,
  stipend text,
  requirements text,
  apply_url text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.internships TO anon, authenticated;
GRANT ALL ON public.internships TO authenticated, service_role;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "internships public read" ON public.internships FOR SELECT USING (true);
CREATE POLICY "internships admin manage" ON public.internships FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_internships_updated BEFORE UPDATE ON public.internships FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Job placements (alumni working somewhere)
CREATE TABLE public.job_placements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name text NOT NULL,
  company text NOT NULL,
  role text NOT NULL,
  photo_url text,
  linkedin_url text,
  location text,
  batch text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.job_placements TO anon, authenticated;
GRANT ALL ON public.job_placements TO authenticated, service_role;
ALTER TABLE public.job_placements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "placements public read" ON public.job_placements FOR SELECT USING (true);
CREATE POLICY "placements admin manage" ON public.job_placements FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_placements_updated BEFORE UPDATE ON public.job_placements FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Company hirings
CREATE TABLE public.company_hirings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  position text NOT NULL,
  department text,
  job_type text,
  location text,
  description text,
  requirements text,
  salary_range text,
  apply_url text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.company_hirings TO anon, authenticated;
GRANT ALL ON public.company_hirings TO authenticated, service_role;
ALTER TABLE public.company_hirings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hirings public read" ON public.company_hirings FOR SELECT USING (true);
CREATE POLICY "hirings admin manage" ON public.company_hirings FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_hirings_updated BEFORE UPDATE ON public.company_hirings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Seed hirings
INSERT INTO public.company_hirings (position, department, job_type, location, description, requirements, sort_order) VALUES
('UI/UX Designer', 'Design', 'Full-time', 'Remote / Dhaka', 'Design intuitive, beautiful user experiences for our learning platform. Work closely with engineers and product to ship delightful interfaces.', 'Portfolio of shipped work; Figma expertise; strong understanding of design systems, typography and accessibility; 1+ years experience preferred.', 1),
('Machine Learning Engineer', 'Engineering', 'Full-time', 'Remote / Dhaka', 'Build and deploy ML models powering our recommendations, personalization and AI tutoring features.', 'Python, PyTorch/TensorFlow; experience with LLMs, RAG or recommender systems; solid grasp of data pipelines and MLOps.', 2);
