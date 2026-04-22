import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Batch = { id?: string; course_id: string; name: string; start_date: string | null; end_date: string | null; seats: number; status: string; notes: string | null };

export default function BatchesAdmin() {
  const { toast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Batch>({ course_id: "", name: "", start_date: "", end_date: "", seats: 0, status: "upcoming", notes: "" });
  const [isNew, setIsNew] = useState(true);

  const load = async () => {
    setLoading(true);
    const [b, c] = await Promise.all([
      supabase.from("batches").select("*").order("start_date", { ascending: true }),
      supabase.from("courses").select("id,title").order("sort_order"),
    ]);
    setBatches((b.data as Batch[]) || []);
    setCourses(c.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.course_id || !editing.name) return toast({ title: "Course & Name required", variant: "destructive" });
    const payload = { ...editing, start_date: editing.start_date || null, end_date: editing.end_date || null };
    const { error } = isNew ? await supabase.from("batches").insert(payload) : await supabase.from("batches").update(payload).eq("id", editing.id!);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Saved" });
    setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this batch?")) return;
    await supabase.from("batches").delete().eq("id", id); load();
  };

  const courseTitle = (id: string) => courses.find((c) => c.id === id)?.title || id;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold md:text-3xl">Batches</h1><p className="text-sm text-muted-foreground">পরবর্তী ব্যাচের সময়সূচি manage করো</p></div>
        <Button onClick={() => { setEditing({ course_id: courses[0]?.id || "", name: "", start_date: "", end_date: "", seats: 0, status: "upcoming", notes: "" }); setIsNew(true); setOpen(true); }} className="bg-gradient-primary"><Plus className="mr-1 h-4 w-4" /> New Batch</Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <div className="grid gap-3">
          {batches.map((b) => (
            <Card key={b.id} className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10 text-warning"><Calendar className="h-5 w-5" /></div>
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{b.name}</h3><Badge variant={b.status === "upcoming" ? "default" : "secondary"}>{b.status}</Badge></div>
                  <p className="text-xs text-muted-foreground">{courseTitle(b.course_id)} • Start: {b.start_date || "TBA"} • {b.seats} seats</p>
                  {b.notes && <p className="mt-1 text-xs text-muted-foreground">{b.notes}</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(b); setIsNew(false); setOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => remove(b.id!)}><Trash2 className="h-3 w-3" /></Button>
              </div>
            </Card>
          ))}
          {batches.length === 0 && <p className="py-10 text-center text-muted-foreground">No batches yet.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{isNew ? "New Batch" : "Edit Batch"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Label>Course</Label>
              <Select value={editing.course_id} onValueChange={(v) => setEditing({ ...editing, course_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Batch name</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Batch 12" /></div>
            <div><Label>Status</Label>
              <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="upcoming">Upcoming</SelectItem><SelectItem value="ongoing">Ongoing</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Start date</Label><Input type="date" value={editing.start_date || ""} onChange={(e) => setEditing({ ...editing, start_date: e.target.value })} /></div>
            <div><Label>End date</Label><Input type="date" value={editing.end_date || ""} onChange={(e) => setEditing({ ...editing, end_date: e.target.value })} /></div>
            <div><Label>Seats</Label><Input type="number" value={editing.seats} onChange={(e) => setEditing({ ...editing, seats: Number(e.target.value) })} /></div>
            <div className="sm:col-span-2"><Label>Notes</Label><Textarea rows={2} value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} className="bg-gradient-primary">Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
