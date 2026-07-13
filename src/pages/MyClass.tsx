import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { adaptCourse, AdaptedCourse, DBCourse } from "@/lib/courseAdapter";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen, Play, CheckCircle2, Clock, Loader2, ArrowRight, Layers,
  ChevronLeft, ChevronRight, Search, X, Headphones, Video, FileText, HelpCircle,
  ClipboardList, Trophy, RotateCcw, Eye,
} from "lucide-react";

interface Enrollment { id: string; course_id: string; batch_id: string | null; status: string; created_at: string; }
interface SupportSession { id: string; day: string; slots: string; sort_order: number; }
type LessonType = "video" | "text" | "quiz" | "assignment";
interface Question { question: string; options: string[]; correctIndex: number }
interface Lesson {
  id: string; module_id: string; lesson_type: LessonType;
  title: string; video_url: string; duration: string; text_content: string;
  quiz_questions: Question[]; sort_order: number;
}
interface Module {
  id: string; course_id: string; batch_id: string | null;
  week_number: number; module_number: number; title: string; description: string; sort_order: number;
}
interface QuizAttempt { id: string; lesson_id: string; answers: number[]; score: number; total: number; created_at: string; }
interface LessonAssignment {
  id: string; lesson_id: string; content: string; link: string;
  status: string; marks: number | null; max_marks: number; feedback: string;
  recheck_requested: boolean; created_at: string; updated_at: string;
}

const DAY_LABEL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const TYPE_ICON = { video: Video, text: FileText, quiz: HelpCircle, assignment: ClipboardList };

