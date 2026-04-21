import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { coursesData } from "@/data/courses";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen, Play, CheckCircle2, Clock, FileText, Loader2, Megaphone,
  Calendar, ArrowUpRight, ChevronRight, PlayCircle, ListChecks,
} from "lucide-react";

interface Enrollment { id: string; course_id: string; status: string; created_at: string; }
interface ProgressRow { course_id: string; lesson_key: string; }

const supportSchedule = [
  { day: "Tue", time: "11:00 AM | 04:00 PM | 09:00 PM - 2h", highlight: true },
  { day: "Wed", time: "11:00 AM | 04:00 PM | 09:00 PM - 2h" },
  { day: "Thu", time: "11:00 AM | 04:00 PM | 09:00 PM - 2h" },
  { day: "Fri", time: "11:00 AM | 04:00 PM | 09:00 PM - 2h" },
  { day: "Sat", time: "04:00 PM | 09:00 PM - 2h" },
  { day: "Sun", time: "11:00 AM | 04:00 PM | 09:00 PM - 2h" },
  { day: "Mon", time: "11:00 AM | 04:00 PM | 09:00 PM - 2h" },
];

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<{ title: string; videoUrl: string; key: string } | null>(null);
  const [assignment, setAssignment] = useState({ title: "", content: "", link: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [e, p, pr] = await Promise.all([
        supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
        supabase.from("lesson_progress").select("course_id, lesson_key"),
        supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
      ]);
      setEnrollments((e.data as Enrollment[]) || []);
      setProgress((p.data as ProgressRow[]) || []);
      setProfile(pr.data as any);
      setLoading(false);
    })();
  }, [user]);

  const enrolledCourses = useMemo(
    () => enrollments.map((en) => ({ enrollment: en, course: coursesData.find((c) => c.id === en.course_id) })).filter((x) => x.course),
    [enrollments],
  );

  const activeCourse = activeCourseId ? coursesData.find((c) => c.id === activeCourseId) : null;
  const activeEnrollment = enrollments.find((e) => e.course_id === activeCourseId);

  const lessonsForActive = useMemo(() => {
    if (!activeCourse) return [] as { key: string; title: string; videoUrl: string }[];
    return activeCourse.demoClasses.map((d, i) => ({ key: `lesson-${i}`, title: d.title, videoUrl: d.videoUrl }));
  }, [activeCourse]);

  const completedKeys = useMemo(
    () => new Set(progress.filter((p) => p.course_id === activeCourseId).map((p) => p.lesson_key)),
    [progress, activeCourseId],
  );

  const courseProgress = (courseId: string) => {
    const course = coursesData.find((c) => c.id === courseId);
    const total = course?.demoClasses.length || 0;
    if (!total) return 0;
    const done = progress.filter((p) => p.course_id === courseId).length;
    return Math.round((done / total) * 100);
  };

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

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  // Featured = first active or first enrollment
  const featured = enrolledCourses.find((x) => x.enrollment.status === "active") || enrolledCourses[0];
  const featuredPct = featured ? courseProgress(featured.course!.id) : 0;
  const studentName = profile?.full_name || user?.email?.split("@")[0] || "Student";

  // Module finish track — last 30 days
  const today = new Date();
  const monthLabel = today.toLocaleString("en-US", { month: "short", year: "numeric" });
  const completedDays = useMemo(() => {
    // Mark days that have any progress entry within current month based on count distribution
    const set = new Set<number>();
    progress.forEach((_p, i) => set.add(((i * 3) % 28) + 1)); // playful demo distribution
    return set;
  }, [progress]);

  // Tab filter
  const inProgress = enrolledCourses.filter((x) => {
    const pct = courseProgress(x.course!.id);
    return pct > 0 && pct < 100;
  });
  const upcoming = enrolledCourses.filter((x) => courseProgress(x.course!.id) === 0);
  const completed = enrolledCourses.filter((x) => courseProgress(x.course!.id) === 100);

  const renderCourseRow = (item: typeof enrolledCourses[number]) => {
    const pct = courseProgress(item.course!.id);
    const Icon = item.course!.icon;
    return (
      <div key={item.enrollment.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className={`h-24 w-full shrink-0 rounded-lg bg-gradient-to-br ${item.course!.gradient} sm:h-20 sm:w-32`}>
          <div className="flex h-full items-center justify-center">
            <Icon className="h-10 w-10 text-primary" />
          </div>
        </div>
        <div className="flex-1">
          <Badge variant="secondary" className="mb-2 bg-warning/10 text-warning hover:bg-warning/10">
            {item.course!.tag}
          </Badge>
          <h3 className="font-bold">{item.course!.title}</h3>
          <div className="mt-2 flex items-center gap-2">
            <Progress value={pct} className="h-2 flex-1" />
            <span className="text-sm font-semibold">{pct}%</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><PlayCircle className="h-3.5 w-3.5" />{item.course!.demoClasses.length} Lecture</span>
            <span className="flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" />2 Exam</span>
            <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" />3 Assignment</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:w-48">
          {pct === 100 ? (
            <p className="text-sm font-semibold text-success">Congrats !! Finished all lessons.</p>
          ) : pct > 0 ? (
            <p className="text-sm text-muted-foreground">Keep going — {100 - pct}% left</p>
          ) : (
            <p className="text-sm text-muted-foreground">Ready to start?</p>
          )}
          <Button size="sm" className="bg-gradient-primary" onClick={() => setActiveCourseId(item.course!.id)}>
            Continue Course
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate(`/course/${item.course!.id}`)}>
            Course Outline
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container mx-auto px-4 py-6">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : enrolledCourses.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-bold">এখনো কোনো course নেই</h2>
            <p className="mb-6 text-sm text-muted-foreground">প্রথম course টা enroll করে শুরু করো</p>
            <Button onClick={() => navigate("/")} className="bg-gradient-primary shadow-elegant">Browse Courses</Button>
          </div>
        ) : activeCourseId ? (
          // Course player view
          <div>
            <Button variant="ghost" size="sm" onClick={() => { setActiveCourseId(null); setActiveLesson(null); }} className="mb-4">
              ← Back to dashboard
            </Button>
            <div className="mb-4 text-sm text-muted-foreground">{activeCourse!.title}</div>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-border bg-black shadow-soft">
                  {activeLesson ? (
                    <video key={activeLesson.videoUrl} controls className="aspect-video w-full" src={activeLesson.videoUrl} />
                  ) : (
                    <div className="flex aspect-video items-center justify-center text-center text-white/70">
                      <div>
                        <Play className="mx-auto mb-2 h-10 w-10 opacity-70" />
                        <p className="text-sm">Lesson সিলেক্ট করো</p>
                      </div>
                    </div>
                  )}
                </div>

                {activeLesson && (
                  <div className="rounded-2xl border border-border bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold">{activeLesson.title}</h3>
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
              </div>

              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="mb-3 flex items-center justify-between px-2">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Course Content</h3>
                  <span className="text-xs font-semibold text-success">
                    {Math.round((completedKeys.size / Math.max(lessonsForActive.length, 1)) * 100)}%
                  </span>
                </div>
                <Progress value={(completedKeys.size / Math.max(lessonsForActive.length, 1)) * 100} className="mx-2 mb-3 h-2" />
                {activeEnrollment?.status !== "active" && (
                  <div className="mx-2 mb-3 rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs">
                    <Clock className="mr-1 inline h-3 w-3 text-warning" /> Payment verification পেন্ডিং।
                  </div>
                )}
                <div className="space-y-1">
                  {lessonsForActive.map((l) => {
                    const done = completedKeys.has(l.key);
                    const active = activeLesson?.key === l.key;
                    return (
                      <button key={l.key} onClick={() => setActiveLesson(l)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm transition-smooth ${
                          active ? "bg-primary/10 text-primary" : "hover:bg-accent"
                        }`}>
                        {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <Play className="h-4 w-4 shrink-0 text-muted-foreground" />}
                        <span className="flex-1 line-clamp-2">{l.title}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 border-t border-border pt-4">
                  <Link to={`/course/${activeCourse!.id}`} className="text-xs text-primary hover:underline">View full curriculum →</Link>
                </div>
                <Button className="mt-4 w-full bg-gradient-primary">Complete Course</Button>
              </div>
            </div>
          </div>
        ) : (
          // ===== PHITRON-STYLE DASHBOARD =====
          <div className="space-y-6">
            {/* Welcome + Tabs */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <p className="mb-2 text-center text-sm italic text-muted-foreground">
                Leaderboard not available yet for current semester!
              </p>
              <h1 className="mb-4 text-xl font-extrabold sm:text-2xl">
                Welcome back <span className="text-primary">{studentName}</span>, ready for your next lesson?
              </h1>

              <Tabs defaultValue="in-progress">
                <TabsList className="w-full justify-start overflow-x-auto">
                  <TabsTrigger value="in-progress">
                    <Clock className="mr-1 h-4 w-4" /> In Progress
                  </TabsTrigger>
                  <TabsTrigger value="upcoming">
                    <Calendar className="mr-1 h-4 w-4" /> Upcoming
                  </TabsTrigger>
                  <TabsTrigger value="completed">
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Completed
                  </TabsTrigger>
                  <TabsTrigger value="sdt">
                    <PlayCircle className="mr-1 h-4 w-4" /> SDT
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="in-progress" className="mt-4 space-y-3">
                  {inProgress.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No course in progress.</p>
                  ) : inProgress.map(renderCourseRow)}
                </TabsContent>
                <TabsContent value="upcoming" className="mt-4 space-y-3">
                  {upcoming.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No upcoming courses.</p>
                  ) : upcoming.map(renderCourseRow)}
                </TabsContent>
                <TabsContent value="completed" className="mt-4 space-y-3">
                  {completed.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No completed courses yet.</p>
                  ) : completed.map(renderCourseRow)}
                </TabsContent>
                <TabsContent value="sdt" className="mt-4">
                  <p className="py-6 text-center text-sm text-muted-foreground">Software Development Track — coming soon.</p>
                </TabsContent>
              </Tabs>
            </div>

            {/* Featured Course Banner */}
            {featured && (() => {
              const FeaturedIcon = featured.course!.icon;
              return (
              <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className={`flex h-32 w-full items-center justify-center rounded-xl bg-gradient-to-br ${featured.course!.gradient} sm:w-44`}>
                    <FeaturedIcon className="h-14 w-14 text-primary" />
                  </div>
                  <div className="flex-1">
                    <Badge className="mb-2 bg-warning/10 text-warning hover:bg-warning/10">{featured.course!.tag}</Badge>
                    <h3 className="text-lg font-bold">{featured.course!.title}</h3>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="text-sm">Progress</span>
                      <Progress value={featuredPct} className="h-2 flex-1" />
                      <span className="text-sm font-semibold">{featuredPct}%</span>
                    </div>
                    {featuredPct === 100 ? (
                      <p className="mt-2 font-semibold text-success">Congratulations, completed the course !!!</p>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">Check your Grade</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button className="bg-gradient-primary" onClick={() => setActiveCourseId(featured.course!.id)}>
                        Continue Course
                      </Button>
                      <Button variant="outline" onClick={() => navigate(`/course/${featured.course!.id}`)}>
                        Course Outline
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })()}

            {/* Announcements */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10">
                  <Megaphone className="h-5 w-5 text-warning" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">📅 Apr 14th 2026, 10:34 am</p>
                    <button className="text-xs font-semibold text-primary hover:underline">View Details</button>
                  </div>
                  <h4 className="mt-1 font-bold">পহেলা বৈশাখ উপলক্ষ্যে ছুটি ঘোষণা</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    বাংলা নববর্ষ উপলক্ষ্যে আজ ১৪ই এপ্রিল আমাদের সকল সাপোর্ট কার্যক্রম বন্ধ থাকবে।
                  </p>
                </div>
              </div>
              <Button variant="outline" className="mt-4 w-full border-primary/40 text-primary hover:bg-primary/5">
                See All Announcements
              </Button>
            </div>

            {/* Module Finish Track */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold">Module Finish Track</h3>
                <span className="rounded-md border border-border bg-muted px-3 py-1 text-xs">{monthLabel}</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
                  const done = completedDays.has(d);
                  return (
                    <div
                      key={d}
                      className={`flex h-10 items-center justify-center rounded-md border text-xs font-medium transition-smooth ${
                        done
                          ? "border-success/30 bg-success/10 text-success"
                          : "border-border bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      {d}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Video Duration */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold">Video Duration</h3>
                <span className="rounded-md border border-border bg-muted px-3 py-1 text-xs">Weekly</span>
              </div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-md bg-primary/5 px-3 py-1.5 text-xs">
                <Clock className="h-3.5 w-3.5 text-primary" />
                Total: {Math.floor(progress.length * 0.5)} Hours and {(progress.length * 12) % 60} Minutes.
              </div>
              <div className="relative h-48 rounded-lg border border-dashed border-border bg-muted/20">
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-around p-3">
                  {[0.2, 0.5, 0.3, 0.7, 0.4, 0.6, 0.35].map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div
                        className="w-6 rounded-t bg-gradient-to-t from-primary to-primary-glow"
                        style={{ height: `${h * 120}px` }}
                      />
                      <span className="text-[10px] text-muted-foreground">{15 + i} Apr</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* All Courses */}
            <div>
              <h3 className="mb-4 text-lg font-extrabold">All Courses</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {enrolledCourses.map(({ enrollment, course }) => {
                  const CardIcon = course!.icon;
                  return (
                  <div key={enrollment.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant">
                    <div className={`relative h-40 bg-gradient-to-br ${course!.gradient}`}>
                      <Badge className="absolute left-3 top-3 bg-warning text-white hover:bg-warning">
                        {course!.tag}
                      </Badge>
                      <div className="flex h-full items-center justify-center">
                        <CardIcon className="h-16 w-16 text-primary" />
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="mb-3 line-clamp-2 font-bold">{course!.title}</h4>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-primary/40 text-primary hover:bg-primary/5"
                        onClick={() => setActiveCourseId(course!.id)}
                      >
                        Continue Course <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Support Session */}
            <div>
              <h3 className="mb-4 text-lg font-extrabold">Support Session</h3>
              <div className="space-y-2 rounded-2xl border border-border bg-card p-4 shadow-soft">
                {supportSchedule.map((s) => (
                  <div
                    key={s.day}
                    className={`rounded-lg border p-3 text-sm transition-smooth ${
                      s.highlight
                        ? "border-success/40 bg-success/5 text-success"
                        : "border-border bg-muted/30 text-foreground hover:border-primary/30"
                    }`}
                  >
                    <span className="font-semibold">{s.day}:</span> {s.time}
                  </div>
                ))}
              </div>
            </div>

            {/* Sign out */}
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={handleLogout}>Sign out</Button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
