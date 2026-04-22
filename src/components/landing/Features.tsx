import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Feature = { id: string; icon: string; title: string; description: string; color: string };

export const Features = () => {
  const [features, setFeatures] = useState<Feature[]>([]);

  useEffect(() => {
    supabase.from("site_features").select("*").order("sort_order").then(({ data }) => setFeatures((data as Feature[]) || []));
  }, []);

  return (
    <section id="features" className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            এই কোর্সের <span className="text-gradient underline decoration-primary/40 underline-offset-8">Features!</span>
          </h2>
          <p className="mt-4 text-muted-foreground">Unlimited help, guidance, and live problem-solving with our expert team</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = (Icons as any)[f.icon] || BookOpen;
            return (
              <div key={f.id} className="group rounded-3xl border border-border bg-card p-6 shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-card">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${f.color} transition-bounce group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
