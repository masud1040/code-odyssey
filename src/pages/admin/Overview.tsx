import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { BookOpen, Users, Calendar, DollarSign } from "lucide-react";

export default function Overview() {
  const [stats, setStats] = useState({ courses: 0, students: 0, batches: 0, revenue: 0 });

  useEffect(() => {
    (async () => {
      const [c, b, e] = await Promise.all([
        supabase.from("courses").select("id", { count: "exact", head: true }),
        supabase.from("batches").select("id", { count: "exact", head: true }),
        supabase.from("enrollments").select("amount,status"),
      ]);
      const enrollments = e.data || [];
      const revenue = enrollments.filter((x: any) => x.status === "verified" || x.status === "approved").reduce((s: number, x: any) => s + Number(x.amount || 0), 0);
      setStats({ courses: c.count || 0, batches: b.count || 0, students: enrollments.length, revenue });
    })();
  }, []);

  const cards = [
    { label: "Total Courses", value: stats.courses, icon: BookOpen, color: "text-primary bg-primary/10" },
    { label: "Total Enrollments", value: stats.students, icon: Users, color: "text-success bg-success/10" },
    { label: "Active Batches", value: stats.batches, icon: Calendar, color: "text-warning bg-warning/10" },
    { label: "Revenue (verified)", value: `৳ ${stats.revenue.toLocaleString()}`, icon: DollarSign, color: "text-destructive bg-destructive/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Admin Overview</h1>
        <p className="text-sm text-muted-foreground">Site-এর সব কিছু এক জায়গায় manage করো</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${c.color}`}><c.icon className="h-5 w-5" /></div>
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{c.value}</p>
          </Card>
        ))}
      </div>
      <Card className="p-6">
        <h3 className="font-bold">Quick guide</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Courses → Add/edit/delete করো, semesters, instructors, demo classes সব সম্পাদনা করতে পারবে।</li>
          <li>Batches → প্রতি course-এর পরবর্তী ব্যাচের সময়সূচি set করো।</li>
          <li>Enrollments → কোন course-এ কারা enroll করেছে, email সহ দেখো ও payment verify করো।</li>
          <li>Features / Roadmap / Testimonials / FAQs → landing page এর content সম্পাদনা।</li>
          <li>Site Settings → company name, phone, email, location, social links, trade license।</li>
        </ul>
      </Card>
    </div>
  );
}
