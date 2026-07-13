import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, ArrowRight, ArrowLeft, CheckCircle2, PlayCircle, Star, Loader2, Calendar, Sparkles } from "lucide-react";
import { DemoClassModal } from "@/components/DemoClassModal";
import { supabase } from "@/integrations/supabase/client";
import { adaptCourse, AdaptedCourse, DBCourse } from "@/lib/courseAdapter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [course, setCourse] = useState<AdaptedCourse | null>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSemester, setActiveSemester] = useState(0);
  const [demoOpen, setDemoOpen] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const handleEnroll = async () => {
    if (!course) return;
    if (!course.isFree) {
      navigate(`/course/${course.id}/payment`);
      return;
    }
    if (!user) {
      navigate(`/auth?redirect=/course/${course.id}`);
      return;
    }
    setEnrolling(true);
    const { error } = await supabase.from("enrollments").insert({
      user_id: user.id,
      course_id: course.id,
      user_email: user.email,
      amount: 0,
      payment_method: "free",
      transaction_id: `FREE-${Date.now()}`,
      status: "active",
    });
    setEnrolling(false);
    if (error) {
      if (error.code === "23505") {
        toast({ title: "Already enrolled", description: "Going to your class..." });
        navigate("/my-class");
        return;
      }
      return toast({ title: "Error", description: error.message, variant: "destructive" });
    }
    toast({ title: "Enrolled! ✅", description: "তুমি এই free কোর্স এ enroll হয়েছ" });
    navigate("/my-class");
  };

  useEffect(() => {
    if (!courseId) return;
    (async () => {
      const [c, b] = await Promise.all([
        supabase.from("courses").select("*").eq("id", courseId).maybeSingle(),
        supabase.from("batches").select("*").eq("course_id", courseId).order("start_date"),
      ]);
      setCourse(c.data ? adaptCourse(c.data as DBCourse) : null);
      setBatches(b.data || []);
      setLoading(false);
    })();
  }, [courseId]);

  if (loading) return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-20" />
      <Footer />
    </div>
  );

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold">Course not found</h1>
          <Button className="mt-6" onClick={() => navigate("/")}><ArrowLeft className="mr-2 h-4 w-4" /> Go Home</Button>
        </div>
        <Footer />
      </div>
    );
  }

  const Icon = course.icon;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <section className={`relative bg-gradient-to-br ${course.gradient} py-16`}>
        <div className="container mx-auto px-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="mb-6 text-muted-foreground hover:text-foreground"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Courses</Button>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center">
            <div className="flex-1">
              {course.isFree ? <Badge className="mb-3 bg-success/15 text-success">FREE COURSE</Badge> : course.tag && <Badge className="mb-3 bg-primary/10 text-primary">{course.tag}</Badge>}
              <h1 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">{course.title}</h1>
              <p className="mt-4 max-w-2xl text-muted-foreground">{course.fullDesc}</p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {course.duration}</span>
                <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {course.students} students</span>
                <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 text-warning" /> 4.8/5 rating</span>
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className={`group shadow-elegant ${course.isFree ? "bg-success hover:bg-success/90" : "bg-gradient-primary"}`} onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : course.isFree ? <Sparkles className="mr-2 h-4 w-4" /> : null}
                  {course.isFree ? "Enroll Free Now" : `Enroll Now — ${course.price}`}
                  {!enrolling && <ArrowRight className="ml-2 h-4 w-4 transition-smooth group-hover:translate-x-1" />}
                </Button>
                <Button size="lg" variant="outline" className="border-primary/30 hover:bg-primary/5" onClick={() => setDemoOpen(true)}>
                  <PlayCircle className="mr-2 h-4 w-4" /> Watch Demo Class
                </Button>
              </div>
            </div>
            <div className="flex h-40 w-40 items-center justify-center rounded-3xl border border-primary/10 bg-background/50 shadow-elegant backdrop-blur lg:h-52 lg:w-52">
              <Icon className="h-20 w-20 text-primary opacity-80 lg:h-28 lg:w-28" strokeWidth={1.2} />
            </div>
          </div>
        </div>
      </section>

      {batches.length > 0 && (
        <section className="border-b border-border bg-card/50 py-8">
          <div className="container mx-auto px-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Calendar className="h-4 w-4" /> পরবর্তী ব্যাচের সময়সূচি</h3>
            <div className="flex flex-wrap gap-3">
              {batches.map((b) => (
                <div key={b.id} className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3 pr-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Calendar className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm font-bold">{b.name} · <span className="text-xs font-normal text-muted-foreground">{b.status}</span></p>
                    <p className="text-xs text-muted-foreground">Start: {b.start_date || "TBA"} · {b.seats} seats</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {course.instructors.length > 0 && (
        <section className="border-b border-border bg-card/50 py-8">
          <div className="container mx-auto px-4">
            <h3 className="mb-4 text-sm font-semibold text-muted-foreground">Instructors</h3>
            <div className="flex flex-wrap gap-6">
              {course.instructors.map((inst: any) => (
                <div key={inst.name} className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3 pr-6">
                  <img src={inst.avatar} alt={inst.name} className="h-12 w-12 rounded-full bg-muted" />
                  <div><p className="text-sm font-bold">{inst.name}</p><p className="text-xs text-muted-foreground">{inst.role}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-2 text-center text-2xl font-extrabold md:text-3xl">What you'll learn</h2>
          <p className="mb-8 text-center text-muted-foreground">{course.semesters.length} সেমিস্টার — সম্পূর্ণ কারিকুলাম</p>
          {course.semesters.length > 0 && (
            <>
              <div className="mb-8 flex flex-wrap justify-center gap-2">
                {course.semesters.map((sem: any, i: number) => (
                  <button key={sem.name} onClick={() => setActiveSemester(i)}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition-smooth ${activeSemester === i ? "bg-primary text-primary-foreground shadow-soft" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>{sem.name}</button>
                ))}
              </div>
              <div className="mx-auto max-w-3xl space-y-6">
                {course.semesters[activeSemester]?.modules?.map((mod: any) => (
                  <div key={mod.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                    <h3 className="mb-4 border-b border-border pb-3 text-center text-lg font-bold">{mod.title}</h3>
                    <ul className="space-y-2.5">
                      {mod.topics?.map((topic: string) => (
                        <li key={topic} className="flex items-start gap-2.5 text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /><span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {course.features.length > 0 && (
        <section className="border-t border-border bg-card/50 py-16">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 text-center text-2xl font-extrabold">কোর্সে যা যা পাচ্ছো</h2>
            <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
              {course.features.map((f: string) => (
                <div key={f} className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" /><span className="text-sm font-medium">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div><p className={`text-xl font-extrabold ${course.isFree ? "text-success" : "text-primary"}`}>{course.isFree ? "Free" : course.price}</p><p className="text-xs text-muted-foreground">{course.duration}</p></div>
          <Button className={`shadow-elegant ${course.isFree ? "bg-success hover:bg-success/90" : "bg-gradient-primary"}`} onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
            {course.isFree ? "Enroll Free" : "Enroll Now"} <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="pb-20 md:pb-0" />
      <Footer />
      <DemoClassModal open={demoOpen} onClose={() => setDemoOpen(false)} demoClasses={course.demoClasses} courseTitle={course.title} />
    </div>
  );
};

export default CourseDetail;
