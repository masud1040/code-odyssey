import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { generateReceipt, generateCertificate } from "@/lib/pdfGen";
import { adaptCourse, AdaptedCourse, DBCourse } from "@/lib/courseAdapter";
import {
  Loader2, LogOut, User, Receipt, Award, BookOpen, ArrowRight,
  KeyRound, Mail, Phone, Save, Download, GraduationCap, ChevronRight, Clock,
} from "lucide-react";

interface Enrollment {
  id: string;
  course_id: string;
  status: string;
  amount: number | null;
  payment_method: string | null;
  transaction_id: string | null;
  created_at: string;
  user_email: string | null;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [coursesById, setCoursesById] = useState<Record<string, AdaptedCourse>>({});
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [companyName, setCompanyName] = useState("Hottered");
  const [savingProfile, setSavingProfile] = useState(false);
  const [pwd, setPwd] = useState({ next: "", confirm: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [e, c, p, s] = await Promise.all([
        supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
        supabase.from("courses").select("*"),
        supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
        supabase.from("site_settings").select("company_name").eq("id", "main").maybeSingle(),
      ]);
      setEnrollments((e.data as Enrollment[]) || []);
      const map: Record<string, AdaptedCourse> = {};
      ((c.data as DBCourse[]) || []).forEach((row) => { map[row.id] = adaptCourse(row); });
      setCoursesById(map);
      setProfile({ full_name: p.data?.full_name || "", phone: p.data?.phone || "" });
      if (s.data?.company_name) setCompanyName(s.data.company_name);
      setLoading(false);
    })();
  }, [user]);

  const studentName = profile.full_name || user?.email?.split("@")[0] || "Student";

  const saveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: profile.full_name, phone: profile.phone })
      .eq("id", user.id);
    setSavingProfile(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Profile updated ✅" });
  };

  const savePassword = async () => {
    if (pwd.next.length < 6) return toast({ title: "Password must be 6+ characters", variant: "destructive" });
    if (pwd.next !== pwd.confirm) return toast({ title: "Passwords don't match", variant: "destructive" });
    setSavingPwd(true);
    const { error } = await supabase.auth.updateUser({ password: pwd.next });
    setSavingPwd(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setPwd({ next: "", confirm: "" });
    toast({ title: "Password updated ✅" });
  };

  const downloadReceipt = (en: Enrollment) => {
    const c = coursesById[en.course_id];
    generateReceipt({
      studentName,
      email: en.user_email || user?.email || "",
      courseTitle: c?.title || en.course_id,
      amount: Number(en.amount) || 0,
      paymentMethod: en.payment_method || "—",
      transactionId: en.transaction_id || "—",
      enrollmentId: en.id,
      date: new Date(en.created_at).toLocaleDateString(),
      companyName,
    });
  };

  const downloadCertificate = (en: Enrollment) => {
    const c = coursesById[en.course_id];
    generateCertificate({
      studentName,
      courseTitle: c?.title || en.course_id,
      date: new Date().toLocaleDateString(),
      certificateId: en.id,
      companyName,
    });
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/30">
        <Navbar />
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        <Footer />
      </div>
    );
  }

  const activeCount = enrollments.filter((e) => e.status === "verified" || e.status === "active").length;
  const pendingCount = enrollments.filter((e) => e.status === "pending").length;

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      <div className="container mx-auto max-w-5xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold md:text-3xl">Welcome, {studentName} 👋</h1>
            <p className="mt-1 text-sm text-muted-foreground">তোমার profile, classes ও receipts এক জায়গায়</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="text-destructive hover:text-destructive">
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>

        {/* Quick stats */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <Card className="flex items-center gap-3 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10"><BookOpen className="h-5 w-5 text-primary" /></div>
            <div><p className="text-xs text-muted-foreground">Enrolled</p><p className="text-2xl font-extrabold">{enrollments.length}</p></div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10"><GraduationCap className="h-5 w-5 text-success" /></div>
            <div><p className="text-xs text-muted-foreground">Active</p><p className="text-2xl font-extrabold text-success">{activeCount}</p></div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning/10"><Clock className="h-5 w-5 text-warning" /></div>
            <div><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-extrabold text-warning">{pendingCount}</p></div>
          </Card>
        </div>

        {/* Go to My Class card */}
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-gradient-primary p-5 text-primary-foreground">
          <div>
            <p className="text-xs uppercase tracking-wider opacity-80">Continue Learning</p>
            <p className="mt-1 text-lg font-extrabold">তোমার classes দেখো</p>
          </div>
          <Button asChild variant="secondary" className="rounded-full">
            <Link to="/my-class">My Class <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </Card>

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile"><User className="mr-1.5 h-4 w-4" />Profile</TabsTrigger>
            <TabsTrigger value="receipts"><Receipt className="mr-1.5 h-4 w-4" />Receipts</TabsTrigger>
            <TabsTrigger value="certificates"><Award className="mr-1.5 h-4 w-4" />Certificates</TabsTrigger>
          </TabsList>

          {/* Profile */}
          <TabsContent value="profile" className="space-y-4">
            <Card className="space-y-4 p-6">
              <div>
                <h3 className="text-lg font-bold">Personal Information</h3>
                <p className="text-xs text-muted-foreground">তোমার নাম, ফোন আপডেট করো</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Full Name</Label>
                  <Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} placeholder="তোমার পুরো নাম" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="01XXXXXXXXX" />
                </div>
                <div className="sm:col-span-2">
                  <Label className="flex items-center gap-1.5 text-muted-foreground"><Mail className="h-3.5 w-3.5" /> Email</Label>
                  <Input value={user?.email || ""} disabled />
                </div>
              </div>
              <Button onClick={saveProfile} disabled={savingProfile} className="bg-gradient-primary">
                {savingProfile ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save Profile
              </Button>
            </Card>

            <Card className="space-y-4 p-6">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold"><KeyRound className="h-4 w-4" />Change Password</h3>
                <p className="text-xs text-muted-foreground">নতুন password সেট করো (6+ characters)</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>New Password</Label>
                  <Input type="password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} />
                </div>
                <div>
                  <Label>Confirm Password</Label>
                  <Input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} />
                </div>
              </div>
              <Button onClick={savePassword} disabled={savingPwd || !pwd.next} variant="outline">
                {savingPwd ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />} Update Password
              </Button>
            </Card>
          </TabsContent>

          {/* Receipts */}
          <TabsContent value="receipts">
            <Card>
              {enrollments.length === 0 ? (
                <div className="py-12 text-center">
                  <Receipt className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">এখনো কোনো enrollment নেই</p>
                  <Button className="mt-4 bg-gradient-primary" onClick={() => navigate("/")}>Browse Courses</Button>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {enrollments.map((en) => {
                    const c = coursesById[en.course_id];
                    return (
                      <div key={en.id} className="flex flex-wrap items-center gap-3 p-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                          <Receipt className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{c?.title || en.course_id}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {new Date(en.created_at).toLocaleDateString()} • {en.payment_method || "—"}
                            {en.amount ? ` • ৳${en.amount}` : ""}
                          </p>
                        </div>
                        <Badge
                          variant={en.status === "verified" || en.status === "active" ? "default" : en.status === "rejected" ? "destructive" : "secondary"}
                          className="capitalize"
                        >
                          {en.status}
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => downloadReceipt(en)}>
                          <Download className="mr-1.5 h-3.5 w-3.5" />Receipt
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Certificates */}
          <TabsContent value="certificates">
            <Card>
              {enrollments.filter((e) => e.status === "verified" || e.status === "active").length === 0 ? (
                <div className="py-12 text-center">
                  <Award className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Active enrollment নেই — কোর্স সম্পন্ন করলে certificate পাবে</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {enrollments
                    .filter((e) => e.status === "verified" || e.status === "active")
                    .map((en) => {
                      const c = coursesById[en.course_id];
                      return (
                        <div key={en.id} className="flex flex-wrap items-center gap-3 p-4">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10">
                            <Award className="h-5 w-5 text-success" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-bold">{c?.title || en.course_id}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">Certificate ID: {en.id.slice(0, 8).toUpperCase()}</p>
                          </div>
                          <Button size="sm" className="bg-gradient-primary" onClick={() => downloadCertificate(en)}>
                            <Download className="mr-1.5 h-3.5 w-3.5" />Certificate
                          </Button>
                        </div>
                      );
                    })}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
