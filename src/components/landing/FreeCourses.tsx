import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { adaptCourse, AdaptedCourse, DBCourse } from "@/lib/courseAdapter";

export const FreeCourses = () => {
  const navigate = useNavigate();
  const [list, setList] = useState<AdaptedCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("courses")
      .select("*")
      .eq("published", true)
      .eq("is_free", true)
      .order("sort_order")
      .then(({ data }) => {
        setList(((data as DBCourse[]) || []).map(adaptCourse));
        setLoading(false);
      });
  }, []);

  if (!loading && list.length === 0) return null;

  return (
    <section id="free-courses" className="bg-gradient-to-b from-success/5 via-background to-background py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <Badge variant="secondary" className="mb-3 bg-success/10 text-success hover:bg-success/20">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> 100% Free
          </Badge>
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            Free <span className="text-gradient">Courses</span> for Everyone
          </h2>
          <p className="mt-4 text-muted-foreground">
            Login করে instant enroll করো — কোনো payment লাগবে না
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-success" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((c) => {
              const Icon = c.icon;
              return (
                <article
                  key={c.id}
                  className="group relative cursor-pointer overflow-hidden rounded-3xl border border-success/20 bg-card shadow-soft transition-smooth hover:-translate-y-2 hover:border-success/50 hover:shadow-elegant"
                  onClick={() => navigate(`/course/${c.id}`)}
                >
                  <div className={`relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br ${c.gradient} p-2`}>
                    {(c as any).coverImage ? (
                      <img src={(c as any).coverImage} alt={c.title} className="h-full w-full object-contain transition-bounce group-hover:scale-105" />
                    ) : (
                      <Icon className="h-16 w-16 text-success opacity-80 transition-bounce group-hover:scale-110" strokeWidth={1.5} />
                    )}
                    <Badge className="absolute right-3 top-3 bg-success text-success-foreground shadow-soft">FREE</Badge>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold leading-snug">{c.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{c.desc}</p>
                    <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {c.duration}</span>
                      <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {c.students}</span>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                      <p className="text-xl font-extrabold text-success">Free</p>
                      <Button size="sm" variant="ghost" className="group/btn text-success hover:bg-success/10">
                        Enroll Free <ArrowRight className="ml-1 h-4 w-4 transition-smooth group-hover/btn:translate-x-1" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
