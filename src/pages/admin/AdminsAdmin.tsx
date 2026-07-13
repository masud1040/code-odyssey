import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2, ShieldCheck } from "lucide-react";

interface AdminRow { user_id: string; email: string; created_at: string; }

export default function AdminsAdmin() {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("list_admins");
    if (error) toast({ title: "Failed to load", description: error.message, variant: "destructive" });
    else setAdmins((data as AdminRow[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    const { error } = await supabase.rpc("promote_admin_by_email", { _email: email.trim() });
    setBusy(false);
    if (error) return toast({ title: "Failed", description: error.message, variant: "destructive" });
    toast({ title: "Admin added", description: email });
    setEmail("");
    load();
  };

  const remove = async (em: string) => {
    if (!confirm(`Remove admin: ${em}?`)) return;
    const { error } = await supabase.rpc("revoke_admin_by_email", { _email: em });
    if (error) return toast({ title: "Failed", description: error.message, variant: "destructive" });
    toast({ title: "Admin removed" });
    load();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold"><ShieldCheck className="h-6 w-6 text-primary" /> Admin Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add or remove admin access by email. User must already have an account.</p>
      </div>

      <Card className="p-5">
        <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="newadmin@example.com" required />
          </div>
          <Button type="submit" disabled={busy} className="bg-gradient-primary">
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />} Add Admin
          </Button>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-semibold">Current Admins ({admins.length})</h2>
        {loading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : admins.length === 0 ? (
          <p className="text-sm text-muted-foreground">No admins yet.</p>
        ) : (
          <ul className="divide-y">
            {admins.map((a) => (
              <li key={a.user_id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{a.email}</p>
                  <p className="text-xs text-muted-foreground">Since {new Date(a.created_at).toLocaleDateString()}</p>
                </div>
                {a.email.toLowerCase() !== "hottered@gmail.com" && (
                  <Button variant="ghost" size="sm" onClick={() => remove(a.email)} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
