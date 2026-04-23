import { useEffect, useRef, useState } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Review = { id: string; name: string; role: string; quote: string; rating: number | null; initials: string };

export const Testimonials = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    supabase.from("testimonials").select("*").order("sort_order").then(({ data }) => setReviews((data as Review[]) || []));
  }, []);

  useEffect(() => {
    if (reviews.length < 2 || paused) return;
    const t = setInterval(() => setActive((a) => (a + 1) % reviews.length), 4000);
    return () => clearInterval(t);
  }, [reviews.length, paused]);

  const next = () => setActive((a) => (a + 1) % reviews.length);
  const prev = () => setActive((a) => (a - 1 + reviews.length) % reviews.length);

  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  return (
    <section id="testimonials" className="relative overflow-hidden bg-gradient-deep py-20 text-primary-foreground">
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-primary-glow/20 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-primary/30 blur-3xl animate-pulse" style={{ animationDelay: "1.5s" }} />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">সফলতার <span className="text-warning">গল্প শোনো</span></h2>
          <p className="mt-4 text-primary-foreground/70">Hear from our successful students who built their careers</p>
        </div>

        {reviews.length > 0 && (
          <div
            className="relative mx-auto h-[360px] max-w-2xl select-none sm:h-[320px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            style={{ perspective: "1200px" }}
          >
            {reviews.map((r, i) => {
              const offset = (i - active + reviews.length) % reviews.length;
              const isTop = offset === 0;
              const visible = offset < 4;
              // Smooth stacked layering — depth via translateY, scale, rotateX, blur
              const ty = offset * 22;
              const scale = 1 - offset * 0.06;
              const rotX = offset * 4;
              const opacity = visible ? 1 - offset * 0.22 : 0;
              const blur = offset === 0 ? 0 : Math.min(offset * 1.2, 3);
              const z = reviews.length - offset;
              return (
                <div
                  key={r.id}
                  className="absolute inset-x-0 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-elegant backdrop-blur-md md:p-8"
                  style={{
                    transform: `translateY(${ty}px) scale(${scale}) rotateX(${rotX}deg)`,
                    opacity,
                    filter: `blur(${blur}px)`,
                    zIndex: z,
                    pointerEvents: isTop ? "auto" : "none",
                    transformOrigin: "top center",
                    transition: "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease, filter 500ms ease",
                    willChange: "transform, opacity, filter",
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
            <button onClick={prev} aria-label="Previous" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-smooth hover:scale-110 hover:bg-white/10">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-1.5">
              {reviews.map((_, i) => (
                <button key={i} onClick={() => setActive(i)} aria-label={`Go to ${i + 1}`}
                  className={`h-2 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-warning" : "w-2 bg-white/30 hover:bg-white/50"}`} />
              ))}
            </div>
            <button onClick={next} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-smooth hover:scale-110 hover:bg-white/10">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
