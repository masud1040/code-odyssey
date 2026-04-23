import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { adaptCourse, AdaptedCourse, DBCourse } from "@/lib/courseAdapter";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen, Play, CheckCircle2, Clock, FileText, Loader2, ArrowRight,
  Layers, Download, ChevronLeft, ChevronRight, Search, X, Headphones,
} from "lucide-react";

interface Enrollment { id: string; course_id: string; status: string; created_at: string; }
interface ProgressRow { course_id: string; lesson_key: string; }
interface SupportSession { id: string; day: string; slots: string; sort_order: number; }
interface Week { id: string; course_id: string; week_number: number; title: string; modules: { title: string; videoUrl?: string; duration?: string }[]; sort_order: number; }

const DAY_LABEL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  const [coursesById, setCoursesById] = useState<Record<string, AdaptedCourse>>({});
  const [supportSessions, setSupportSessions] = useState<SupportSession[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [loadingWeeks, setLoadingWeeks] = useState(false);
  const [activeLesson, setActiveLesson] = useState<{ key: string; title: string; videoUrl: string; duration?: string } | null>(null);
  const [search, setSearch] = useState("");
  const [showSwitch, setShowSwitch] = useState(false);

  const [assignment, setAssignment] = useState({ title: "", content: "", link: "" });
  const [submitting, setSubmitting] = useState(false);

  // Initial load
  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [e, p, pr, c, s] = await Promise.all([
        supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
        supabase.from("lesson_progress").select("course_id, lesson_key"),
        supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
        supabase.from("courses").select("*").eq("published", true),
        supabase.from("support_sessions").select("*").order("sort_order"),
      ]);
      setEnrollments((e.data as Enrollment[]) || []);
      setProgress((p.data as ProgressRow[]) || []);
      setProfile(pr.data as any);
      const map: Record<string, AdaptedCourse> = {};
      ((c.data as DBCourse[]) || []).forEach((row) => { map[row.id] = adaptCourse(row); });
      setCoursesById(map);
      setSupportSessions((s.data as SupportSession[]) || []);
      setLoading(false);
    })();
  }, [user]);

  // Load weeks for active course
  useEffect(() => {
    if (!activeCourseId) return;
    setLoadingWeeks(true);
    supabase.from("course_weeks").select("*").eq("course_id", activeCourseId).order("sort_order")
      .then(({ data }) => {
        const rows = ((data as any[]) || []).map((r) => ({ ...r, modules: Array.isArray(r.modules) ? r.modules : [] }));
        setWeeks(rows as Week[]);
        // Auto-pick first lesson
        const first = rows[0]?.modules?.[0];
        if (first) {
          setActiveLesson({ key: `w${rows[0].week_number}-m0`, title: first.title, videoUrl: first.videoUrl || "", duration: first.duration });
        } else {
          setActiveLesson(null);
        }
        setLoadingWeeks(false);
      });
  }, [activeCourseId]);

  const enrolledCourses = useMemo(
    () => enrollments
      .map((en) => ({ enrollment: en, course: coursesById[en.course_id] }))
      .filter((x) => x.course),
    [enrollments, coursesById],
  );

  const activeCourse = activeCourseId ? coursesById[activeCourseId] : null;
  const activeEnrollment = enrollments.find((e) => e.course_id === activeCourseId);

  const allLessonKeys = useMemo(() => {
    const keys: string[] = [];
    weeks.forEach((w) => w.modules.forEach((_, i) => keys.push(`w${w.week_number}-m${i}`)));
    return keys;
  }, [weeks]);

  const completedKeys = useMemo(
    () => new Set(progress.filter((p) => p.course_id === activeCourseId).map((p) => p.lesson_key)),
    [progress, activeCourseId],
  );

  const courseProgressPct = (cid: string, totalKeys?: number) => {
    const done = progress.filter((p) => p.course_id === cid).length;
    const total = totalKeys ?? Math.max(done, 1);
    return Math.min(100, Math.round((done / total) * 100));
  };

  const activePct = activeCourseId
    ? Math.round((completedKeys.size / Math.max(allLessonKeys.length, 1)) * 100)
    : 0;

  const markComplete = async (lessonKey: string) => {
    if (!user || !activeCourseId) return;
    if (completedKeys.has(lessonKey)) {
      const { error } = await supabase.from("lesson_progress")
        .delete().eq("user_id", user.id).eq("course_id", activeCourseId).eq("lesson_key", lessonKey);
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
      setProgress((prev) => prev.filter((p) => !(p.course_id === activeCourseId && p.lesson_key === lessonKey)));
    } else {
      const { error } = await supabase.from("lesson_progress")
        .insert({ user_id: user.id, course_id: activeCourseId, lesson_key: lessonKey });
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
      setProgress((prev) => [...prev, { course_id: activeCourseId, lesson_key: lessonKey }]);
      toast({ title: "Lesson completed! 🎉" });
    }
  };

  const submitAssignment = async () => {
    if (!user || !activeCourseId) return;
    if (!assignment.title.trim()) return toast({ title: "Title দিন", variant: "destructive" });
    setSubmitting(true);
    const { error } = await supabase.from("assignments").insert({
      user_id: user.id, course_id: activeCourseId,
      lesson_key: activeLesson?.key, title: assignment.title,
      content: assignment.content, link: assignment.link,
    });
    setSubmitting(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Assignment submitted! ✅" });
    setAssignment({ title: "", content: "", link: "" });
  };

  const handleLogout = async () => { await signOut(); navigate("/"); };

  // Default landing course = first active or first
  const primaryCourse =
    enrolledCourses.find((x) => x.enrollment.status === "active") || enrolledCourses[0];

  const studentName = profile?.full_name || user?.email?.split("@")[0] || "Student";
  const todayDay = DAY_LABEL[new Date().getDay()];

  const filteredWeeks = useMemo(() => {
    if (!search.trim()) return weeks;
    const q = search.toLowerCase();
    return weeks.filter((w) =>
      w.title.toLowerCase().includes(q) ||
      w.modules.some((m) => m.title.toLowerCase().includes(q))
    );
  }, [weeks, search]);

  // ============== RENDER ==============

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Navbar />
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        <Footer />
      </div>
    );
  }

  // No enrollments
  if (enrolledCourses.length === 0) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Navbar />
        <div className="container mx-auto px-4 py-6">
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-bold">এখনো কোনো course নেই</h2>
            <p className="mb-6 text-sm text-muted-foreground">প্রথম course টা enroll করে শুরু করো</p>
            <Button onClick={() => navigate("/")} className="bg-gradient-primary shadow-elegant">Browse Courses</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ===== Switch Course Screen =====
  if (showSwitch) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto max-w-2xl px-4 py-6">
          <div className="mb-6 flex items-center gap-3">
            <button onClick={() => setShowSwitch(false)} className="rounded-full p-2 hover:bg-accent" aria-label="Back">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-extrabold">Switch Course</h1>
          </div>
          <div className="space-y-5">
            {enrolledCourses.map(({ enrollment, course }) => {
              const Icon = course!.icon;
              return (
                <div key={enrollment.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <div className={`relative aspect-[16/9] bg-gradient-to-br ${course!.gradient}`}>
                    <div className="flex h-full items-center justify-center">
                      <Icon className="h-20 w-20 text-primary" />
                    </div>
                  </div>
                  <div className="p-5">
                    <Badge className="mb-2 bg-warning/15 text-warning hover:bg-warning/15">{course!.tag || "Main Course"}</Badge>
                    <h3 className="text-lg font-bold">{course!.title}</h3>
                    <Button
                      className="mt-4 w-full bg-gradient-primary"
                      onClick={() => { setActiveCourseId(course!.id); setShowSwitch(false); }}
                      disabled={enrollment.status !== "active"}
                    >
                      {enrollment.status === "active" ? "Continue Course" : "Pending Verification"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ===== Course Player Screen =====
  if (activeCourseId && activeCourse) {
    const totalLectures = allLessonKeys.length;
    const ActiveIcon = activeCourse.icon;
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto max-w-5xl px-4 py-4">
          <Button variant="ghost" size="sm" onClick={() => { setActiveCourseId(null); setActiveLesson(null); }} className="mb-3">
            <ChevronLeft className="mr-1 h-4 w-4" /> Back
          </Button>

          {/* Video player */}
          <div className="overflow-hidden rounded-2xl bg-black shadow-soft">
            {activeLesson?.videoUrl ? (
              <video key={activeLesson.videoUrl} controls className="aspect-video w-full" src={activeLesson.videoUrl} />
            ) : (
              <div className="flex aspect-video items-center justify-center text-center text-white/70">
                <div>
                  <Play className="mx-auto mb-2 h-12 w-12 opacity-70" />
                  <p className="text-sm">{activeLesson ? activeLesson.title : "Select a lesson"}</p>
                  {activeLesson && !activeLesson.videoUrl && (
                    <p className="mt-1 text-xs text-white/40">No video uploaded yet</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* All Modules / Download row */}
          <div className="mt-4 flex gap-3 rounded-2xl border border-border bg-card p-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex-1 rounded-full">
                  <Layers className="mr-2 h-4 w-4" /> All Modules
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[88vh] rounded-t-3xl p-0">
                <SheetHeader className="flex-row items-center justify-between border-b border-border p-4">
                  <SheetTitle>Course Content</SheetTitle>
                </SheetHeader>
                <div className="flex h-[calc(88vh-65px)] flex-col">
                  <div className="p-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="rounded-full border-primary/40 pl-9" />
                      {search && (
                        <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                          <X className="h-4 w-4 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto px-4 pb-6">
                    {loadingWeeks ? (
                      <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                    ) : filteredWeeks.length === 0 ? (
                      <p className="py-10 text-center text-sm text-muted-foreground">No content yet.</p>
                    ) : (
                      <Accordion type="multiple" defaultValue={filteredWeeks.map((w) => w.id)} className="space-y-3">
                        {filteredWeeks.map((w) => {
                          const totalMin = w.modules.reduce((acc, m) => acc + parseInt(m.duration || "0") || 0, 0);
                          const hours = Math.floor(totalMin / 60);
                          const mins = totalMin % 60;
                          return (
                            <AccordionItem key={w.id} value={w.id} className="rounded-xl border border-border bg-card px-4">
                              <AccordionTrigger className="py-3 hover:no-underline">
                                <div className="text-left">
                                  <p className="font-bold">{w.title}</p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {w.modules.length} Modules{totalMin ? ` • ${hours ? `${hours}h ` : ""}${mins}m` : ""}
                                  </p>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="pb-3">
                                <div className="space-y-1">
                                  {w.modules.map((m, idx) => {
                                    const key = `w${w.week_number}-m${idx}`;
                                    const done = completedKeys.has(key);
                                    return (
                                      <button key={key} onClick={() => setActiveLesson({ key, title: m.title, videoUrl: m.videoUrl || "", duration: m.duration })}
                                        className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm transition-smooth hover:bg-accent">
                                        {done ? (
                                          <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                                        ) : (
                                          <Play className="h-5 w-5 shrink-0 text-muted-foreground" />
                                        )}
                                        <span className="flex-1">{m.title}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          );
                        })}
                      </Accordion>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            <Button variant="outline" className="flex-1 rounded-full">
              <Download className="mr-2 h-4 w-4" /> Download…
            </Button>
          </div>

          {/* Current week lessons preview */}
          {weeks.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
              {weeks[0].modules.map((m, idx) => {
                const key = `w${weeks[0].week_number}-m${idx}`;
                const done = completedKeys.has(key);
                const isActive = activeLesson?.key === key;
                return (
                  <button key={key} onClick={() => setActiveLesson({ key, title: m.title, videoUrl: m.videoUrl || "", duration: m.duration })}
                    className={`flex w-full items-center gap-3 border-b border-border p-4 text-left transition-smooth last:border-0 ${isActive ? "bg-primary/5" : "hover:bg-accent"}`}>
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isActive ? "bg-primary/15" : "border border-border"}`}>
                      {done ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Play className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${isActive ? "text-primary" : ""}`}>{m.title}</p>
                      {m.duration && <p className="mt-0.5 text-xs text-muted-foreground">Duration: {m.duration}</p>}
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex gap-3">
            <Button variant="outline" className="flex-1 rounded-full"><ChevronLeft className="mr-1 h-4 w-4" /> Previous</Button>
            <Button variant="outline" className="flex-1 rounded-full">Next <ChevronRight className="ml-1 h-4 w-4" /></Button>
          </div>

          {/* Mark complete + assignment */}
          {activeLesson && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">{activeLesson.title}</h3>
                  <p className="text-xs text-muted-foreground">{activeCourse.title} • {totalLectures} lectures</p>
                </div>
                <Button size="sm" variant={completedKeys.has(activeLesson.key) ? "outline" : "default"}
                  className={!completedKeys.has(activeLesson.key) ? "bg-gradient-primary" : ""}
                  onClick={() => markComplete(activeLesson.key)}>
                  <CheckCircle2 className="mr-1 h-4 w-4" />
                  {completedKeys.has(activeLesson.key) ? "Completed" : "Mark Complete"}
                </Button>
              </div>

              <Tabs defaultValue="assignment">
                <TabsList>
                  <TabsTrigger value="assignment"><FileText className="mr-1 h-4 w-4" />Assignment</TabsTrigger>
                </TabsList>
                <TabsContent value="assignment" className="mt-4 space-y-3">
                  <div>
                    <Label htmlFor="atitle">Assignment Title *</Label>
                    <Input id="atitle" value={assignment.title} onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} placeholder="e.g. Lesson 1 - Variables Practice" />
                  </div>
                  <div>
                    <Label htmlFor="acontent">Notes / Code</Label>
                    <Textarea id="acontent" rows={4} value={assignment.content} onChange={(e) => setAssignment({ ...assignment, content: e.target.value })} placeholder="তোমার solution বা notes লিখো..." />
                  </div>
                  <div>
                    <Label htmlFor="alink">GitHub / Drive Link</Label>
                    <Input id="alink" value={assignment.link} onChange={(e) => setAssignment({ ...assignment, link: e.target.value })} placeholder="https://github.com/..." />
                  </div>
                  <Button onClick={submitAssignment} disabled={submitting} className="bg-gradient-primary">
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit Assignment
                  </Button>
                </TabsContent>
              </Tabs>
            </div>
          )}

          {activeEnrollment?.status !== "active" && (
            <div className="mt-4 rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs">
              <Clock className="mr-1 inline h-3 w-3 text-warning" /> Payment verification পেন্ডিং।
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  // ===== My Course Landing (default) =====
  const PrimaryIcon = primaryCourse!.course!.icon;
  const primaryPct = courseProgressPct(primaryCourse!.course!.id, undefined);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto max-w-2xl px-4 py-6">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">My Course</h1>
          {enrolledCourses.length > 1 && (
            <Button onClick={() => setShowSwitch(true)} className="rounded-full bg-gradient-primary">
              Switch Course <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Featured / Continue card */}
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          <div className={`relative aspect-[16/9] bg-gradient-to-br ${primaryCourse!.course!.gradient}`}>
            <Badge className="absolute left-4 top-4 bg-warning text-warning-foreground hover:bg-warning">
              {primaryCourse!.course!.tag || "Main Course"}
            </Badge>
            <div className="flex h-full items-center justify-center">
              <PrimaryIcon className="h-24 w-24 text-primary" />
            </div>
          </div>
          <div className="p-5">
            <p className="text-sm text-muted-foreground">Welcome back, <span className="font-semibold text-foreground">{studentName}</span></p>
            <h2 className="mt-1 text-xl font-bold">{primaryCourse!.course!.title}</h2>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>{primaryCourse!.course!.demoClasses.length} Lectures</span>
              <span>•</span>
              <span>2 Exams</span>
              <span>•</span>
              <span>2 Assignments</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Progress value={primaryPct} className="h-2 flex-1" />
              <span className="text-sm font-semibold">{primaryPct}%</span>
            </div>
            <div className="mt-5 flex gap-3">
              <Button variant="outline" className="flex-1 rounded-full" onClick={() => navigate(`/course/${primaryCourse!.course!.id}`)}>
                Course Outli…
              </Button>
              <Button className="flex-1 rounded-full bg-gradient-primary" onClick={() => setActiveCourseId(primaryCourse!.course!.id)}>
                Continue
              </Button>
            </div>
          </div>
        </div>

        {/* Support Session */}
        <div className="mt-8">
          <h3 className="mb-3 text-lg font-extrabold">Support Session</h3>
          <div className="space-y-2 rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="mb-2 flex items-center justify-center text-muted-foreground">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-warning/20">
                <Headphones className="h-6 w-6 text-primary" />
              </div>
            </div>
            {supportSessions.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No sessions configured yet.</p>
            ) : supportSessions.map((s) => {
              const today = s.day.toLowerCase().startsWith(todayDay.toLowerCase());
              return (
                <div key={s.id}
                  className={`rounded-lg border p-3 text-sm transition-smooth ${
                    today ? "border-success/40 bg-success/10 text-success" : "border-border bg-muted/30"
                  }`}>
                  <span className="font-semibold">{s.day}:</span> {s.slots}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Button variant="ghost" size="sm" onClick={handleLogout}>Sign out</Button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
