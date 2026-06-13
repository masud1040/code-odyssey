import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, BookOpen, X, GripVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Instructor = { name: string; role?: string; image?: string };
type Module = { title: string; topics: string[] };
type Semester = { name: string; modules: Module[] };
type DemoClass = { title: string; url?: string; duration?: string };

type Course = {
  id: string; title: string; short_desc: string; full_desc: string;
  price: string; price_amount: number; duration: string; students: string;
  tag: string; gradient: string; icon: string; cover_image: string;
  semesters: Semester[]; instructors: Instructor[]; demo_classes: DemoClass[]; features: string[];
  rating?: number;
  sort_order: number; published: boolean; is_free: boolean;
};

const empty: Course = {
  id: "", title: "", short_desc: "", full_desc: "",
  price: "৳ 0", price_amount: 0, duration: "", students: "0",
  tag: "", gradient: "from-primary/10 to-primary-glow/10", icon: "Code", cover_image: "",
  semesters: [], instructors: [], demo_classes: [], features: [],
  rating: 4.8, sort_order: 0, published: true, is_free: false,
};

// Tag/keyword-style chip input
function ChipInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [input, setInput] = useState("");
  const add = () => { const t = input.trim(); if (t && !value.includes(t)) { onChange([...value, t]); setInput(""); } };
  return (
    <div>
      <div className="flex flex-wrap gap-1.5 rounded-md border border-input bg-background p-2 min-h-[42px]">
        {value.map((v, i) => (
          <span key={i} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {v}
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="hover:text-destructive"><X className="h-3 w-3" /></button>
          </span>
        ))}
        <input
          className="flex-1 min-w-[120px] bg-transparent text-sm outline-none"
          value={input}
          placeholder={placeholder || "Type & press Enter"}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } }}
          onBlur={add}
        />
      </div>
    </div>
  );
}