const MyClass = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  const [coursesById, setCoursesById] = useState<Record<string, AdaptedCourse>>({});
  const [supportSessions, setSupportSessions] = useState<SupportSession[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessonsByModule, setLessonsByModule] = useState<Record<string, Lesson[]>>({});
  const [loadingContent, setLoadingContent] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [quizAttempts, setQuizAttempts] = useState<Record<string, QuizAttempt>>({});
  const [assignmentSubs, setAssignmentSubs] = useState<Record<string, LessonAssignment>>({});
  const [search, setSearch] = useState("");
  const [showSwitch, setShowSwitch] = useState(false);

  // Initial load
  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [e, pr, c, s] = await Promise.all([
        supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
        supabase.from("courses").select("*").eq("published", true),
        supabase.from("support_sessions").select("*").order("sort_order"),
      ]);
      setEnrollments((e.data as Enrollment[]) || []);
      setProfile(pr.data as any);
      const map: Record<string, AdaptedCourse> = {};
      ((c.data as DBCourse[]) || []).forEach((row) => { map[row.id] = adaptCourse(row); });
      setCoursesById(map);
      setSupportSessions((s.data as SupportSession[]) || []);
      setLoading(false);
    })();
  }, [user]);

  const enrolledCourses = useMemo(
    () => enrollments.map((en) => ({ enrollment: en, course: coursesById[en.course_id] })).filter((x) => x.course),
    [enrollments, coursesById]
  );

  const activeEnrollment = enrollments.find((e) => e.course_id === activeCourseId);
  const activeCourse = activeCourseId ? coursesById[activeCourseId] : null;

  // Load content for active course (batch-specific or fallback)
  useEffect(() => {
    if (!activeCourseId || !user) return;
    (async () => {
      setLoadingContent(true);
      const enrollment = enrollments.find((e) => e.course_id === activeCourseId);
      let modQuery = supabase.from("course_modules").select("*").eq("course_id", activeCourseId).order("sort_order");
      if (enrollment?.batch_id) modQuery = modQuery.eq("batch_id", enrollment.batch_id);

      const { data: modData } = await modQuery;
      let mods = (modData as Module[]) || [];

      // Fallback: if none for this batch, try null batch (course-wide)
      if (mods.length === 0 && enrollment?.batch_id) {
        const { data: alt } = await supabase
          .from("course_modules").select("*")
          .eq("course_id", activeCourseId).is("batch_id", null).order("sort_order");
        mods = (alt as Module[]) || [];
      }
      setModules(mods);

      if (mods.length > 0) {
        const moduleIds = mods.map((m) => m.id);
        const { data: lessonsData } = await supabase
          .from("module_lessons").select("*").in("module_id", moduleIds).order("sort_order");
        const lessonMap: Record<string, Lesson[]> = {};
        ((lessonsData as any[]) || []).forEach((l) => {
          const lesson = { ...l, quiz_questions: Array.isArray(l.quiz_questions) ? l.quiz_questions : [] } as Lesson;
          if (!lessonMap[lesson.module_id]) lessonMap[lesson.module_id] = [];
          lessonMap[lesson.module_id].push(lesson);
        });
        setLessonsByModule(lessonMap);

        // Auto-pick first lesson
        const firstModule = mods[0];
        const firstLesson = lessonMap[firstModule.id]?.[0];
        if (firstLesson) setActiveLessonId(firstLesson.id);

        // Load progress + quiz attempts + assignment submissions
        const allLessonIds = Object.values(lessonMap).flat().map((l) => l.id);
        if (allLessonIds.length) {
          const [prog, qa, asn] = await Promise.all([
            supabase.from("lesson_progress").select("lesson_key").eq("user_id", user.id).eq("course_id", activeCourseId),
            supabase.from("quiz_attempts").select("*").eq("user_id", user.id).in("lesson_id", allLessonIds).order("created_at", { ascending: false }),
            supabase.from("lesson_assignments").select("*").eq("user_id", user.id).in("lesson_id", allLessonIds),
          ]);
          setCompletedLessons(new Set(((prog.data as any[]) || []).map((p) => p.lesson_key)));
          const qaMap: Record<string, QuizAttempt> = {};
          ((qa.data as any[]) || []).forEach((a) => { if (!qaMap[a.lesson_id]) qaMap[a.lesson_id] = a; });
          setQuizAttempts(qaMap);
          const asnMap: Record<string, LessonAssignment> = {};
          ((asn.data as any[]) || []).forEach((a) => { asnMap[a.lesson_id] = a; });
          setAssignmentSubs(asnMap);
        }
      } else {
        setLessonsByModule({});
        setActiveLessonId(null);
      }
      setLoadingContent(false);
    })();
  }, [activeCourseId, user, enrollments]);

  // Flat ordered lesson list (for prev/next nav)
  const flatLessons = useMemo(() => {
    const list: { module: Module; lesson: Lesson }[] = [];
    modules.forEach((m) => (lessonsByModule[m.id] || []).forEach((l) => list.push({ module: m, lesson: l })));
    return list;
  }, [modules, lessonsByModule]);

  const activeIdx = flatLessons.findIndex((x) => x.lesson.id === activeLessonId);
  const activeItem = activeIdx >= 0 ? flatLessons[activeIdx] : null;

  const goPrev = () => { if (activeIdx > 0) setActiveLessonId(flatLessons[activeIdx - 1].lesson.id); };
  const goNext = () => { if (activeIdx >= 0 && activeIdx < flatLessons.length - 1) setActiveLessonId(flatLessons[activeIdx + 1].lesson.id); };

  const totalLessons = flatLessons.length;
  const completedCount = completedLessons.size;
  const pct = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  const markComplete = async (lessonId: string) => {
    if (!user || !activeCourseId) return;
    if (completedLessons.has(lessonId)) {
      await supabase.from("lesson_progress").delete()
        .eq("user_id", user.id).eq("course_id", activeCourseId).eq("lesson_key", lessonId);
      setCompletedLessons((p) => { const n = new Set(p); n.delete(lessonId); return n; });
    } else {
      await supabase.from("lesson_progress").insert({
        user_id: user.id, course_id: activeCourseId, lesson_key: lessonId,
      });
      setCompletedLessons((p) => new Set(p).add(lessonId));
      toast({ title: "Marked complete ✅" });
    }
  };

  // Group modules by week for sheet
  const moduleByWeek = useMemo(() => {
    const map: Record<number, Module[]> = {};
    modules.forEach((m) => { if (!map[m.week_number]) map[m.week_number] = []; map[m.week_number].push(m); });
    return map;
  }, [modules]);

  const filteredWeeks = useMemo(() => {
    const weeks = Object.keys(moduleByWeek).map(Number).sort((a, b) => a - b);
    if (!search.trim()) return weeks.map((wk) => ({ wk, mods: moduleByWeek[wk] }));
    const q = search.toLowerCase();
    return weeks.map((wk) => ({
      wk,
      mods: moduleByWeek[wk].filter((m) => {
        if (m.title.toLowerCase().includes(q)) return true;
        return (lessonsByModule[m.id] || []).some((l) => l.title.toLowerCase().includes(q));
      }),
    })).filter((w) => w.mods.length > 0);
  }, [moduleByWeek, search, lessonsByModule]);

  const studentName = profile?.full_name || user?.email?.split("@")[0] || "Student";
  const todayDay = DAY_LABEL[new Date().getDay()];
  const primaryCourse = enrolledCourses.find((x) => x.enrollment.status === "verified" || x.enrollment.status === "active") || enrolledCourses[0];
  const handleLogout = async () => { await signOut(); navigate("/"); };

  // ==================== RENDER ====================

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/30">
        <Navbar />
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        <Footer />
      </div>
    );
  }

  if (enrolledCourses.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/30">
        <Navbar />
        <div className="container mx-auto px-4 py-6">
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-bold">এখনো কোনো course নেই</h2>
            <p className="mb-6 text-sm text-muted-foreground">প্রথম course টা enroll করে শুরু করো</p>
            <Button onClick={() => navigate("/")} className="bg-gradient-primary">Browse Courses</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ===== Switch Course =====
  if (showSwitch) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto max-w-2xl px-4 py-6">
          <div className="mb-6 flex items-center gap-3">
            <button onClick={() => setShowSwitch(false)} className="rounded-full p-2 hover:bg-accent"><ChevronLeft className="h-5 w-5" /></button>
            <h1 className="text-xl font-extrabold">Switch Course</h1>
          </div>
          <div className="space-y-5">
            {enrolledCourses.map(({ enrollment, course }) => {
              const Icon = course!.icon;
              const isActive = enrollment.status === "verified" || enrollment.status === "active";
              return (
                <div key={enrollment.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <div className={`relative aspect-[16/9] bg-gradient-to-br ${course!.gradient}`}>
                    <div className="flex h-full items-center justify-center"><Icon className="h-20 w-20 text-primary" /></div>
                  </div>
                  <div className="p-5">
                    <Badge className="mb-2 bg-warning/15 text-warning hover:bg-warning/15">{course!.tag || "Main Course"}</Badge>
                    <h3 className="text-lg font-bold">{course!.title}</h3>
                    <Button className="mt-4 w-full bg-gradient-primary"
                      onClick={() => { setActiveCourseId(course!.id); setShowSwitch(false); }}
                      disabled={!isActive}>
                      {isActive ? "Continue Course" : "Pending Verification"}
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

  // ===== Course Player =====
  if (activeCourseId && activeCourse) {
    const ModuleTree = (
      <div className="flex h-full flex-col">
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search lessons" className="rounded-full border-primary/40 pl-9" />
            {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-4 w-4 text-muted-foreground" /></button>}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-4">
          {filteredWeeks.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No content.</p>
          ) : (
            <Accordion type="multiple" defaultValue={filteredWeeks.map((w) => `wk-${w.wk}`)} className="space-y-3">
              {filteredWeeks.map(({ wk, mods }) => (
                <AccordionItem key={wk} value={`wk-${wk}`} className="rounded-xl border border-border bg-card px-3">
                  <AccordionTrigger className="py-3 hover:no-underline">
                    <div className="text-left">
                      <p className="font-bold">Week {wk}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{mods.length} Modules</p>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-3">
                    <Accordion type="multiple" className="space-y-1">
                      {mods.map((m) => {
                        const ml = lessonsByModule[m.id] || [];
                        return (
                          <AccordionItem key={m.id} value={m.id} className="rounded-lg border border-border/50 bg-muted/20 px-3">
                            <AccordionTrigger className="py-2 text-sm hover:no-underline">
                              <span className="text-left font-semibold">{m.title}</span>
                            </AccordionTrigger>
                            <AccordionContent className="pb-2">
                              {ml.length === 0 ? (
                                <p className="px-2 py-1 text-xs text-muted-foreground">Empty</p>
                              ) : ml.map((l) => {
                                const Icon = TYPE_ICON[l.lesson_type];
                                const done = completedLessons.has(l.id);
                                return (
                                  <button key={l.id} onClick={() => setActiveLessonId(l.id)}
                                    className={`flex w-full items-center gap-2 rounded-md p-2 text-left text-sm transition-smooth hover:bg-accent ${
                                      activeLessonId === l.id ? "bg-primary/10 font-semibold text-primary" : ""
                                    }`}>
                                    {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
                                    <span className="flex-1 truncate">{l.title}</span>
                                  </button>
                                );
                              })}
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </div>
    );

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto max-w-7xl px-4 py-4 flex-1">
          <Button variant="ghost" size="sm" onClick={() => { setActiveCourseId(null); setActiveLessonId(null); }} className="mb-3">
            <ChevronLeft className="mr-1 h-4 w-4" /> Back
          </Button>

          {loadingContent ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : !activeItem ? (
            <Card className="p-10 text-center">
              <Layers className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">এই course এ এখনো কোনো content যোগ করা হয়নি</p>
            </Card>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="min-w-0">
                <LessonRenderer
                  key={activeItem.lesson.id}
                  lesson={activeItem.lesson}
                  module={activeItem.module}
                  course={activeCourse}
                  userId={user!.id}
                  attempt={quizAttempts[activeItem.lesson.id]}
                  submission={assignmentSubs[activeItem.lesson.id]}
                  onAttemptSaved={(a) => setQuizAttempts((p) => ({ ...p, [activeItem.lesson.id]: a }))}
                  onSubmissionSaved={(s) => setAssignmentSubs((p) => ({ ...p, [activeItem.lesson.id]: s }))}
                />

                {/* Action row */}
                <div className="mt-4 flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-3">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline" className="flex-1 rounded-full lg:hidden">
                        <Layers className="mr-2 h-4 w-4" /> All Modules
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[88vh] rounded-t-3xl p-0">
                      <SheetHeader className="border-b border-border p-4"><SheetTitle>Course Content</SheetTitle></SheetHeader>
                      <div className="h-[calc(88vh-65px)]">{ModuleTree}</div>
                    </SheetContent>
                  </Sheet>
                  <Button
                    variant={completedLessons.has(activeItem.lesson.id) ? "outline" : "default"}
                    className={`flex-1 rounded-full ${!completedLessons.has(activeItem.lesson.id) ? "bg-gradient-primary" : ""}`}
                    onClick={() => markComplete(activeItem.lesson.id)}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    {completedLessons.has(activeItem.lesson.id) ? "Completed" : "Mark Complete"}
                  </Button>
                </div>

                {/* Prev/Next */}
                <div className="mt-3 flex gap-3">
                  <Button variant="outline" className="flex-1 rounded-full" onClick={goPrev} disabled={activeIdx <= 0}>
                    <ChevronLeft className="mr-1 h-4 w-4" /> Previous
                  </Button>
                  <Button variant="outline" className="flex-1 rounded-full" onClick={goNext} disabled={activeIdx >= flatLessons.length - 1}>
                    Next <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>

                {activeEnrollment && activeEnrollment.status !== "verified" && activeEnrollment.status !== "active" && (
                  <div className="mt-4 rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs">
                    <Clock className="mr-1 inline h-3 w-3 text-warning" /> Payment verification পেন্ডিং।
                  </div>
                )}
              </div>

              {/* Desktop sidebar */}
              <aside className="hidden lg:block">
                <div className="sticky top-4 h-[calc(100vh-6rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <div className="border-b border-border p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Course Content</p>
                    <p className="mt-0.5 text-sm font-semibold truncate">{activeCourse.title}</p>
                  </div>
                  <div className="h-[calc(100%-65px)]">{ModuleTree}</div>
                </div>
              </aside>
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }


  // ===== My Course Landing =====
  const PrimaryIcon = primaryCourse!.course!.icon;
  return (
    <div className="min-h-screen flex flex-col bg-background">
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

        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          <div className={`relative aspect-[16/9] bg-gradient-to-br ${primaryCourse!.course!.gradient}`}>
            <Badge className="absolute left-4 top-4 bg-warning text-warning-foreground hover:bg-warning">
              {primaryCourse!.course!.tag || "Main Course"}
            </Badge>
            <div className="flex h-full items-center justify-center"><PrimaryIcon className="h-24 w-24 text-primary" /></div>
          </div>
          <div className="p-5">
            <p className="text-sm text-muted-foreground">Welcome back, <span className="font-semibold text-foreground">{studentName}</span></p>
            <h2 className="mt-1 text-xl font-bold">{primaryCourse!.course!.title}</h2>
            <div className="mt-4 flex items-center gap-3">
              <Progress value={pct} className="h-2 flex-1" />
              <span className="text-sm font-semibold">{pct}%</span>
            </div>
            <div className="mt-5 flex gap-3">
              <Button variant="outline" className="flex-1 rounded-full" onClick={() => navigate(`/course/${primaryCourse!.course!.id}`)}>
                Outline
              </Button>
              <Button className="flex-1 rounded-full bg-gradient-primary" onClick={() => setActiveCourseId(primaryCourse!.course!.id)}>
                Continue
              </Button>
            </div>
          </div>
        </div>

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
                <div key={s.id} className={`rounded-lg border p-3 text-sm transition-smooth ${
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

export default MyClass;

// ====================================================================
// LessonRenderer — renders different lesson types with interactivity
// ====================================================================

const LessonRenderer = ({
  lesson, module, course, userId, attempt, submission, onAttemptSaved, onSubmissionSaved,
}: {
  lesson: Lesson; module: Module; course: AdaptedCourse; userId: string;
  attempt?: QuizAttempt; submission?: LessonAssignment;
  onAttemptSaved: (a: QuizAttempt) => void;
  onSubmissionSaved: (s: LessonAssignment) => void;
}) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <Badge variant="secondary">Week {module.week_number}</Badge>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
        <Badge variant="outline">Module {module.module_number}</Badge>
        <span className="text-muted-foreground">• {course.title}</span>
      </div>
      <div>
        <h2 className="text-xl font-extrabold md:text-2xl">{lesson.title}</h2>
      </div>

      {lesson.lesson_type === "video" && <VideoLesson lesson={lesson} userId={userId} />}
      {lesson.lesson_type === "text" && <TextLesson lesson={lesson} />}
      {lesson.lesson_type === "quiz" && (
        <QuizLesson lesson={lesson} userId={userId} attempt={attempt} onAttemptSaved={onAttemptSaved} />
      )}
      {lesson.lesson_type === "assignment" && (
        <AssignmentLesson lesson={lesson} userId={userId} submission={submission} onSubmissionSaved={onSubmissionSaved} />
      )}
    </div>
  );
};

const VideoLesson = ({ lesson, userId }: { lesson: Lesson; userId: string }) => {
  const url = lesson.video_url || "";
  const isYoutube = /youtube\.com|youtu\.be/.test(url);
  const isDrive = /drive\.google\.com/.test(url);
  const ytId = (() => {
    if (!isYoutube) return null;
    const m = url.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([\w-]{6,})/);
    return m?.[1] || null;
  })();
  const driveEmbed = (() => {
    if (!isDrive) return null;
    const m = url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/);
    return m?.[1] ? `https://drive.google.com/file/d/${m[1]}/preview` : null;
  })();

  const noteKey = `note:${userId}:${lesson.id}`;
  const [note, setNote] = useState("");
  const [savedAt, setSavedAt] = useState<string>("");

  useEffect(() => {
    setNote(localStorage.getItem(noteKey) || "");
    setSavedAt("");
  }, [noteKey]);

  useEffect(() => {
    const t = setTimeout(() => {
      localStorage.setItem(noteKey, note);
      if (note) setSavedAt("Saved");
    }, 500);
    return () => clearTimeout(t);
  }, [note, noteKey]);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="space-y-3">
        <div className="overflow-hidden rounded-2xl bg-black shadow-soft">
          {ytId ? (
            <iframe className="aspect-video w-full" src={`https://www.youtube.com/embed/${ytId}`} allowFullScreen title={lesson.title} />
          ) : driveEmbed ? (
            <iframe className="aspect-video w-full" src={driveEmbed} allow="autoplay" allowFullScreen title={lesson.title} />
          ) : url ? (
            <video key={lesson.id} controls className="aspect-video w-full" src={url} />
          ) : (
            <div className="flex aspect-video items-center justify-center text-center text-white/70">
              <div>
                <Play className="mx-auto mb-2 h-12 w-12 opacity-70" />
                <p className="text-sm">No video uploaded yet</p>
                {lesson.duration && <p className="mt-1 text-xs text-white/40">Duration: {lesson.duration}</p>}
              </div>
            </div>
          )}
        </div>
        {lesson.text_content?.trim() && (
          <Card className="p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Instructor Notes</p>
            <div className="whitespace-pre-wrap text-sm leading-relaxed">{lesson.text_content}</div>
          </Card>
        )}
      </div>
      <Card className="flex flex-col p-4 lg:sticky lg:top-4 lg:h-[calc(100vh-6rem)]">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">My Notes</p>
          {savedAt && <span className="text-[10px] text-success">{savedAt}</span>}
        </div>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="এই video এর জন্য তোমার personal note এখানে লিখো..."
          className="flex-1 min-h-[180px] resize-none text-sm"
        />
        <p className="mt-2 text-[10px] text-muted-foreground">Auto-saved to this device</p>
      </Card>
    </div>
  );
};


const TextLesson = ({ lesson }: { lesson: Lesson }) => (
  <Card className="p-5">
    {lesson.text_content?.trim() ? (
      <div className="whitespace-pre-wrap text-sm leading-relaxed">{lesson.text_content}</div>
    ) : (
      <p className="text-sm text-muted-foreground">No content yet.</p>
    )}
  </Card>
);

const QuizLesson = ({
  lesson, userId, attempt, onAttemptSaved,
}: { lesson: Lesson; userId: string; attempt?: QuizAttempt; onAttemptSaved: (a: QuizAttempt) => void }) => {
  const [answers, setAnswers] = useState<number[]>(() => attempt?.answers || new Array(lesson.quiz_questions.length).fill(-1));
  const [showResult, setShowResult] = useState(!!attempt);
  const [showReview, setShowReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setAnswers(attempt?.answers || new Array(lesson.quiz_questions.length).fill(-1));
    setShowResult(!!attempt);
    setShowReview(false);
  }, [lesson.id, attempt]);

  const submit = async () => {
    if (answers.some((a) => a === -1)) {
      toast({ title: "সব প্রশ্নের উত্তর দাও", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const score = answers.reduce((acc, a, i) => acc + (a === lesson.quiz_questions[i].correctIndex ? 1 : 0), 0);
    const total = lesson.quiz_questions.length;
    const { data, error } = await supabase.from("quiz_attempts").insert({
      user_id: userId, lesson_id: lesson.id, answers: answers as any, score, total,
    }).select("*").single();
    setSubmitting(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    onAttemptSaved({ ...(data as any), answers } as QuizAttempt);
    setShowResult(true);
    toast({ title: `Score: ${score}/${total}` });
  };

  const retake = () => { setAnswers(new Array(lesson.quiz_questions.length).fill(-1)); setShowResult(false); setShowReview(false); };

  if (lesson.quiz_questions.length === 0) {
    return <Card className="p-6 text-center text-sm text-muted-foreground">No questions added yet.</Card>;
  }

  // Marks card view
  if (showResult && attempt && !showReview) {
    const percent = Math.round((attempt.score / attempt.total) * 100);
    return (
      <Card className="overflow-hidden">
        <div className="bg-gradient-primary p-6 text-center text-primary-foreground">
          <Trophy className="mx-auto mb-2 h-12 w-12" />
          <p className="text-xs uppercase tracking-wider opacity-90">Your Score</p>
          <p className="mt-1 text-5xl font-extrabold">{attempt.score}<span className="text-2xl opacity-75">/{attempt.total}</span></p>
          <p className="mt-1 text-sm opacity-90">{percent}% correct</p>
        </div>
        <div className="flex flex-wrap gap-2 p-4">
          <Button onClick={() => setShowReview(true)} variant="outline" className="flex-1">
            <Eye className="mr-2 h-4 w-4" /> View More (Answer Review)
          </Button>
          <Button onClick={retake} variant="outline" className="flex-1">
            <RotateCcw className="mr-2 h-4 w-4" /> Retake
          </Button>
        </div>
      </Card>
    );
  }

  // Answer review
  if (showResult && attempt && showReview) {
    return (
      <Card className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Answer Review</h3>
          <Button size="sm" variant="ghost" onClick={() => setShowReview(false)}><ChevronLeft className="mr-1 h-4 w-4" />Back to Score</Button>
        </div>
        {lesson.quiz_questions.map((q, qi) => {
          const userAns = attempt.answers[qi];
          const isCorrect = userAns === q.correctIndex;
          return (
            <div key={qi} className={`rounded-xl border p-4 ${isCorrect ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}>
              <p className="mb-3 font-semibold"><span className="text-xs text-muted-foreground">Q{qi + 1}.</span> {q.question}</p>
              <div className="space-y-1.5">
                {q.options.map((opt, oi) => {
                  const isUserPick = userAns === oi;
                  const isRight = q.correctIndex === oi;
                  return (
                    <div key={oi} className={`flex items-center gap-2 rounded-lg border p-2 text-sm ${
                      isRight ? "border-success bg-success/10 text-success-foreground" :
                      isUserPick ? "border-destructive bg-destructive/10" : "border-border"
                    }`}>
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isRight ? "bg-success text-success-foreground" :
                        isUserPick ? "bg-destructive text-destructive-foreground" : "bg-muted"
                      }`}>{String.fromCharCode(65 + oi)}</span>
                      <span className="flex-1">{opt}</span>
                      {isRight && <CheckCircle2 className="h-4 w-4 text-success" />}
                      {isUserPick && !isRight && <X className="h-4 w-4 text-destructive" />}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </Card>
    );
  }

  // Quiz attempt
  return (
    <Card className="space-y-4 p-5">
      {lesson.quiz_questions.map((q, qi) => (
        <div key={qi} className="space-y-2 rounded-xl border border-border p-4">
          <p className="font-semibold"><span className="text-xs text-muted-foreground">Q{qi + 1}.</span> {q.question || <em className="text-muted-foreground">Untitled question</em>}</p>
          <div className="space-y-1.5">
            {q.options.map((opt, oi) => (
              <button key={oi} onClick={() => setAnswers((p) => p.map((v, i) => (i === qi ? oi : v)))}
                className={`flex w-full items-center gap-2 rounded-lg border p-2 text-left text-sm transition-smooth ${
                  answers[qi] === oi ? "border-primary bg-primary/10" : "border-border hover:bg-accent"
                }`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  answers[qi] === oi ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}>{String.fromCharCode(65 + oi)}</span>
                <span className="flex-1">{opt || <em className="text-muted-foreground">Option {String.fromCharCode(65 + oi)}</em>}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <Button onClick={submit} disabled={submitting} className="w-full bg-gradient-primary">
        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit Quiz
      </Button>
    </Card>
  );
};

const AssignmentLesson = ({
  lesson, userId, submission, onSubmissionSaved,
}: { lesson: Lesson; userId: string; submission?: LessonAssignment; onSubmissionSaved: (s: LessonAssignment) => void }) => {
  const [content, setContent] = useState(submission?.content || "");
  const [link, setLink] = useState(submission?.link || "");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setContent(submission?.content || "");
    setLink(submission?.link || "");
  }, [lesson.id, submission]);

  const submit = async () => {
    if (!content.trim() && !link.trim()) return toast({ title: "Link বা text দাও", variant: "destructive" });
    setSubmitting(true);
    if (submission) {
      const { data, error } = await supabase.from("lesson_assignments")
        .update({ content, link, status: "submitted", recheck_requested: false }).eq("id", submission.id).select("*").single();
      setSubmitting(false);
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
      onSubmissionSaved(data as any);
    } else {
      const { data, error } = await supabase.from("lesson_assignments")
        .insert({ user_id: userId, lesson_id: lesson.id, content, link }).select("*").single();
      setSubmitting(false);
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
      onSubmissionSaved(data as any);
    }
    toast({ title: "Assignment submitted ✅" });
  };

  const requestRecheck = async () => {
    if (!submission) return;
    const { data, error } = await supabase.from("lesson_assignments")
      .update({ recheck_requested: true, status: "recheck" }).eq("id", submission.id).select("*").single();
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    onSubmissionSaved(data as any);
    toast({ title: "Recheck requested — admin will review again" });
  };

  // Graded view
  if (submission && submission.status === "graded" && submission.marks !== null) {
    const pct = submission.max_marks ? Math.round((submission.marks / submission.max_marks) * 100) : 0;
    return (
      <Card className="overflow-hidden">
        <div className="bg-gradient-primary p-6 text-center text-primary-foreground">
          <Trophy className="mx-auto mb-2 h-12 w-12" />
          <p className="text-xs uppercase tracking-wider opacity-90">Assignment Marks</p>
          <p className="mt-1 text-5xl font-extrabold">{submission.marks}<span className="text-2xl opacity-75">/{submission.max_marks}</span></p>
          <p className="mt-1 text-sm opacity-90">{pct}%</p>
        </div>
        <div className="space-y-3 p-5">
          {submission.feedback && (
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Feedback</p>
              <p className="whitespace-pre-wrap text-sm">{submission.feedback}</p>
            </div>
          )}
          <div className="rounded-xl border border-border p-3">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Your submission</p>
            {submission.link && <a href={submission.link} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline break-all">{submission.link}</a>}
            {submission.content && <p className="mt-1 whitespace-pre-wrap text-sm">{submission.content}</p>}
          </div>
          <Button variant="outline" onClick={requestRecheck} className="w-full">
            <RotateCcw className="mr-2 h-4 w-4" /> Request Recheck
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="space-y-3 p-5">
      {lesson.text_content?.trim() && (
        <div className="rounded-xl bg-muted/30 p-4">
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Instructions</p>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{lesson.text_content}</div>
        </div>
      )}
      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Submission link (Github / Drive / etc.)</p>
        <Input placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} />
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Or text submission</p>
        <Textarea rows={5} placeholder="তোমার assignment এখানে লিখো..." value={content} onChange={(e) => setContent(e.target.value)} />
      </div>
      <Button onClick={submit} disabled={submitting} className="bg-gradient-primary">
        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {submission ? "Update Submission" : "Submit Assignment"}
      </Button>
      {submission && submission.status !== "graded" && (
        <p className="text-xs text-success">✅ Submitted on {new Date(submission.created_at).toLocaleDateString()} — waiting for grading</p>
      )}
      {submission?.recheck_requested && (
        <p className="rounded-lg bg-warning/10 p-2 text-xs text-warning-foreground">⏳ Recheck requested — admin will review again</p>
      )}
    </Card>
  );
};
