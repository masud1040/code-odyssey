import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, ArrowRight, Code, Database, Cpu } from "lucide-react";

const courses = [
  {
    icon: Code,
    title: "CSE Fundamentals with Phitron",
    desc: "C, C++, Problem solving, Data Structures & Algorithms — মূল ভিত্তি গড়ে তোলো।",
    price: "৳ 12,000",
    duration: "6 months",
    students: "1.2k+",
    tag: "Most Popular",
    gradient: "from-primary/10 to-primary-glow/10",
  },
  {
    icon: Database,
    title: "Software Development Project (FastAPI)",
    desc: "Modern backend development with AI-powered frontend, REST APIs and real projects.",
    price: "৳ 15,000",
    duration: "5 months",
    students: "800+",
    tag: "New",
    gradient: "from-success/10 to-primary/10",
  },
  {
    icon: Cpu,
    title: "Competitive Programming Track",
    desc: "Codeforces Pupil থেকে CodeChef 2-3 Star পর্যন্ত — মেন্টরশিপসহ পূর্ণ গাইডলাইন।",
    price: "৳ 18,000",
    duration: "8 months",
    students: "500+",
    tag: "Advanced",
    gradient: "from-warning/10 to-destructive/10",
  },
];

export const Courses = () => {
  return (
    <section id="courses" className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <Badge variant="secondary" className="mb-3 bg-primary/10 text-primary hover:bg-primary/20">Our Courses</Badge>
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            Choose your <span className="text-gradient">learning path</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Industry-grade curriculum designed for real-world success
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c, i) => (
            <article
              key={i}
              className="group relative overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-smooth hover:-translate-y-2 hover:border-primary/40 hover:shadow-elegant"
            >
              <div className={`relative h-40 bg-gradient-to-br ${c.gradient} flex items-center justify-center`}>
                <c.icon className="h-16 w-16 text-primary opacity-80 transition-bounce group-hover:scale-110" strokeWidth={1.5} />
                <Badge className="absolute right-3 top-3 bg-background text-primary shadow-soft">{c.tag}</Badge>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold leading-snug">{c.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{c.desc}</p>

                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {c.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> {c.students}
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <p className="text-xl font-extrabold text-primary">{c.price}</p>
                  <Button size="sm" variant="ghost" className="group/btn text-primary hover:bg-primary/10">
                    Enroll
                    <ArrowRight className="ml-1 h-4 w-4 transition-smooth group-hover/btn:translate-x-1" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
