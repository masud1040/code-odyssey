import { BookOpen, Users2, Lightbulb, FileCheck, Headphones, Globe } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Structured Learning",
    desc: "৮০+ মডিউল, ১০০০+ ভিডিও, ৪৫+ কনসেপচুয়াল সেশন — step-by-step curriculum।",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Users2,
    title: "1:1 Mentorship",
    desc: "একজন দক্ষ মেন্টর পাশে থাকবে — Google Meet-এ প্ল্যান সাজাবে, প্রবলেম সলভ করবে।",
    color: "bg-success/10 text-success",
  },
  {
    icon: Lightbulb,
    title: "Problem Solving Club",
    desc: "Codeforces, CodeChef, ICPC — XPSC ক্লাবে ৮০% মার্কসসহ এন্ট্রি পাও।",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: FileCheck,
    title: "Assignments & Quizzes",
    desc: "৮২ অ্যাসাইনমেন্ট ও weekly quizzes — কনসেপ্ট ক্লিয়ার রাখার সেরা উপায়।",
    color: "bg-destructive/10 text-destructive",
  },
  {
    icon: Headphones,
    title: "Live Support Sessions",
    desc: "দিনে ৩ বেলা লাইভ ক্লাসে সরাসরি প্রশ্ন করো, স্ক্রিন শেয়ার করে সমাধান নাও।",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Globe,
    title: "24/7 Community Support",
    desc: "ডেডিকেটেড ফেসবুক গ্রুপ ও হেল্পডেস্ক — সপ্তাহের ৭ দিন সমাধান পাও।",
    color: "bg-success/10 text-success",
  },
];

export const Features = () => {
  return (
    <section id="features" className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            এই কোর্সের <span className="text-gradient underline decoration-primary/40 underline-offset-8">Features!</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Unlimited help, guidance, and live problem-solving with our expert team
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div
              key={i}
              className="group rounded-3xl border border-border bg-card p-6 shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-card"
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${f.color} transition-bounce group-hover:scale-110`}>
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
