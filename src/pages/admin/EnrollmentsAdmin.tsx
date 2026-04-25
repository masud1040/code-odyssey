import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Loader2, Mail, Check, X, Search, Users, BookOpen, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Enrollment = {
  id: string; user_id: string; course_id: string; batch_id: string | null;
  amount: number | null; status: string; payment_method: string | null; transaction_id: string | null;
  created_at: string; user_email: string | null;
};
type Profile = { id: string; full_name: string | null; phone: string | null };
type Course = { id: string; title: string };
type Batch = { id: string; name: string; course_id: string; status: string };

export default function EnrollmentsAdmin() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Enrollment[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grouped" | "table">("grouped");

  const load = async () => {
    setLoading(true);
    const [e, c, b] = await Promise.all([
      supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
      supabase.from("courses").select("id,title").order("sort_order"),
      supabase.from("batches").select("id,name,course_id,status").order("name"),
    ]);
    const enr = (e.data as Enrollment[]) || [];
    setRows(enr);
    setCourses(c.data || []);
    setBatches((b.data as any) || []);
    const userIds = Array.from(new Set(enr.map((x) => x.user_id)));
    if (userIds.length) {
      const { data: profs } = await supabase.from("profiles").select("id,full_name,phone").in("id", userIds);
      const map: Record<string, Profile> = {};
      (profs || []).forEach((p: any) => map[p.id] = p);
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

  const filtered = useMemo(() => rows.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (search) {
      const hay = `${r.user_email || ""} ${profiles[r.user_id]?.full_name || ""} ${r.transaction_id || ""}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  }), [rows, filterStatus, search, profiles]);

  // Build grouped: course -> batch -> enrollments
  const grouped = useMemo(() => {
    return courses.map((course) => {
      const courseEnrollments = filtered.filter((r) => r.course_id === course.id);
      const courseBatches = batches.filter((b) => b.course_id === course.id);
      const batchGroups = courseBatches.map((batch) => ({
        batch,
        students: courseEnrollments.filter((r) => r.batch_id === batch.id),
      }));
      const noBatch = courseEnrollments.filter((r) => !r.batch_id);
      return { course, batchGroups, noBatch, total: courseEnrollments.length };
    });
  }, [courses, batches, filtered]);

  const totalStudents = filtered.length;
  const verified = filtered.filter((r) => r.status === "verified").length;
  const pending = filtered.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Enrollments</h1>
        <p className="text-sm text-muted-foreground">কোর্স ও ব্যাচ অনুযায়ী enroll-করা সব student দেখো</p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
          <div><p className="text-xs text-muted-foreground">Total Students</p><p className="text-2xl font-extrabold">{totalStudents}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10"><Check className="h-5 w-5 text-success" /></div>
          <div><p className="text-xs text-muted-foreground">Verified</p><p className="text-2xl font-extrabold text-success">{verified}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10"><BookOpen className="h-5 w-5 text-warning" /></div>
          <div><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-extrabold text-warning">{pending}</p></div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search email/name/trx..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-1 rounded-lg border border-border p-1">
            <Button size="sm" variant={view === "grouped" ? "default" : "ghost"} className="flex-1" onClick={() => setView("grouped")}>By Course/Batch</Button>
            <Button size="sm" variant={view === "table" ? "default" : "ghost"} className="flex-1" onClick={() => setView("table")}>Table</Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : view === "grouped" ? (
        <div className="space-y-4">
          {grouped.map(({ course, batchGroups, noBatch, total }) => (
            <Card key={course.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <h3 className="font-bold">{course.title}</h3>
                </div>
                <Badge variant="secondary">{total} students</Badge>
              </div>

              {total === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">No enrollments yet</p>
              ) : (
                <Accordion type="multiple" defaultValue={batchGroups.filter((bg) => bg.students.length > 0).map((bg) => bg.batch.id)}>
                  {batchGroups.map(({ batch, students }) => (
                    <AccordionItem key={batch.id} value={batch.id} className="border-b border-border last:border-0">
                      <AccordionTrigger className="px-4 py-3 hover:bg-accent/30 hover:no-underline">
                        <div className="flex flex-1 items-center justify-between gap-2 pr-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{batch.name}</span>
                            <Badge variant="outline" className="text-xs">{batch.status}</Badge>
                          </div>
                          <Badge variant={students.length ? "default" : "secondary"}>{students.length}</Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="bg-muted/10 p-0">
                        <StudentList rows={students} profiles={profiles} setStatus={setStatus} />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                  {noBatch.length > 0 && (
                    <AccordionItem value="no-batch" className="border-b-0">
                      <AccordionTrigger className="px-4 py-3 hover:bg-accent/30 hover:no-underline">
                        <div className="flex flex-1 items-center justify-between gap-2 pr-3">
                          <span className="font-semibold text-muted-foreground italic">No batch assigned</span>
                          <Badge variant="outline">{noBatch.length}</Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="bg-muted/10 p-0">
                        <StudentList rows={noBatch} profiles={profiles} setStatus={setStatus} />
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
              )}
            </Card>
          ))}
        </div>
      ) : (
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
                  </td>
                  <td className="px-4 py-3 text-xs">{courses.find((c) => c.id === r.course_id)?.title || r.course_id}</td>
                  <td className="px-4 py-3 text-xs">{batches.find((b) => b.id === r.batch_id)?.name || "—"}</td>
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

const StudentList = ({
  rows, profiles, setStatus,
}: { rows: Enrollment[]; profiles: Record<string, Profile>; setStatus: (id: string, status: string) => void }) => {
  if (rows.length === 0) return <p className="px-4 py-6 text-center text-sm text-muted-foreground">No students in this batch</p>;
  return (
    <div className="divide-y divide-border">
      {rows.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-accent/20">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{profiles[r.user_id]?.full_name || "Unnamed"}</p>
            <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              <a href={`mailto:${r.user_email}`} className="flex items-center gap-1 hover:text-primary">
                <Mail className="h-3 w-3" />{r.user_email || "—"}
              </a>
              {profiles[r.user_id]?.phone && (
                <a href={`tel:${profiles[r.user_id]?.phone}`} className="flex items-center gap-1 hover:text-primary">
                  <Phone className="h-3 w-3" />{profiles[r.user_id]?.phone}
                </a>
              )}
              {r.transaction_id && <span>TRX: {r.transaction_id}</span>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={r.status === "verified" ? "default" : r.status === "rejected" ? "destructive" : "secondary"} className="text-xs">{r.status}</Badge>
            {r.status !== "verified" && <Button size="sm" variant="outline" className="h-7 px-2 text-success" onClick={() => setStatus(r.id, "verified")}><Check className="h-3 w-3" /></Button>}
            {r.status !== "rejected" && <Button size="sm" variant="outline" className="h-7 px-2 text-destructive" onClick={() => setStatus(r.id, "rejected")}><X className="h-3 w-3" /></Button>}
          </div>
        </div>
      ))}
    </div>
  );
};
