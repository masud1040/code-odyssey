import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Briefcase, GraduationCap, Building2, MapPin, ExternalLink, Linkedin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type Internship = { id: string; title: string; company: string | null; description: string | null; duration: string | null; stipend: string | null; requirements: string | null; apply_url: string | null };
type Placement = { id: string; student_name: string; company: string; role: string; photo_url: string | null; linkedin_url: string | null; location: string | null; batch: string | null };
type Hiring = { id: string; position: string; department: string | null; job_type: string | null; location: string | null; description: string | null; requirements: string | null; salary_range: string | null; apply_url: string | null };

export const Careers = () => {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [hirings, setHirings] = useState<Hiring[]>([]);

  useEffect(() => {
    (async () => {
      const [i, p, h] = await Promise.all([
        supabase.from("internships").select("*").eq("is_active", true).order("sort_order"),
        supabase.from("job_placements").select("*").eq("is_active", true).order("sort_order"),
        supabase.from("company_hirings").select("*").eq("is_active", true).order("sort_order"),
      ]);
      setInternships((i.data as any) || []);
      setPlacements((p.data as any) || []);
      setHirings((h.data as any) || []);
    })();
  }, []);

  return (
    <section id="careers" className="bg-gradient-soft py-20">
      <div className="container mx-auto px-4 space-y-24">
        {/* Company Hiring */}
        {hirings.length > 0 && (
          <div>
            <div className="text-center mb-10 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" /> We're Hiring
              </div>
              <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">Join Our Team</h2>
              <p className="mt-3 text-muted-foreground">Build the future of learning with us.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {hirings.map((h, i) => (
                <div key={h.id} className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition-smooth hover:-translate-y-1 hover:shadow-elegant animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-primary" />
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                        <Building2 className="h-3.5 w-3.5" /> {h.department || "Team"}
                      </div>
                      <h3 className="mt-2 text-xl font-bold">{h.position}</h3>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {h.job_type && <span className="rounded-full bg-accent px-2.5 py-1">{h.job_type}</span>}
                        {h.location && <span className="rounded-full bg-accent px-2.5 py-1 inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{h.location}</span>}
                        {h.salary_range && <span className="rounded-full bg-success/10 px-2.5 py-1 text-success">{h.salary_range}</span>}
                      </div>
                    </div>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-primary shadow-glow text-primary-foreground">
                      <Briefcase className="h-5 w-5" />
                    </div>
                  </div>
                  {h.description && <p className="mt-4 text-sm text-muted-foreground line-clamp-3">{h.description}</p>}
                  {h.requirements && <p className="mt-3 text-xs text-muted-foreground"><b className="text-foreground">Requirements:</b> {h.requirements}</p>}
                  <Button asChild size="sm" className="mt-5 bg-gradient-primary">
                    <a href={h.apply_url || "#contact"} target={h.apply_url ? "_blank" : undefined} rel="noreferrer">Apply Now <ExternalLink className="ml-1 h-3.5 w-3.5" /></a>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Internships */}
        {internships.length > 0 && (
          <div>
            <div className="text-center mb-10 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-warning/10 px-4 py-1.5 text-xs font-semibold text-warning">
                <GraduationCap className="h-3.5 w-3.5" /> Internship Portal
              </div>
              <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">Kickstart Your Career</h2>
              <p className="mt-3 text-muted-foreground">Hand-picked internship opportunities.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {internships.map((it, i) => (
                <div key={it.id} className="group rounded-2xl border border-border bg-card p-5 shadow-card transition-smooth hover:-translate-y-1 hover:shadow-elegant animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Building2 className="h-3.5 w-3.5" /> {it.company || "Partner Company"}</div>
                  <h3 className="mt-2 text-lg font-bold">{it.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {it.duration && <span className="rounded-full bg-accent px-2.5 py-1 text-muted-foreground">{it.duration}</span>}
                    {it.stipend && <span className="rounded-full bg-success/10 px-2.5 py-1 text-success">{it.stipend}</span>}
                  </div>
                  {it.description && <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{it.description}</p>}
                  <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                    <a href={it.apply_url || "#contact"} target={it.apply_url ? "_blank" : undefined} rel="noreferrer">Apply</a>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Job Board / Placements */}
        {placements.length > 0 && (
          <div>
            <div className="text-center mb-10 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-1.5 text-xs font-semibold text-success">
                <Briefcase className="h-3.5 w-3.5" /> Where Our Students Work
              </div>
              <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">Job Placements</h2>
              <p className="mt-3 text-muted-foreground">Real students. Real companies. Real careers.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {placements.map((p, i) => (
                <div key={p.id} className="group relative flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card transition-bounce hover:-translate-y-1 hover:shadow-elegant animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="relative">
                    <div className="h-16 w-16 overflow-hidden rounded-full bg-gradient-primary p-0.5 shadow-glow transition-smooth group-hover:scale-105">
                      {p.photo_url ? (
                        <img src={p.photo_url} alt={p.student_name} className="h-full w-full rounded-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-background text-lg font-bold text-primary">
                          {p.student_name.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-bold">{p.student_name}</h4>
                    <p className="truncate text-sm text-primary font-semibold">{p.role}</p>
                    <p className="truncate text-xs text-muted-foreground">@ {p.company}{p.location ? ` · ${p.location}` : ""}</p>
                    {p.batch && <span className="mt-1 inline-block rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground">Batch {p.batch}</span>}
                  </div>
                  {p.linkedin_url && (
                    <a href={p.linkedin_url} target="_blank" rel="noreferrer" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary opacity-0 transition-smooth group-hover:opacity-100" aria-label="LinkedIn">
                      <Linkedin className="h-4 w-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
