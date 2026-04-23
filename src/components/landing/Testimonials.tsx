import { useEffect, useState } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Review = { id: string; name: string; role: string; quote: string; rating: number | null; initials: string };

export const Testimonials = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    supabase.from("testimonials").select("*").order("sort_order").then(({ data }) => setReviews((data as Review[]) || []));
  }, []);

  useEffect(() => {
    if (reviews.length < 2) return;
    const t = setInterval(() => setActive((a) => (a + 1) % reviews.length), 4000);
    return () => clearInterval(t);
  }, [reviews.length]);

  const next = () => setActive((a) => (a + 1) % reviews.length);
  const prev = () => setActive((a) => (a - 1 + reviews.length) % reviews.length);

  return (
    <section id="testimonials" className="relative overflow-hidden bg-gradient-deep py-20 text-primary-foreground">
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-primary-glow/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">সফলতার <span className="text-warning">গল্প শোনো</span></h2>
          <p className="mt-4 text-primary-foreground/70">Hear from our successful students who built their careers</p>
        </div>

        {reviews.length > 0 && (
          <div className="relative mx-auto h-[340px] max-w-2xl sm:h-[300px]">
            {reviews.map((r, i) => {
              const offset = (i - active + reviews.length) % reviews.length;
              const isTop = offset === 0;
              const visible = offset < 3;
              const translate = offset * 14;
              const scale = 1 - offset * 0.05;
              const opacity = visible ? 1 - offset * 0.25 : 0;
              const z = reviews.length - offset;
              return (
                <div
                  key={r.id}
                  className="absolute inset-x-0 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-all duration-500 ease-out md:p-8"
                  style={{
                    transform: `translateY(${translate}px) scale(${scale})`,
                    opacity,
                    zIndex: z,
                    pointerEvents: isTop ? "auto" : "none",
                  }}
                >
                  <Quote className="h-8 w-8 text-warning/60" />
                  <p className="mt-3 text-sm leading-relaxed text-primary-foreground/90 md:text-base">"{r.quote}"</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-primary text-base font-bold shadow-glow">{r.initials}</div>
                    <div className="flex-1">
                      <p className="font-bold">{r.name}</p>
                      <p className="text-xs text-primary-foreground/60">{r.role}</p>
                    </div>
                    {r.rating && (
                      <div className="flex items-center gap-1 rounded-full bg-warning/20 px-3 py-1 text-xs font-bold text-warning">
                        <Star className="h-3 w-3 fill-warning" /> {r.rating}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {reviews.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button onClick={prev} aria-label="Previous" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-smooth hover:bg-white/10">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-1.5">
              {reviews.map((_, i) => (
                <button key={i} onClick={() => setActive(i)} aria-label={`Go to ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${i === active ? "w-6 bg-warning" : "w-2 bg-white/30"}`} />
              ))}
            </div>
            <button onClick={next} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-smooth hover:bg-white/10">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
