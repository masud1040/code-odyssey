import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Loader2, BookOpen, ArrowLeft, ChevronRight, ClipboardList, ExternalLink,
  AlertCircle, Save, Mail,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Course = { id: string; title: string };
type Batch = { id: string; name: string; course_id: string; status: string };
type Module = { id: string; course_id: string; batch_id: string | null; week_number: number; module_number: number; title: string };
type Lesson = { id: string; module_id: string; lesson_type: string; title: string };
type Submission = {
  id: string; user_id: string; lesson_id: string; content: string; link: string;
  status: string; marks: number | null; max_marks: number; feedback: string;
  recheck_requested: boolean; created_at: string; updated_at: string;
};
type Profile = { id: string; full_name: string | null; phone: string | null };
type Enrollment = { user_id: string; user_email: string | null; course_id: string; batch_id: string | null };

export default function AssignmentsAdmin() {
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [subs, setSubs] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  // drilldown
  const [step, setStep] = useState<"course" | "batch" | "assignment" | "submissions">("course");
  const [courseId, setCourseId] = useState<string | null>(null);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [lessonId, setLessonId] = useState<string | null>(null);

  // grading state
  const [grading, setGrading] = useState<Record<string, { marks: string; max_marks: string; feedback: string; saving: boolean }>>({});

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [c, b, e] = await Promise.all([
        supabase.from("courses").select("id,title").order("sort_order"),
        supabase.from("batches").select("id,name,course_id,status").order("name"),
        supabase.from("enrollments").select("user_id,user_email,course_id,batch_id"),
      ]);
      setCourses(c.data || []);
      setBatches((b.data as any) || []);
      setEnrollments((e.data as any) || []);
      setLoading(false);
    })();
  }, []);

  // Load modules + lessons (assignment only) when course/batch picked
  useEffect(() => {
    if (!courseId) return;
    (async () => {
      let q = supabase.from("course_modules").select("*").eq("course_id", courseId).order("sort_order");
      const { data: mods } = batchId ? await q.eq("batch_id", batchId) : await q.is("batch_id", null);
      const m = (mods as any) || [];
      setModules(m);
      if (m.length > 0) {
        const moduleIds = m.map((x: any) => x.id);
        const { data: ls } = await supabase.from("module_lessons")
          .select("id,module_id,lesson_type,title")
          .in("module_id", moduleIds).eq("lesson_type", "assignment").order("sort_order");
        setLessons((ls as any) || []);
      } else setLessons([]);
    })();
  }, [courseId, batchId]);

  // Load submissions for picked assignment
  useEffect(() => {
    if (!lessonId) return;
    (async () => {
      const { data } = await supabase.from("lesson_assignments").select("*").eq("lesson_id", lessonId).order("created_at", { ascending: false });
      const list = (data as any) || [];
      setSubs(list);
      const userIds = Array.from(new Set(list.map((s: any) => s.user_id))) as string[];
      if (userIds.length) {
        const { data: profs } = await supabase.from("profiles").select("id,full_name,phone").in("id", userIds);
        const map: Record<string, Profile> = {};
        (profs || []).forEach((p: any) => map[p.id] = p);
        setProfiles(map);
      }
      const g: Record<string, any> = {};
      list.forEach((s: any) => {
        g[s.id] = { marks: s.marks?.toString() || "", max_marks: (s.max_marks || 100).toString(), feedback: s.feedback || "", saving: false };
      });
      setGrading(g);
    })();
  }, [lessonId]);

  const courseSummary = useMemo(() => courses.map((c) => ({
    course: c, batchCount: batches.filter((b) => b.course_id === c.id).length,
  })), [courses, batches]);

  const courseBatches = useMemo(() => courseId ? batches.filter((b) => b.course_id === courseId) : [], [batches, courseId]);

  const moduleById = useMemo(() => Object.fromEntries(modules.map((m) => [m.id, m])), [modules]);
  const selectedLesson = lessons.find((l) => l.id === lessonId);
  const selectedModule = selectedLesson ? moduleById[selectedLesson.module_id] : null;

  const enrolledForBatch = useMemo(() => {
    if (!courseId) return [] as Enrollment[];
    return enrollments.filter((e) => e.course_id === courseId && (batchId ? e.batch_id === batchId : !e.batch_id));
  }, [enrollments, courseId, batchId]);

  const grade = async (subId: string) => {
    const g = grading[subId];
    if (!g) return;
    setGrading((p) => ({ ...p, [subId]: { ...p[subId], saving: true } }));
    const sub = subs.find((s) => s.id === subId);
    if (!sub) return;
    const marks = g.marks === "" ? null : Number(g.marks);
    const { error } = await supabase.from("lesson_assignments").update({
      marks, max_marks: Number(g.max_marks) || 100, feedback: g.feedback, status: "graded", recheck_requested: false,
    }).eq("id", subId);
    if (!error) {
      // notify student
      await supabase.from("notifications").insert({
        user_id: sub.user_id,
        title: `Assignment graded: ${selectedLesson?.title || ""}`,
        body: `You scored ${marks ?? 0}/${Number(g.max_marks) || 100}. ${g.feedback ? "Feedback: " + g.feedback : ""}`,
        link: "/dashboard",
      });
      toast({ title: "Graded ✅ — student notified" });
      // refresh
      const { data } = await supabase.from("lesson_assignments").select("*").eq("lesson_id", lessonId!).order("created_at", { ascending: false });
      setSubs((data as any) || []);
    } else toast({ title: "Error", description: error.message, variant: "destructive" });
    setGrading((p) => ({ ...p, [subId]: { ...p[subId], saving: false } }));
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Assignments</h1>
        <p className="text-sm text-muted-foreground">Course → Batch → Assignment — submissions দেখো, marks দাও, feedback দাও</p>
      </div>

      {/* Breadcrumbs */}
      <Card className="flex flex-wrap items-center gap-2 p-3 text-xs">
        <button onClick={() => { setStep("course"); setCourseId(null); setBatchId(null); setLessonId(null); }}
          className={`rounded-full px-3 py-1.5 font-semibold ${step === "course" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"}`}>
          1. Course
        </button>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <button onClick={() => { if (courseId) { setStep("batch"); setBatchId(null); setLessonId(null); } }} disabled={!courseId}
          className={`rounded-full px-3 py-1.5 font-semibold ${step === "batch" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"} ${!courseId && "opacity-40"}`}>
          2. {courses.find((c) => c.id === courseId)?.title || "Batch"}
        </button>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <button onClick={() => { if (batchId !== null || courseBatches.length === 0) { setStep("assignment"); setLessonId(null); } }} disabled={!courseId}
          className={`rounded-full px-3 py-1.5 font-semibold ${step === "assignment" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"} ${!courseId && "opacity-40"}`}>
          3. {batches.find((b) => b.id === batchId)?.name || "Assignment"}
        </button>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <button disabled
          className={`rounded-full px-3 py-1.5 font-semibold ${step === "submissions" ? "bg-primary text-primary-foreground" : "bg-muted opacity-60"}`}>
          4. Submissions
        </button>
      </Card>

      {step === "course" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {courseSummary.map(({ course, batchCount }) => (
            <button key={course.id} onClick={() => { setCourseId(course.id); setStep("batch"); }}
              className="group rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary hover:shadow-soft">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><BookOpen className="h-5 w-5" /></div>
              <h3 className="mt-3 truncate font-bold group-hover:text-primary">{course.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{batchCount} batches</p>
            </button>
          ))}
        </div>
      )}

      {step === "batch" && (
        <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => setStep("course")}><ArrowLeft className="mr-1 h-4 w-4" /> Courses</Button>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courseBatches.map((b) => (
              <button key={b.id} onClick={() => { setBatchId(b.id); setStep("assignment"); }}
                className="group rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary hover:shadow-soft">
                <Badge variant="outline">{b.status}</Badge>
                <h3 className="mt-3 font-bold group-hover:text-primary">{b.name}</h3>
              </button>
            ))}
            {courseBatches.length === 0 && (
              <button onClick={() => { setBatchId(null); setStep("assignment"); }}
                className="rounded-2xl border border-dashed border-border bg-card p-4 text-left">
                <p className="font-bold italic text-muted-foreground">No batches — view course-wide assignments</p>
              </button>
            )}
          </div>
        </div>
      )}

      {step === "assignment" && (
        <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => setStep("batch")}><ArrowLeft className="mr-1 h-4 w-4" /> Batches</Button>
          {lessons.length === 0 ? (
            <Card className="p-10 text-center">
              <ClipboardList className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">এই ব্যাচে কোনো assignment নেই — Course Content থেকে অ্যাড করো</p>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lessons.map((l) => {
                const m = moduleById[l.module_id];
                return (
                  <button key={l.id} onClick={() => { setLessonId(l.id); setStep("submissions"); }}
                    className="group rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary hover:shadow-soft">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive"><ClipboardList className="h-4 w-4" /></div>
                      <Badge variant="secondary">Week {m?.week_number} · M{m?.module_number}</Badge>
                    </div>
                    <h3 className="mt-3 font-bold group-hover:text-primary">{l.title}</h3>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {step === "submissions" && selectedLesson && (
        <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => setStep("assignment")}><ArrowLeft className="mr-1 h-4 w-4" /> Assignments</Button>

          <Card className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive"><ClipboardList className="h-5 w-5" /></div>
              <div>
                <h2 className="font-bold">{selectedLesson.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Week {selectedModule?.week_number} · Module {selectedModule?.module_number}
                  {" · "} {subs.length} submitted / {enrolledForBatch.length} enrolled
                </p>
              </div>
            </div>
          </Card>

          {subs.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-sm text-muted-foreground">কেউ এখনো assignment submit করেনি</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {subs.map((s) => {
                const prof = profiles[s.user_id];
                const enr = enrolledForBatch.find((e) => e.user_id === s.user_id);
                const g = grading[s.id] || { marks: "", max_marks: "100", feedback: "", saving: false };
                return (
                  <Card key={s.id} className={`p-4 ${s.recheck_requested ? "border-warning bg-warning/5" : ""}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                          {(prof?.full_name || enr?.user_email || "?").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold">{prof?.full_name || "Unnamed Student"}</p>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" />{enr?.user_email || "—"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {s.recheck_requested && (
                          <Badge className="gap-1 bg-warning text-warning-foreground"><AlertCircle className="h-3 w-3" />Recheck requested</Badge>
                        )}
                        <Badge variant={s.status === "graded" ? "default" : "secondary"}>{s.status}</Badge>
                      </div>
                    </div>

                    {/* Submission */}
                    <div className="mt-3 rounded-lg bg-muted/40 p-3">
                      {s.link && (
                        <a href={s.link} target="_blank" rel="noreferrer"
                          className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                          <ExternalLink className="h-3.5 w-3.5" /> {s.link}
                        </a>
                      )}
                      {s.content && <p className="whitespace-pre-wrap text-sm">{s.content}</p>}
                      {!s.link && !s.content && <p className="text-xs italic text-muted-foreground">Empty submission</p>}
                      <p className="mt-2 text-[10px] text-muted-foreground">Submitted: {new Date(s.created_at).toLocaleString()}</p>
                    </div>

                    {/* Grading */}
                    <div className="mt-3 grid gap-2 sm:grid-cols-[100px_100px_1fr_auto]">
                      <div>
                        <Label className="text-xs">Marks</Label>
                        <Input type="number" value={g.marks} onChange={(e) => setGrading((p) => ({ ...p, [s.id]: { ...p[s.id], marks: e.target.value } }))} placeholder="0" />
                      </div>
                      <div>
                        <Label className="text-xs">Out of</Label>
                        <Input type="number" value={g.max_marks} onChange={(e) => setGrading((p) => ({ ...p, [s.id]: { ...p[s.id], max_marks: e.target.value } }))} />
                      </div>
                      <div>
                        <Label className="text-xs">Feedback</Label>
                        <Textarea rows={1} value={g.feedback} onChange={(e) => setGrading((p) => ({ ...p, [s.id]: { ...p[s.id], feedback: e.target.value } }))} placeholder="Short feedback..." />
                      </div>
                      <div className="self-end">
                        <Button onClick={() => grade(s.id)} disabled={g.saving} className="bg-gradient-primary">
                          {g.saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="mr-1 h-4 w-4" /> Save</>}
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
