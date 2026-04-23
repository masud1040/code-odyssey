import { Users, GraduationCap, Building2 } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export const Stats = () => {
  const { settings } = useSiteSettings();
  const stats = [
    { icon: Users, value: settings.stat1_value, label: settings.stat1_label, color: "text-primary" },
    { icon: GraduationCap, value: settings.stat2_value, label: settings.stat2_label, color: "text-success" },
    { icon: Building2, value: settings.stat3_value, label: settings.stat3_label, color: "text-warning" },
  ];
  return (
    <section className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <h2 className="mx-auto mb-12 max-w-2xl text-center text-3xl font-extrabold md:text-4xl">
          {settings.company_name}-এর এই এক্সাইটিং{" "}
          <span className="text-gradient underline decoration-primary/40 underline-offset-8">জার্নির মাধ্যমে...</span>
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((s, i) => (
            <div key={i} className="group rounded-3xl border border-border bg-card p-8 text-center shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-soft transition-bounce group-hover:scale-110">
                <s.icon className={`h-8 w-8 ${s.color}`} />
              </div>
              <p className={`text-4xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="mt-2 text-sm font-medium text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
