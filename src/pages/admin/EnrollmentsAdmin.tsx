import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Mail, Check, X, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Enrollment = {
  id: string; user_id: string; course_id: string; batch_id: string | null;
  amount: number | null; status: string; payment_method: string | null; transaction_id: string | null;
  created_at: string; user_email: string | null;
};

export default function EnrollmentsAdmin() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Enrollment[]>([]);
  const [profiles, setProfiles] = useState<Record<string, { full_name: string | null; phone: string | null }>>({});
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [batches, setBatches] = useState<{ id: string; name: string; course_id: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCourse, setFilterCourse] = useState<string>("all");
  const [filterBatch, setFilterBatch] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    const [e, c, b] = await Promise.all([
      supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
      supabase.from("courses").select("id,title").order("sort_order"),
      supabase.from("batches").select("id,name,course_id"),
    ]);
    const enr = (e.data as Enrollment[]) || [];
    setRows(enr);
    setCourses(c.data || []);
    setBatches(b.data || []);
    const userIds = Array.from(new Set(enr.map((x) => x.user_id)));
    if (userIds.length) {
      const { data: profs } = await supabase.from("profiles").select("id,full_name,phone").in("id", userIds);
      const map: Record<string, any> = {};
      (profs || []).forEach((p: any) => map[p.id] = { full_name: p.full_name, phone: p.phone });
      setProfiles(map);
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("enrollments").update({ status }).eq("id", id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: `Marked ${status}` });
    load();
  };

  const courseTitle = (id: string) => courses.find((c) => c.id === id)?.title || id;
  const batchName = (id: string | null) => batches.find((x) => x.id === id)?.name || "—";

  const filtered = rows.filter((r) => {
    if (filterCourse !== "all" && r.course_id !== filterCourse) return false;
    if (filterBatch !== "all" && r.batch_id !== filterBatch) return false;
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (search) {
      const hay = `${r.user_email || ""} ${profiles[r.user_id]?.full_name || ""} ${r.transaction_id || ""}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  const counts = courses.map((c) => ({ ...c, count: rows.filter((r) => r.course_id === c.id).length }));

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold md:text-3xl">Enrollments</h1><p className="text-sm text-muted-foreground">কোন course/ব্যাচে কারা enroll করেছে — সাথে email</p></div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {counts.map((c) => (
          <Card key={c.id} className="flex items-center justify-between p-4">
            <div><p className="text-xs text-muted-foreground">{c.title}</p><p className="text-2xl font-extrabold text-primary">{c.count}</p></div>
            <Badge variant="secondary">students</Badge>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search email/name/trx..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <Select value={filterCourse} onValueChange={setFilterCourse}><SelectTrigger><SelectValue placeholder="Course" /></SelectTrigger><SelectContent><SelectItem value="all">All courses</SelectItem>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select>
          <Select value={filterBatch} onValueChange={setFilterBatch}><SelectTrigger><SelectValue placeholder="Batch" /></SelectTrigger><SelectContent><SelectItem value="all">All batches</SelectItem>{batches.filter((b) => filterCourse === "all" || b.course_id === filterCourse).map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}><SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="all">All status</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="verified">Verified</SelectItem><SelectItem value="rejected">Rejected</SelectItem></SelectContent></Select>
        </div>
      </Card>

      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <p className="font-medium">{profiles[r.user_id]?.full_name || "—"}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" /> {r.user_email || "—"}</p>
                    {profiles[r.user_id]?.phone && <p className="text-xs text-muted-foreground">{profiles[r.user_id]?.phone}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs">{courseTitle(r.course_id)}</td>
                  <td className="px-4 py-3 text-xs">{batchName(r.batch_id)}</td>
                  <td className="px-4 py-3 text-xs"><p>{r.payment_method || "—"}</p><p className="text-muted-foreground">{r.transaction_id || "—"}</p><p className="font-bold">৳ {r.amount || 0}</p></td>
                  <td className="px-4 py-3"><Badge variant={r.status === "verified" ? "default" : r.status === "rejected" ? "destructive" : "secondary"}>{r.status}</Badge></td>
                  <td className="px-4 py-3">
                    {r.status !== "verified" && <Button size="sm" variant="outline" className="mr-1 text-success" onClick={() => setStatus(r.id, "verified")}><Check className="h-3 w-3" /></Button>}
                    {r.status !== "rejected" && <Button size="sm" variant="outline" className="text-destructive" onClick={() => setStatus(r.id, "rejected")}><X className="h-3 w-3" /></Button>}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-muted-foreground">No enrollments found.</td></tr>}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
