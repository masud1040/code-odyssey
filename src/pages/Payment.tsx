import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2, Shield, Clock, AlertCircle, Copy, Phone, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { adaptCourse, AdaptedCourse, DBCourse } from "@/lib/courseAdapter";

const paymentMethods = [
  {
    id: "bkash",
    name: "bKash",
    color: "bg-[#E2136E]",
    number: "01XXXXXXXXX",
    logo: "🅱️",
    instruction: "Send Money করে Transaction ID দিন",
  },
  {
    id: "nagad",
    name: "Nagad",
    color: "bg-[#F6921E]",
    number: "01XXXXXXXXX",
    logo: "🟠",
    instruction: "Send Money করে Transaction ID দিন",
  },
  {
    id: "rocket",
    name: "Rocket",
    color: "bg-[#8C3494]",
    number: "01XXXXXXXXX-1",
    logo: "🚀",
    instruction: "Send Money করে Transaction ID দিন",
  },
  {
    id: "bank",
    name: "Bank Transfer",
    color: "bg-[#1a5276]",
    number: "A/C: 1234567890 (Dutch-Bangla Bank)",
    logo: "🏦",
    instruction: "Bank Transfer করে Reference Number দিন",
  },
];

const Payment = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [course, setCourse] = useState<AdaptedCourse | null>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: user?.email || "", phone: "", trxId: "" });
  const [step, setStep] = useState<"info" | "payment" | "verify" | "success">("info");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    (async () => {
      const [c, b] = await Promise.all([
        supabase.from("courses").select("*").eq("id", courseId).maybeSingle(),
        supabase.from("batches").select("*").eq("course_id", courseId).eq("status", "upcoming").order("start_date"),
      ]);
      const adapted = c.data ? adaptCourse(c.data as DBCourse) : null;
      if (adapted?.isFree) {
        navigate(`/course/${courseId}`, { replace: true });
        return;
      }
      setCourse(adapted);
      setBatches(b.data || []);
      if (b.data?.[0]) setBatchId(b.data[0].id);
      setLoading(false);
    })();
  }, [courseId, navigate]);

  if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold">Course not found</h1>
          <Button className="mt-6" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Home
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const method = paymentMethods.find((m) => m.id === selectedMethod);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Number copied to clipboard" });
  };

  const handleSubmit = async () => {
    if (!form.trxId.trim()) {
      toast({ title: "Error", description: "Transaction ID দিন", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: "Login required", description: "প্রথমে login করো", variant: "destructive" });
      navigate(`/auth?redirect=/course/${course!.id}/payment`);
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("enrollments").insert({
      user_id: user.id,
      course_id: course!.id,
      batch_id: batchId,
      user_email: form.email || user.email,
      payment_method: selectedMethod,
      transaction_id: form.trxId,
      amount: course!.priceAmount,
      status: "pending",
    });
    setSubmitting(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setStep("success");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="container mx-auto max-w-2xl px-4 py-10">
        <Button variant="ghost" size="sm" onClick={() => step === "info" ? navigate(`/course/${course.id}`) : setStep(step === "verify" ? "payment" : step === "payment" ? "info" : "info")} className="mb-6 text-muted-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        {/* Progress Steps */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {["info", "payment", "verify"].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                step === s ? "bg-primary text-primary-foreground" :
                ["info", "payment", "verify", "success"].indexOf(step) > i ? "bg-success text-white" :
                "bg-muted text-muted-foreground"
              }`}>
                {["info", "payment", "verify", "success"].indexOf(step) > i ? "✓" : i + 1}
              </div>
              {i < 2 && <div className="h-0.5 w-8 bg-muted" />}
            </div>
          ))}
        </div>

        {/* Course Summary */}
        <div className="mb-6 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold">{course.title}</p>
              <p className="text-xs text-muted-foreground">{course.duration} · {course.students} students</p>
            </div>
            <p className="text-xl font-extrabold text-primary">{course.price}</p>
          </div>
        </div>

        {/* Step 1: Personal Info */}
        {step === "info" && (
          <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">তোমার তথ্য দাও</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" placeholder="তোমার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input id="email" type="email" placeholder="email@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input id="phone" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <Button
              className="w-full bg-gradient-primary shadow-elegant"
              disabled={!form.name || !form.email || !form.phone}
              onClick={() => setStep("payment")}
            >
              Continue to Payment
            </Button>
          </div>
        )}

        {/* Step 2: Select Payment Method */}
        {step === "payment" && (
          <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">Payment Method সিলেক্ট করো</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {paymentMethods.map((pm) => (
                <button
                  key={pm.id}
                  onClick={() => setSelectedMethod(pm.id)}
                  className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-smooth ${
                    selectedMethod === pm.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                >
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${pm.color} text-lg text-white`}>
                    {pm.logo}
                  </span>
                  <span className="font-semibold text-sm">{pm.name}</span>
                </button>
              ))}
            </div>

            {method && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <p className="mb-2 text-sm font-semibold">{method.instruction}</p>
                <div className="flex items-center gap-2 rounded-lg bg-background p-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 font-mono text-sm font-bold">{method.number}</span>
                  <Button variant="ghost" size="sm" onClick={() => handleCopy(method.number)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>Amount: <strong className="text-foreground">{course.price}</strong> — Send Money করার পর Transaction ID নিচের step এ দিন।</span>
                </div>
              </div>
            )}

            <Button
              className="w-full bg-gradient-primary shadow-elegant"
              disabled={!selectedMethod}
              onClick={() => setStep("verify")}
            >
              I've Sent the Money — Next
            </Button>
          </div>
        )}

        {/* Step 3: TRX ID Verification */}
        {step === "verify" && (
          <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">Transaction ID দিন</h2>
            <p className="text-sm text-muted-foreground">
              {method?.name} থেকে Send Money করার পর যে Transaction ID পেয়েছো সেটা নিচে দাও। আমরা verify করে তোমাকে enroll করব।
            </p>
            <div>
              <Label htmlFor="trxId">Transaction ID / Reference Number *</Label>
              <Input
                id="trxId"
                placeholder="e.g. TRX123ABC456"
                value={form.trxId}
                onChange={(e) => setForm({ ...form, trxId: e.target.value })}
                className="mt-1 font-mono"
              />
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-xs text-muted-foreground">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <span>Verification সাধারণত ১-২ ঘন্টার মধ্যে হয়। অফিস আওয়ারের বাইরে হলে পরবর্তী কর্মদিবসে verify করা হবে।</span>
            </div>
            <Button className="w-full bg-gradient-primary shadow-elegant" onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Verifying..." : "Submit for Verification"}
            </Button>
          </div>
        )}

        {/* Step 4: Success */}
        {step === "success" && (
          <div className="space-y-6 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-2xl font-extrabold">Payment Submitted!</h2>
            <p className="text-muted-foreground">
              তোমার payment verification এর জন্য submit হয়েছে। আমরা তোমার Transaction ID verify করে email এ confirmation পাঠাবো।
            </p>
            <div className="rounded-xl border border-border bg-background p-4 text-left text-sm">
              <div className="space-y-2">
                <div className="flex justify-between"><span className="text-muted-foreground">Name:</span><span className="font-medium">{form.name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Email:</span><span className="font-medium">{form.email}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Phone:</span><span className="font-medium">{form.phone}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Method:</span><span className="font-medium">{method?.name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">TRX ID:</span><span className="font-mono font-bold text-primary">{form.trxId}</span></div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>Your payment information is secure</span>
            </div>
            <div className="flex justify-center gap-2">
              <Button onClick={() => navigate("/dashboard")} className="bg-gradient-primary">
                Go to Dashboard
              </Button>
              <Button onClick={() => navigate("/")} variant="outline">Home</Button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Payment;