export default function CoursesAdmin() {
  const { toast } = useToast();
  const [list, setList] = useState<Course[]>([]);
  const [enrollCounts, setEnrollCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Course>(empty);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const [c, e] = await Promise.all([
      supabase.from("courses").select("*").order("sort_order"),
      supabase.from("enrollments").select("course_id"),
    ]);
    setList((c.data as any) || []);
    const counts: Record<string, number> = {};
    (e.data || []).forEach((r: any) => { counts[r.course_id] = (counts[r.course_id] || 0) + 1; });
    setEnrollCounts(counts);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const normalize = (c: any): Course => ({
    ...empty, ...c,
    semesters: Array.isArray(c.semesters) ? c.semesters : [],
    instructors: Array.isArray(c.instructors) ? c.instructors : [],
    demo_classes: Array.isArray(c.demo_classes) ? c.demo_classes : [],
    features: Array.isArray(c.features) ? c.features : [],
  });

  const openNew = () => { setEditing({ ...empty }); setIsNew(true); setOpen(true); };
  const openEdit = (c: Course) => { setEditing(normalize(c)); setIsNew(false); setOpen(true); };

  const save = async () => {
    if (!editing.id || !editing.title) return toast({ title: "ID & Title required", variant: "destructive" });
    setSaving(true);
    const payload: any = { ...editing };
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
    if (!confirm("Delete this course?")) return;
    const { error } = await supabase.from("courses").delete().eq("id", id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Deleted" }); load();
  };

  // ---------- Instructors ----------
  const addInstructor = () => setEditing({ ...editing, instructors: [...editing.instructors, { name: "", role: "Instructor", image: "" }] });
  const updateInstructor = (i: number, patch: Partial<Instructor>) => setEditing({ ...editing, instructors: editing.instructors.map((x, idx) => idx === i ? { ...x, ...patch } : x) });
  const removeInstructor = (i: number) => setEditing({ ...editing, instructors: editing.instructors.filter((_, idx) => idx !== i) });

  // ---------- Demo classes ----------
  const addDemo = () => setEditing({ ...editing, demo_classes: [...editing.demo_classes, { title: "", url: "", duration: "" }] });
  const updateDemo = (i: number, patch: Partial<DemoClass>) => setEditing({ ...editing, demo_classes: editing.demo_classes.map((x, idx) => idx === i ? { ...x, ...patch } : x) });
  const removeDemo = (i: number) => setEditing({ ...editing, demo_classes: editing.demo_classes.filter((_, idx) => idx !== i) });

  // ---------- Semesters / Modules ----------
  const addSemester = () => setEditing({ ...editing, semesters: [...editing.semesters, { name: `Semester ${editing.semesters.length + 1}`, modules: [] }] });
  const updateSemester = (i: number, patch: Partial<Semester>) => setEditing({ ...editing, semesters: editing.semesters.map((x, idx) => idx === i ? { ...x, ...patch } : x) });
  const removeSemester = (i: number) => setEditing({ ...editing, semesters: editing.semesters.filter((_, idx) => idx !== i) });
  const addModule = (si: number) => updateSemester(si, { modules: [...editing.semesters[si].modules, { title: "", topics: [] }] });
  const updateModule = (si: number, mi: number, patch: Partial<Module>) => updateSemester(si, { modules: editing.semesters[si].modules.map((m, idx) => idx === mi ? { ...m, ...patch } : m) });
  const removeModule = (si: number, mi: number) => updateSemester(si, { modules: editing.semesters[si].modules.filter((_, idx) => idx !== mi) });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold md:text-3xl">Courses</h1><p className="text-sm text-muted-foreground">Course add, edit, delete — instructors, semesters, features সব এখানে</p></div>
        <Button onClick={openNew} className="bg-gradient-primary"><Plus className="mr-1 h-4 w-4" /> New Course</Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <Card key={c.id} className="overflow-hidden">
              {c.cover_image ? (
                <img src={c.cover_image} alt={c.title} className="h-32 w-full object-cover" />
              ) : (
                <div className={`h-32 w-full bg-gradient-to-br ${c.gradient} flex items-center justify-center`}>
                  <BookOpen className="h-10 w-10 text-primary/60" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center gap-2"><h3 className="truncate font-bold">{c.title}</h3>{c.tag && <Badge variant="secondary">{c.tag}</Badge>}</div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.short_desc}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span>{c.price}</span><span>•</span><span>{c.duration}</span><span>•</span>
                  <span className="font-semibold text-foreground">{enrollCounts[c.id] || 0} enrolled</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(c)}><Pencil className="mr-1 h-3 w-3" /> Edit</Button>
                  <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => remove(c.id)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </div>
            </Card>
          ))}
          {list.length === 0 && <p className="col-span-full py-10 text-center text-muted-foreground">No courses yet.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? "New Course" : "Edit Course"}</DialogTitle></DialogHeader>

          {/* Basic */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-muted-foreground">Basic info</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>ID (slug)</Label><Input disabled={!isNew} value={editing.id} onChange={(e) => setEditing({ ...editing, id: e.target.value })} placeholder="my-course" /></div>
              <div><Label>Title</Label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
              <div className="sm:col-span-2"><Label>Short description</Label><Input value={editing.short_desc} onChange={(e) => setEditing({ ...editing, short_desc: e.target.value })} /></div>
              <div className="sm:col-span-2"><Label>Full description</Label><Textarea rows={3} value={editing.full_desc} onChange={(e) => setEditing({ ...editing, full_desc: e.target.value })} /></div>
              <div><Label>Price (display)</Label><Input value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} placeholder="৳ 5000" /></div>
              <div><Label>Price amount (number)</Label><Input type="number" value={editing.price_amount} onChange={(e) => setEditing({ ...editing, price_amount: Number(e.target.value) })} /></div>
              <div><Label>Duration</Label><Input value={editing.duration} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} placeholder="6 months" /></div>
              <div><Label>Students count (display)</Label><Input value={editing.students} onChange={(e) => setEditing({ ...editing, students: e.target.value })} placeholder="1200+" /></div>
              <div><Label>Rating (0-5)</Label><Input type="number" step="0.1" min="0" max="5" value={editing.rating ?? 0} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} /></div>
              <div><Label>Tag</Label><Input value={editing.tag} onChange={(e) => setEditing({ ...editing, tag: e.target.value })} placeholder="Bestseller" /></div>
              <div><Label>Icon (Code, Database, Cpu...)</Label><Input value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} /></div>
              <div><Label>Sort order</Label><Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></div>
              <div className="flex items-end gap-2"><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={!!editing.is_free} onChange={(e) => setEditing({ ...editing, is_free: e.target.checked, price: e.target.checked ? "Free" : editing.price, price_amount: e.target.checked ? 0 : editing.price_amount })} /> Free course</label></div>
              <div className="sm:col-span-2"><Label>Gradient classes</Label><Input value={editing.gradient} onChange={(e) => setEditing({ ...editing, gradient: e.target.value })} /></div>
              <div className="sm:col-span-2">
                <Label>Cover Image URL</Label>
                <Input value={editing.cover_image} onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })} placeholder="https://... (course cover photo)" />
                {editing.cover_image && <img src={editing.cover_image} alt="cover preview" className="mt-2 h-32 w-full rounded-lg object-cover" />}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-bold text-muted-foreground">কোর্সে যা যা পাচ্ছো (Features) — keyword আকারে</h4>
            <ChipInput value={editing.features} onChange={(v) => setEditing({ ...editing, features: v })} placeholder="যেমন: Live class, Recorded video, Certificate ..." />
          </div>

          {/* Instructors */}
          <div className="space-y-2 pt-4 border-t">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-muted-foreground">Instructors (নাম + role + ছবি URL)</h4>
              <Button size="sm" variant="outline" onClick={addInstructor}><Plus className="mr-1 h-3 w-3" /> Add</Button>
            </div>
            <div className="space-y-2">
              {editing.instructors.map((ins, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-12 sm:items-center">
                  {ins.image ? <img src={ins.image} alt={ins.name} className="h-10 w-10 rounded-full object-cover sm:col-span-1" /> : <div className="h-10 w-10 rounded-full bg-muted sm:col-span-1" />}
                  <Input className="sm:col-span-3" placeholder="Name" value={ins.name} onChange={(e) => updateInstructor(i, { name: e.target.value })} />
                  <Input className="sm:col-span-3" placeholder="Role / Title" value={ins.role || ""} onChange={(e) => updateInstructor(i, { role: e.target.value })} />
                  <Input className="sm:col-span-4" placeholder="Image URL (https://...)" value={ins.image || ""} onChange={(e) => updateInstructor(i, { image: e.target.value })} />
                  <Button size="sm" variant="outline" className="text-destructive sm:col-span-1" onClick={() => removeInstructor(i)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              ))}
              {editing.instructors.length === 0 && <p className="text-xs text-muted-foreground">No instructors yet.</p>}
            </div>
          </div>

          {/* Demo classes */}
          <div className="space-y-2 pt-4 border-t">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-muted-foreground">Demo Classes</h4>
              <Button size="sm" variant="outline" onClick={addDemo}><Plus className="mr-1 h-3 w-3" /> Add</Button>
            </div>
            <div className="space-y-2">
              {editing.demo_classes.map((d, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-12">
                  <Input className="sm:col-span-5" placeholder="Title" value={d.title} onChange={(e) => updateDemo(i, { title: e.target.value })} />
                  <Input className="sm:col-span-5" placeholder="Video URL (YouTube)" value={d.url || ""} onChange={(e) => updateDemo(i, { url: e.target.value })} />
                  <Input className="sm:col-span-1" placeholder="45m" value={d.duration || ""} onChange={(e) => updateDemo(i, { duration: e.target.value })} />
                  <Button size="sm" variant="outline" className="text-destructive sm:col-span-1" onClick={() => removeDemo(i)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              ))}
              {editing.demo_classes.length === 0 && <p className="text-xs text-muted-foreground">No demo classes yet.</p>}
            </div>
          </div>

          {/* Semesters & Modules */}
          <div className="space-y-3 pt-4 border-t">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-muted-foreground">Semesters → Modules → Topics (keyword আকারে)</h4>
              <Button size="sm" variant="outline" onClick={addSemester}><Plus className="mr-1 h-3 w-3" /> Add Semester</Button>
            </div>
            <div className="space-y-3">
              {editing.semesters.map((sem, si) => (
                <div key={si} className="rounded-xl border p-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <Input value={sem.name} onChange={(e) => updateSemester(si, { name: e.target.value })} placeholder="Semester 1" className="font-semibold" />
                    <Button size="sm" variant="outline" onClick={() => addModule(si)}><Plus className="mr-1 h-3 w-3" /> Module</Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeSemester(si)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                  <div className="mt-3 space-y-3 pl-6">
                    {sem.modules.map((m, mi) => (
                      <div key={mi} className="rounded-lg border bg-muted/30 p-3">
                        <div className="flex items-center gap-2">
                          <Input value={m.title} onChange={(e) => updateModule(si, mi, { title: e.target.value })} placeholder="Module title (e.g. C Basics)" />
                          <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeModule(si, mi)}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                        <div className="mt-2">
                          <Label className="text-xs">Topics (keyword)</Label>
                          <ChipInput value={m.topics} onChange={(v) => updateModule(si, mi, { topics: v })} placeholder="e.g. Variables, Loops ..." />
                        </div>
                      </div>
                    ))}
                    {sem.modules.length === 0 && <p className="text-xs text-muted-foreground">No modules.</p>}
                  </div>
                </div>
              ))}
              {editing.semesters.length === 0 && <p className="text-xs text-muted-foreground">No semesters yet.</p>}
            </div>
          </div>

          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="bg-gradient-primary">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Course</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
