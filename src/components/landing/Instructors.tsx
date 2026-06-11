import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Crown } from "lucide-react";

type Instructor = {
  id: string;
  name: string;
  email: string | null;
  role: string;
  avatar_url: string | null;
  bio: string | null;
  is_ceo: boolean;
  sort_order: number;
};

export const Instructors = () => {
  const [list, setList] = useState<Instructor[]>([]);

  useEffect(() => {
    supabase
      .from("instructors" as any)
      .select("*")
      .eq("published", true)
      .order("is_ceo", { ascending: false })
      .order("sort_order", { ascending: true })
      .then(({ data }) => setList(((data as any) || []) as Instructor[]));
  }, []);

  if (list.length === 0) return null;

  const ceo = list.find((i) => i.is_ceo);
  const others = list.filter((i) => !i.is_ceo);

  const initials = (n: string) =>
    n.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <section id="instructors" className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Our Team
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">
            Meet Our Instructors
          </h2>
          <p className="mt-3 text-muted-foreground">
            Hottered-এর অভিজ্ঞ মেন্টরদের সাথে শিখুন
          </p>
        </div>

        {ceo && (
          <div className="mx-auto mb-10 max-w-md">
            <div className="relative overflow-hidden rounded-3xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary-glow/10 p-8 text-center shadow-elegant">
              <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                <Crown className="h-3 w-3" /> CEO
              </div>
              <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gradient-primary text-2xl font-extrabold text-primary-foreground shadow-soft">
                {ceo.avatar_url ? (
                  <img src={ceo.avatar_url} alt={ceo.name} className="h-full w-full object-cover" />
                ) : (
                  initials(ceo.name)
                )}
              </div>
              <h3 className="text-xl font-extrabold">{ceo.name}</h3>
              <p className="mt-1 text-sm font-semibold text-primary">{ceo.role}</p>
              {ceo.email && (
                <a
                  href={`mailto:${ceo.email}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
                >
                  <Mail className="h-3 w-3" /> {ceo.email}
                </a>
              )}
              {ceo.bio && <p className="mt-3 text-sm text-muted-foreground">{ceo.bio}</p>}
            </div>
          </div>
        )}

        {others.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-border bg-card p-6 text-center transition-smooth hover:shadow-elegant"
              >
                <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-muted text-lg font-extrabold text-foreground">
                  {p.avatar_url ? (
                    <img src={p.avatar_url} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    initials(p.name)
                  )}
                </div>
                <h4 className="font-bold">{p.name}</h4>
                <p className="mt-0.5 text-xs font-medium text-primary">{p.role}</p>
                {p.email && (
                  <a
                    href={`mailto:${p.email}`}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
                  >
                    <Mail className="h-3 w-3" /> {p.email}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
