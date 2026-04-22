import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Course = {
  id: string; title: string; short_desc: string; full_desc: string;
  price: string; price_amount: number; duration: string; students: string;
  tag: string; gradient: string; icon: string;
  semesters: any; instructors: any; demo_classes: any; features: any;
  sort_order: number; published: boolean;
};

const empty: Course = {
  id: "", title: "", short_desc: "", full_desc: "",
  price: "৳ 0", price_amount: 0, duration: "", students: "0",
  tag: "", gradient: "from-primary/10 to-primary-glow/10", icon: "Code",
  semesters: [], instructors: [], demo_classes: [], features: [],
  sort_order: 0, published: true,
};

export default function CoursesAdmin() {
  const { toast } = useToast();
  const [list, setList] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Course>(empty);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("courses").select("*").order("sort_order");
    setList((data as Course[]) || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing({ ...empty }); setIsNew(true); setOpen(true); };
  const openEdit = (c: Course) => { setEditing({ ...c }); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing.id || !editing.title) return toast({ title: "ID & Title required", variant: "destructive" });
    setSaving(true);
    const payload = { ...editing };
    const { error } = isNew
      ? await supabase.from("courses").insert(payload)
      : await supabase.from("courses").update(payload).eq("id", editing.id);
    setSaving(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Saved!" });
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this course? Related batches/enrollments may also be affected.")) return;
    const { error } = await supabase.from("courses").delete().eq("id", id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Deleted" });
    load();
  };

  const setJson = (key: keyof Course, value: string) => {
    try { setEditing({ ...editing, [key]: JSON.parse(value || "[]") }); }
    catch { /* keep typing */ setEditing({ ...editing, [key]: value as any }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold md:text-3xl">Courses</h1><p className="text-sm text-muted-foreground">Course add, edit, বা delete করো</p></div>
        <Button onClick={openNew} className="bg-gradient-primary"><Plus className="mr-1 h-4 w-4" /> New</Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><BookOpen className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><h3 className="truncate font-bold">{c.title}</h3>{c.tag && <Badge variant="secondary">{c.tag}</Badge>}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.short_desc}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>{c.price}</span><span>•</span><span>{c.duration}</span><span>•</span><span>{c.students} students</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(c)}><Pencil className="mr-1 h-3 w-3" /> Edit</Button>
                <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => remove(c.id)}><Trash2 className="mr-1 h-3 w-3" /> Delete</Button>
              </div>
            </Card>
          ))}
          {list.length === 0 && <p className="col-span-full py-10 text-center text-muted-foreground">No courses yet.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? "New Course" : "Edit Course"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>ID (slug)</Label><Input disabled={!isNew} value={editing.id} onChange={(e) => setEditing({ ...editing, id: e.target.value })} placeholder="my-course" /></div>
            <div><Label>Title</Label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
            <div className="sm:col-span-2"><Label>Short description</Label><Input value={editing.short_desc} onChange={(e) => setEditing({ ...editing, short_desc: e.target.value })} /></div>
            <div className="sm:col-span-2"><Label>Full description</Label><Textarea rows={3} value={editing.full_desc} onChange={(e) => setEditing({ ...editing, full_desc: e.target.value })} /></div>
            <div><Label>Price (display)</Label><Input value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} /></div>
            <div><Label>Price amount (number)</Label><Input type="number" value={editing.price_amount} onChange={(e) => setEditing({ ...editing, price_amount: Number(e.target.value) })} /></div>
            <div><Label>Duration</Label><Input value={editing.duration} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} /></div>
            <div><Label>Students label</Label><Input value={editing.students} onChange={(e) => setEditing({ ...editing, students: e.target.value })} /></div>
            <div><Label>Tag</Label><Input value={editing.tag} onChange={(e) => setEditing({ ...editing, tag: e.target.value })} /></div>
            <div><Label>Icon (Code, Database, Cpu, etc)</Label><Input value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} /></div>
            <div className="sm:col-span-2"><Label>Gradient classes</Label><Input value={editing.gradient} onChange={(e) => setEditing({ ...editing, gradient: e.target.value })} /></div>
            <div><Label>Sort order</Label><Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></div>

            <div className="sm:col-span-2"><Label>Semesters (JSON)</Label>
              <Textarea rows={6} value={typeof editing.semesters === "string" ? editing.semesters : JSON.stringify(editing.semesters, null, 2)} onChange={(e) => setJson("semesters", e.target.value)} />
              <p className="mt-1 text-[10px] text-muted-foreground">[{`{"name":"Semester 1","modules":[{"title":"...","topics":["..."]}]}`}]</p>
            </div>
            <div className="sm:col-span-2"><Label>Instructors (JSON)</Label>
              <Textarea rows={3} value={typeof editing.instructors === "string" ? editing.instructors : JSON.stringify(editing.instructors, null, 2)} onChange={(e) => setJson("instructors", e.target.value)} />
            </div>
            <div className="sm:col-span-2"><Label>Demo Classes (JSON)</Label>
              <Textarea rows={3} value={typeof editing.demo_classes === "string" ? editing.demo_classes : JSON.stringify(editing.demo_classes, null, 2)} onChange={(e) => setJson("demo_classes", e.target.value)} />
            </div>
            <div className="sm:col-span-2"><Label>Features (JSON array of strings)</Label>
              <Textarea rows={3} value={typeof editing.features === "string" ? editing.features : JSON.stringify(editing.features, null, 2)} onChange={(e) => setJson("features", e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="bg-gradient-primary">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
