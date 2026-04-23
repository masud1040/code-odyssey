import { Button } from "@/components/ui/button";
import { ArrowRight, Phone } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export const CTA = () => {
  const { settings } = useSiteSettings();
  const scrollToCourses = () => document.querySelector("#courses")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-primary p-10 text-center text-primary-foreground shadow-elegant md:p-16">
          <div className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 -bottom-20 h-60 w-60 rounded-full bg-warning/20 blur-3xl" />

          <h2 className="relative text-3xl font-extrabold md:text-5xl">তুমি রেডি তো...?</h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-primary-foreground/90">
            একজন দক্ষ প্রোগ্রামার হতে চাইলে এই কোর্সে join করো। শিখতে গেলে যা যা
            লাগবে, সব আমরা provide করব — তোমার শুধু লেগে থাকতে হবে।
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" variant="secondary" className="group bg-background text-primary shadow-elegant hover:bg-background/90" onClick={scrollToCourses}>
              Enroll Now
              <ArrowRight className="ml-2 h-4 w-4 transition-smooth group-hover:translate-x-1" />
            </Button>
            <a href={`tel:${settings.counselling_phone}`}>
              <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-primary-foreground backdrop-blur hover:bg-white/20 hover:text-primary-foreground">
                <Phone className="mr-2 h-4 w-4" />
                Free Counselling: {settings.counselling_phone}
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
