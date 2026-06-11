import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Row = {
  id?: string;
  name: string;
  email: string;
  role: string;
  avatar_url: string;
  bio: string;
  is_ceo: boolean;
  sort_order: number;
  published: boolean;
};

const blank: Row = {
  name: "", email: "", role: "Instructor", avatar_url: "", bio: "",
  is_ceo: false, sort_order: 100, published: true,
};

export default function InstructorsAdmin() {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [editing, setEditing] = useState<Row>(blank);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("instructors" as any)
      .select("*")
      .order("is_ceo", { ascending: false })
      .order("sort_order", { ascending: true });
    setRows(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.name.trim()) {
      return toast({ title: "Name required", variant: "destructive" });
    }
    const payload: any = { ...editing };
    delete payload.created_at; delete payload.updated_at;
    const { error } = isNew
      ? await supabase.from("instructors" as any).insert(payload)
      : await supabase.from("instructors" as any).update(payload).eq("id", editing.id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Saved" });
    setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this instructor?")) return;
    await supabase.from("instructors" as any).delete().eq("id", id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold md:text-3xl">Instructors</h1>
          <p className="text-sm text-muted-foreground">CEO প্রথমে, এরপর বাকি instructors</p>
        </div>
        <Button
          onClick={() => { setEditing({ ...blank, sort_order: (rows.length + 1) * 10 }); setIsNew(true); setOpen(true); }}
          className="bg-gradient-primary"
        >
          <Plus className="mr-1 h-4 w-4" /> New
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="grid gap-3">
          {rows.map((r) => (
            <Card key={r.id} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-bold">
                  {r.is_ceo && <Crown className="h-4 w-4 text-primary" />}
                  {r.name}
                </p>
                <p className="mt-0.5 text-xs text-primary">{r.role}</p>
                {r.email && <p className="mt-0.5 text-xs text-muted-foreground">{r.email}</p>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing({ ...blank, ...r }); setIsNew(false); setOpen(true); }}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => remove(r.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          ))}
          {rows.length === 0 && <p className="py-10 text-center text-muted-foreground">No instructors yet.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? "New Instructor" : "Edit Instructor"}</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Name *</Label>
              <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={editing.email || ""} onChange={(e) => setEditing({ ...editing, email: e.target.value })} placeholder="name@hottered.com" />
            </div>
            <div>
              <Label>Role</Label>
              <Input value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} placeholder="Founder & CEO / Lead Instructor / Instructor" />
            </div>
            <div>
              <Label>Avatar URL (optional)</Label>
              <Input value={editing.avatar_url || ""} onChange={(e) => setEditing({ ...editing, avatar_url: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <Label>Short bio (optional)</Label>
              <Textarea rows={3} value={editing.bio || ""} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label>Mark as CEO</Label>
                <p className="text-[11px] text-muted-foreground">CEO সবসময় সবার উপরে দেখানো হবে</p>
              </div>
              <Switch checked={editing.is_ceo} onCheckedChange={(v) => setEditing({ ...editing, is_ceo: v })} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label>Published</Label>
              <Switch checked={editing.published} onCheckedChange={(v) => setEditing({ ...editing, published: v })} />
            </div>
            <div>
              <Label>Sort order (lower = first)</Label>
              <Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} className="bg-gradient-primary">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
