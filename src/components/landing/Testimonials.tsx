import { Star, Quote } from "lucide-react";

const reviews = [
  {
    name: "Salman Siddique Jewel",
    role: "Batch 5 · 2★ Codeforces",
    rating: 1572,
    quote: "Phitron-এ join করার পর আমার problem solving skill অনেক improve হয়েছে। এখন Codeforces-এ regular contest দিই।",
    initials: "SJ",
  },
  {
    name: "Asif Ahmed Khan",
    role: "Batch 5 · Pupil",
    rating: 1438,
    quote: "Mentor-দের 1:1 support আর live class-এর কোয়ালিটি অসাধারণ। প্রবলেম stuck হলেই সাথে সাথে solution পাই।",
    initials: "AA",
  },
  {
    name: "Md Ariful Islam",
    role: "Batch 5 · 2★ Coder",
    rating: 1513,
    quote: "Structured curriculum আর dedicated community — দুটোই Phitron-এ পাবে। আমার career journey এখান থেকেই শুরু।",
    initials: "MA",
  },
  {
    name: "Md Shahjalal",
    role: "Software Engineer · RedQ",
    rating: null,
    quote: "Phitron-এর course শেষ করে এখন full-time SE হিসেবে কাজ করছি। DSA-র base এত strong হয়েছে যে interview easy লাগে।",
    initials: "MS",
  },
];

export const Testimonials = () => {
  return (
    <section id="testimonials" className="relative overflow-hidden bg-gradient-deep py-20 text-primary-foreground">
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-primary-glow/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            সফলতার <span className="text-warning">গল্প শোনো</span>
          </h2>
          <p className="mt-4 text-primary-foreground/70">
            Hear from our successful students who built their careers with Phitron
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((r, i) => (
            <div
              key={i}
              className="group rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-smooth hover:-translate-y-1 hover:bg-white/10"
            >
              <Quote className="h-8 w-8 text-warning/60" />
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/90">"{r.quote}"</p>

              <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-primary text-base font-bold shadow-glow">
                  {r.initials}
                </div>
                <div className="flex-1">
                  <p className="font-bold">{r.name}</p>
                  <p className="text-xs text-primary-foreground/60">{r.role}</p>
                </div>
                {r.rating && (
                  <div className="flex items-center gap-1 rounded-full bg-warning/20 px-3 py-1 text-xs font-bold text-warning">
                    <Star className="h-3 w-3 fill-warning" />
                    {r.rating}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
