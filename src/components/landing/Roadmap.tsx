import { Sparkles, Code2, Rocket, Trophy } from "lucide-react";

const steps = [
  {
    icon: Sparkles,
    level: "Beginner",
    title: "Programming Foundation",
    desc: "C language, syntax, variables, loops, functions — শূন্য থেকে শুরু।",
  },
  {
    icon: Code2,
    level: "Intermediate",
    title: "Data Structures & C++",
    desc: "Arrays, Linked lists, Stacks, Queues, Trees — DSA ভিত্তি গড়ো।",
  },
  {
    icon: Rocket,
    level: "Advanced",
    title: "Problem Solving + DSA",
    desc: "Codeforces, LeetCode-এ contest দাও। 500+ problem solve করো।",
  },
  {
    icon: Trophy,
    level: "Expert",
    title: "Job-Ready Engineer",
    desc: "System design, projects, interview prep — top company-তে job পাও।",
  },
];

export const Roadmap = () => {
  return (
    <section id="roadmap" className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            Learning <span className="text-gradient">Roadmap</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Beginner থেকে Advanced — clear path-এ এগিয়ে যাও
          </p>
        </div>

        <div className="relative mx-auto max-w-4xl">
          {/* vertical line */}
          <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary-glow to-primary/20 md:left-1/2 md:-translate-x-1/2" />

          <div className="space-y-8">
            {steps.map((s, i) => (
              <div
                key={i}
                className={`relative flex items-start gap-5 md:gap-0 ${
                  i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                {/* dot */}
                <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant md:absolute md:left-1/2 md:-translate-x-1/2">
                  <s.icon className="h-6 w-6" />
                </div>

                <div className={`flex-1 rounded-3xl border border-border bg-card p-6 shadow-soft transition-smooth hover:-translate-y-1 hover:border-primary/40 hover:shadow-card md:max-w-[calc(50%-3rem)] ${
                  i % 2 === 0 ? "md:mr-auto md:pr-8" : "md:ml-auto md:pl-8"
                }`}>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">{s.level}</p>
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
