import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShieldCheck } from "lucide-react";

export const DemoAdminButton = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const enter = async () => {
    setBusy(true);
    const DEMO_EMAIL = "demo-admin@hottered.local";
    const DEMO_PASS = "demo-admin-password-2026";
    let userId = user?.id;
    if (!userId) {
      let { error: signInError } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASS });
      if (signInError) {
        const { error: signUpError } = await supabase.auth.signUp({
          email: DEMO_EMAIL, password: DEMO_PASS,
          options: { data: { full_name: "Demo Admin", phone: "0000000000" } },
        });
        if (signUpError && !signUpError.message.toLowerCase().includes("already")) {
          setBusy(false);
          return toast({ title: "Demo login failed", description: signUpError.message, variant: "destructive" });
        }
        const retry = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASS });
        if (retry.error) { setBusy(false); return toast({ title: "Demo login failed", description: retry.error.message, variant: "destructive" }); }
      }
    }
    const { error } = await supabase.rpc("grant_demo_admin");
    setBusy(false);
    if (error) return toast({ title: "Could not grant admin", description: error.message, variant: "destructive" });
    toast({ title: "Demo admin enabled!", description: "Welcome to admin panel" });
    navigate("/admin");
  };

  return (
    <button onClick={enter} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-2 text-xs font-bold text-warning transition-smooth hover:bg-warning/20 disabled:opacity-50">
      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldCheck className="h-3 w-3" />}
      Demo Admin Login (no password)
    </button>
  );
};
