import { Button } from "@/components/ui/button";
import { ArrowRight, PlayCircle, Calendar, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import heroImg from "@/assets/hero-illustration.jpg";
import { DemoClassModal } from "@/components/DemoClassModal";
import { coursesData } from "@/data/courses";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const STATUS_STYLES: Record<string, string> = {
  open: "border-primary/20 bg-primary/5 text-primary",
  closed: "border-destructive/20 bg-destructive/5 text-destructive",
  upcoming: "border-warning/30 bg-warning/10 text-warning",
};

export const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);
  const firstCourse = coursesData[0];
  const { settings } = useSiteSettings();

  const scrollToCourses = () => {
    document.querySelector("#courses")?.scrollIntoView({ behavior: "smooth" });
  };

  const badgeClass = STATUS_STYLES[settings.hero_badge_status] || STATUS_STYLES.open;
  const dotColor = settings.hero_badge_status === "closed" ? "bg-destructive" : settings.hero_badge_status === "upcoming" ? "bg-warning" : "bg-primary";

  return (
    <section className="relative overflow-hidden bg-gradient-hero">
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-40 h-80 w-80 rounded-full bg-primary-glow/10 blur-3xl" />

      <div className="container relative mx-auto px-4 pt-16 pb-12 md:pt-24 md:pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold animate-fade-up ${badgeClass}`}>
            <span className="relative flex h-2 w-2">
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${dotColor}`} />
              <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
            </span>
            {settings.hero_badge}
          </div>

          <h1 className="animate-fade-up text-4xl font-extrabold leading-tight tracking-tight md:text-6xl lg:text-7xl">
            Start Your <span className="text-gradient">Programming</span>
            <br />
            Journey, <span className="text-gradient">Secure</span> Your Career
          </h1>

          <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-base text-muted-foreground md:text-lg" style={{ animationDelay: "0.1s" }}>
            কম্পিটিটিভ প্রোগ্রামিং, প্রবলেম সলভিং, লজিক বিল্ডিং আর কোর প্রোগ্রামিং
            শিখো নাও সুপার সাপোর্টিভ প্ল্যাটফর্মে।
          </p>

          <div className="mt-8 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "0.2s" }}>
            <Button size="lg" className="group bg-gradient-primary shadow-elegant transition-smooth hover:shadow-glow" onClick={scrollToCourses}>
              Enroll Now
              <ArrowRight className="ml-2 h-4 w-4 transition-smooth group-hover:translate-x-1" />
            </Button>
            <Button size="lg" variant="outline" className="border-primary/30 hover:bg-primary/5" onClick={() => setDemoOpen(true)}>
              <PlayCircle className="mr-2 h-4 w-4" />
              Watch Demo Class
            </Button>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-3xl animate-fade-up rounded-3xl border border-primary/10 bg-card/80 p-6 shadow-card backdrop-blur md:p-8" style={{ animationDelay: "0.3s" }}>
          <h3 className="mb-5 text-center text-lg font-bold md:text-xl">পরবর্তী ব্যাচের সময়সূচি</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl bg-success/5 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Enrollment Start</p>
                <p className="text-sm font-bold">{settings.next_batch_start}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-destructive/5 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
                <Calendar className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Enrollment End</p>
                <p className="text-sm font-bold">{settings.next_batch_end}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-4xl animate-fade-up" style={{ animationDelay: "0.4s" }}>
          <div className="relative overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-primary/5 to-primary-glow/5 shadow-elegant aspect-video">
            {settings.hero_banner_enabled || !settings.hero_video_url ? (
              <>
                <img src={heroImg} alt="ZEMON CSE Fundamentals With Hottered" className="h-full w-full object-cover" />
                <button className="absolute inset-0 flex items-center justify-center group" aria-label="Play intro video" onClick={() => setDemoOpen(true)}>
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-background/90 shadow-elegant backdrop-blur transition-bounce group-hover:scale-110 md:h-20 md:w-20">
                    <PlayCircle className="h-10 w-10 text-primary md:h-12 md:w-12" />
                  </span>
                </button>
              </>
            ) : (() => {
              const url = settings.hero_video_url;
              const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
              const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
              const src = yt ? `https://www.youtube.com/embed/${yt[1]}` : drive ? `https://drive.google.com/file/d/${drive[1]}/preview` : url;
              const isEmbed = yt || drive || /\.(youtube|vimeo)/i.test(url);
              return isEmbed ? (
                <iframe src={src} title="Hero video" className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              ) : (
                <video src={url} controls className="h-full w-full object-cover" />
              );
            })()}
          </div>
        </div>
      </div>

      <DemoClassModal open={demoOpen} onClose={() => setDemoOpen(false)} demoClasses={firstCourse.demoClasses} courseTitle={firstCourse.title} />
    </section>
  );
};
