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
import { BookOpen, Play, CheckCircle2, Clock, FileText, Loader2, Award, TrendingUp } from "lucide-react";

interface Enrollment { id: string; course_id: string; status: string; created_at: string; }
interface ProgressRow { course_id: string; lesson_key: string; }

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<{ title: string; videoUrl: string; key: string } | null>(null);
  const [assignment, setAssignment] = useState({ title: "", content: "", link: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [e, p] = await Promise.all([
        supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
        supabase.from("lesson_progress").select("course_id, lesson_key"),
      ]);
      setEnrollments((e.data as Enrollment[]) || []);
      setProgress((p.data as ProgressRow[]) || []);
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

  const overallProgress = enrolledCourses.length
    ? Math.round(enrolledCourses.reduce((sum, x) => sum + courseProgress(x.course!.id), 0) / enrolledCourses.length)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">My Learning</h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>Sign out</Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <BookOpen className="mb-2 h-6 w-6 text-primary" />
            <p className="text-2xl font-extrabold">{enrolledCourses.length}</p>
            <p className="text-xs text-muted-foreground">Enrolled Courses</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <CheckCircle2 className="mb-2 h-6 w-6 text-success" />
            <p className="text-2xl font-extrabold">{progress.length}</p>
            <p className="text-xs text-muted-foreground">Lessons Completed</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <TrendingUp className="mb-2 h-6 w-6 text-primary" />
            <p className="text-2xl font-extrabold">{overallProgress}%</p>
            <p className="text-xs text-muted-foreground">Overall Progress</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : enrolledCourses.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <Award className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-bold">এখনো কোনো course নেই</h2>
            <p className="mb-6 text-sm text-muted-foreground">প্রথম course টা enroll করে শুরু করো</p>
            <Button onClick={() => navigate("/")} className="bg-gradient-primary shadow-elegant">Browse Courses</Button>
          </div>
        ) : !activeCourseId ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrolledCourses.map(({ enrollment, course }) => {
              const pct = courseProgress(course!.id);
              return (
                <button key={enrollment.id} onClick={() => setActiveCourseId(course!.id)}
                  className="group rounded-2xl border border-border bg-card p-5 text-left shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant">
                  <div className="mb-3 flex items-start justify-between">
                    <Badge variant={enrollment.status === "active" ? "default" : "secondary"}>
                      {enrollment.status === "active" ? "Active" : "Pending Verify"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{course!.duration}</span>
                  </div>
                  <h3 className="mb-2 font-bold group-hover:text-primary">{course!.title}</h3>
                  <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{course!.desc}</p>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-semibold">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            <Button variant="ghost" size="sm" onClick={() => { setActiveCourseId(null); setActiveLesson(null); }} className="mb-4">
              ← Back to courses
            </Button>

            <div className="mb-6 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h2 className="text-xl font-extrabold">{activeCourse!.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{activeCourse!.desc}</p>
              {activeEnrollment?.status !== "active" && (
                <div className="mt-3 rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs">
                  <Clock className="mr-1 inline h-3 w-3 text-warning" /> Payment verification পেন্ডিং। Verify হলে পুরো course unlock হবে।
                </div>
              )}
              <div className="mt-3">
                <Progress value={courseProgress(activeCourse!.id)} className="h-2" />
                <p className="mt-1 text-xs text-muted-foreground">{completedKeys.size} / {lessonsForActive.length} lessons complete</p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              {/* Player + Tabs */}
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-border bg-black shadow-soft">
                  {activeLesson ? (
                    <video key={activeLesson.videoUrl} controls className="aspect-video w-full" src={activeLesson.videoUrl} />
                  ) : (
                    <div className="flex aspect-video items-center justify-center text-center text-muted-foreground">
                      <div>
                        <Play className="mx-auto mb-2 h-10 w-10 opacity-50" />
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

              {/* Lessons sidebar */}
              <div className="rounded-2xl border border-border bg-card p-4">
                <h3 className="mb-3 px-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">Lessons</h3>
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
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
