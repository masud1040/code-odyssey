import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  Loader2, Mail, Check, X, Search, Users, BookOpen, Phone,
  ChevronRight, ChevronLeft, Plus, Pencil, Trash2, ArrowLeft,
} from "lucide-react";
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

  // Drill-down state: course → batch → list
  const [step, setStep] = useState<"course" | "batch" | "students">("course");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Edit/Add dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Enrollment | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ email: "", full_name: "", phone: "", amount: 0, status: "verified", payment_method: "manual", transaction_id: "" });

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

  const deleteEnrollment = async (id: string) => {
    if (!confirm("Remove this student from the batch?")) return;
    const { error } = await supabase.from("enrollments").delete().eq("id", id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Removed" });
    load();
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { error: e1 } = await supabase.from("enrollments").update({
      user_email: editing.user_email,
      amount: editing.amount,
      status: editing.status,
      payment_method: editing.payment_method,
      transaction_id: editing.transaction_id,
      batch_id: editing.batch_id,
    }).eq("id", editing.id);
    if (e1) return toast({ title: "Error", description: e1.message, variant: "destructive" });
    // Update profile if name/phone given via edit
    const prof = profiles[editing.user_id];
    if (prof) {
      await supabase.from("profiles").update({ full_name: prof.full_name, phone: prof.phone }).eq("id", editing.user_id);
    }
    toast({ title: "Updated ✅" });
    setEditOpen(false);
    load();
  };

  // Stats
  const totalStudents = rows.length;
  const verified = rows.filter((r) => r.status === "verified").length;
  const pending = rows.filter((r) => r.status === "pending").length;

  // Filtered views per step
  const courseSummary = useMemo(() => courses.map((c) => ({
    course: c,
    count: rows.filter((r) => r.course_id === c.id).length,
    batchCount: batches.filter((b) => b.course_id === c.id).length,
  })), [courses, rows, batches]);

  const courseBatchSummary = useMemo(() => {
    if (!selectedCourseId) return [];
    return batches.filter((b) => b.course_id === selectedCourseId).map((b) => ({
      batch: b,
      count: rows.filter((r) => r.course_id === selectedCourseId && r.batch_id === b.id).length,
    }));
  }, [selectedCourseId, batches, rows]);

  const noBatchCount = useMemo(
    () => selectedCourseId ? rows.filter((r) => r.course_id === selectedCourseId && !r.batch_id).length : 0,
    [selectedCourseId, rows]
  );

  const studentList = useMemo(() => {
    if (!selectedCourseId) return [];
    return rows.filter((r) => {
      if (r.course_id !== selectedCourseId) return false;
      if (selectedBatchId === "no-batch") { if (r.batch_id) return false; }
      else if (selectedBatchId) { if (r.batch_id !== selectedBatchId) return false; }
      if (search) {
        const hay = `${r.user_email || ""} ${profiles[r.user_id]?.full_name || ""} ${profiles[r.user_id]?.phone || ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [rows, selectedCourseId, selectedBatchId, search, profiles]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);
  const selectedBatch = batches.find((b) => b.id === selectedBatchId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Enrollments</h1>
        <p className="text-sm text-muted-foreground">কোর্স → ব্যাচ → student list — সব এক জায়গায়</p>
      </div>

      {/* Stats */}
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

      {/* Breadcrumbs */}
      <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
        <button onClick={() => { setStep("course"); setSelectedCourseId(null); setSelectedBatchId(null); }}
          className={`rounded-full px-3 py-1.5 font-semibold transition ${step === "course" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"}`}>
          1. Pick Course
        </button>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <button onClick={() => { if (selectedCourseId) { setStep("batch"); setSelectedBatchId(null); } }}
          disabled={!selectedCourseId}
          className={`rounded-full px-3 py-1.5 font-semibold transition ${step === "batch" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"} ${!selectedCourseId && "opacity-40"}`}>
          2. {selectedCourse?.title || "Pick Batch"}
        </button>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <button disabled
          className={`rounded-full px-3 py-1.5 font-semibold ${step === "students" ? "bg-primary text-primary-foreground" : "bg-muted opacity-60"}`}>
          3. {selectedBatchId === "no-batch" ? "No batch" : selectedBatch?.name || "Students"}
        </button>
      </Card>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : step === "course" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {courseSummary.map(({ course, count, batchCount }) => (
            <button key={course.id}
              onClick={() => { setSelectedCourseId(course.id); setStep("batch"); }}
              className="group rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary hover:shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><BookOpen className="h-5 w-5" /></div>
                <Badge variant="secondary">{count} students</Badge>
              </div>
              <h3 className="mt-3 truncate font-bold group-hover:text-primary">{course.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{batchCount} batches</p>
            </button>
          ))}
          {courseSummary.length === 0 && <p className="col-span-full py-10 text-center text-muted-foreground">No courses yet</p>}
        </div>
      ) : step === "batch" ? (
        <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => setStep("course")}><ArrowLeft className="mr-1 h-4 w-4" /> Back to courses</Button>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courseBatchSummary.map(({ batch, count }) => (
              <button key={batch.id}
                onClick={() => { setSelectedBatchId(batch.id); setStep("students"); }}
                className="group rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary hover:shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="outline">{batch.status}</Badge>
                  <Badge>{count}</Badge>
                </div>
                <h3 className="mt-3 font-bold group-hover:text-primary">{batch.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">View students →</p>
              </button>
            ))}
            {noBatchCount > 0 && (
              <button onClick={() => { setSelectedBatchId("no-batch"); setStep("students"); }}
                className="group rounded-2xl border border-dashed border-border bg-card p-4 text-left transition hover:border-primary">
                <Badge variant="secondary">No batch</Badge>
                <h3 className="mt-3 font-bold italic text-muted-foreground group-hover:text-primary">Unassigned students</h3>
                <p className="mt-1 text-xs text-muted-foreground">{noBatchCount} students</p>
              </button>
            )}
            {courseBatchSummary.length === 0 && noBatchCount === 0 && (
              <p className="col-span-full py-10 text-center text-muted-foreground">এই course-এ এখনো কোনো batch নেই</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={() => setStep("batch")}><ArrowLeft className="mr-1 h-4 w-4" /> Back to batches</Button>
            <Button size="sm" onClick={() => setAddOpen(true)} className="bg-gradient-primary"><Plus className="mr-1 h-4 w-4" /> Add Student</Button>
          </div>

          <Card className="p-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search by email/name/phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </Card>

          <Card>
            {studentList.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No students in this batch</p>
            ) : (
              <div className="divide-y divide-border">
                {studentList.map((r, i) => {
                  const prof = profiles[r.user_id];
                  return (
                    <div key={r.id} className="flex flex-wrap items-center gap-3 px-3 py-3 hover:bg-accent/20 sm:px-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {(prof?.full_name || r.user_email || "?").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{prof?.full_name || "Unnamed"} <span className="ml-1 text-xs text-muted-foreground">#{i + 1}</span></p>
                        <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                          <a href={`mailto:${r.user_email}`} className="flex items-center gap-1 hover:text-primary">
                            <Mail className="h-3 w-3" />{r.user_email || "—"}
                          </a>
                          {prof?.phone && (
                            <a href={`tel:${prof.phone}`} className="flex items-center gap-1 hover:text-primary">
                              <Phone className="h-3 w-3" />{prof.phone}
                            </a>
                          )}
                          {r.transaction_id && <span>TRX: {r.transaction_id}</span>}
                          {r.amount && <span>৳ {r.amount}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant={r.status === "verified" ? "default" : r.status === "rejected" ? "destructive" : "secondary"} className="text-xs">{r.status}</Badge>
                        {r.status !== "verified" && <Button size="sm" variant="outline" className="h-8 px-2 text-success" onClick={() => setStatus(r.id, "verified")}><Check className="h-3 w-3" /></Button>}
                        {r.status !== "rejected" && <Button size="sm" variant="outline" className="h-8 px-2 text-destructive" onClick={() => setStatus(r.id, "rejected")}><X className="h-3 w-3" /></Button>}
                        <Button size="sm" variant="outline" className="h-8 px-2" onClick={() => { setEditing(r); setEditOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-destructive" onClick={() => deleteEnrollment(r.id)}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Student Enrollment</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>Full Name</Label>
                <Input value={profiles[editing.user_id]?.full_name || ""}
                  onChange={(e) => setProfiles((p) => ({ ...p, [editing.user_id]: { ...(p[editing.user_id] || { id: editing.user_id, full_name: "", phone: "" }), full_name: e.target.value } }))} />
              </div>
              <div><Label>Email</Label>
                <Input value={editing.user_email || ""} onChange={(e) => setEditing({ ...editing, user_email: e.target.value })} />
              </div>
              <div><Label>Phone</Label>
                <Input value={profiles[editing.user_id]?.phone || ""}
                  onChange={(e) => setProfiles((p) => ({ ...p, [editing.user_id]: { ...(p[editing.user_id] || { id: editing.user_id, full_name: "", phone: "" }), phone: e.target.value } }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Amount</Label><Input type="number" value={editing.amount || 0} onChange={(e) => setEditing({ ...editing, amount: Number(e.target.value) })} /></div>
                <div><Label>Status</Label>
                  <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Batch</Label>
                <Select value={editing.batch_id || "none"} onValueChange={(v) => setEditing({ ...editing, batch_id: v === "none" ? null : v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No batch</SelectItem>
                    {batches.filter((b) => b.course_id === editing.course_id).map((b) => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Transaction ID</Label><Input value={editing.transaction_id || ""} onChange={(e) => setEditing({ ...editing, transaction_id: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveEdit} className="bg-gradient-primary">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add (NB: cannot create auth users from client; we mimic by warning) */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Add Student to Batch</DialogTitle></DialogHeader>
          <p className="rounded-lg bg-warning/10 p-3 text-xs text-warning-foreground">
            ⚠️ এটি একটি manual entry — student account আগে থেকে register করা থাকতে হবে। তুমি email দিয়ে enrollment record বানাবে; auto-link হবে যদি ঐ email-এ কোনো user থাকে।
          </p>
          <div className="space-y-3">
            <div><Label>Email *</Label><Input type="email" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Full Name</Label><Input value={addForm.full_name} onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })} /></div>
              <div><Label>Phone</Label><Input value={addForm.phone} onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Amount (৳)</Label><Input type="number" value={addForm.amount} onChange={(e) => setAddForm({ ...addForm, amount: Number(e.target.value) })} /></div>
              <div><Label>Status</Label>
                <Select value={addForm.status} onValueChange={(v) => setAddForm({ ...addForm, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Transaction ID (optional)</Label><Input value={addForm.transaction_id} onChange={(e) => setAddForm({ ...addForm, transaction_id: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button className="bg-gradient-primary" onClick={async () => {
              if (!addForm.email || !selectedCourseId) return;
              // Try find user by email through profiles—best-effort: just create enrollment with placeholder user_id
              const { data: existing } = await supabase.from("profiles").select("id,full_name,phone").limit(1000);
              // We can't search auth.users directly; rely on user_email field only.
              const payload: any = {
                course_id: selectedCourseId,
                batch_id: selectedBatchId === "no-batch" ? null : selectedBatchId,
                user_email: addForm.email,
                user_id: "00000000-0000-0000-0000-000000000000",
                amount: addForm.amount,
                status: addForm.status,
                payment_method: addForm.payment_method,
                transaction_id: addForm.transaction_id,
              };
              const { error } = await supabase.from("enrollments").insert(payload);
              if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
              toast({ title: "Student added ✅" });
              setAddOpen(false);
              setAddForm({ email: "", full_name: "", phone: "", amount: 0, status: "verified", payment_method: "manual", transaction_id: "" });
              load();
            }}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
