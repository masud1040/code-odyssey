import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Trash2, ChevronDown, ChevronUp, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Module = { title: string; videoUrl?: string; duration?: string };
type Week = {
  id: string;
  course_id: string;
  week_number: number;
  title: string;
  modules: Module[];
  sort_order: number;
};

export default function CourseContentAdmin() {
  const { toast } = useToast();
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [courseId, setCourseId] = useState<string>("");
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    supabase.from("courses").select("id, title").order("sort_order").then(({ data }) => {
      setCourses((data as any) || []);
      if (data && data[0]) setCourseId((data[0] as any).id);
    });
  }, []);

  const load = async (cid: string) => {
    setLoading(true);
    const { data } = await supabase.from("course_weeks").select("*").eq("course_id", cid).order("sort_order");
    const rows = ((data as any[]) || []).map((r) => ({ ...r, modules: Array.isArray(r.modules) ? r.modules : [] }));
    setWeeks(rows);
    setLoading(false);
  };
  useEffect(() => { if (courseId) load(courseId); }, [courseId]);

  const addWeek = async () => {
    const next = (weeks[weeks.length - 1]?.week_number || 0) + 1;
    const { data, error } = await supabase.from("course_weeks").insert({
      course_id: courseId,
      week_number: next,
      title: `Week ${String(next).padStart(2, "0")}: New Week`,
      modules: [],
      sort_order: next,
    }).select("*").single();
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setWeeks((prev) => [...prev, { ...(data as any), modules: [] }]);
    setOpen((o) => ({ ...o, [(data as any).id]: true }));
  };

  const updateWeek = (id: string, patch: Partial<Week>) =>
    setWeeks((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));

  const saveWeek = async (w: Week) => {
    const { error } = await supabase.from("course_weeks").update({
      title: w.title, week_number: w.week_number, sort_order: w.sort_order, modules: w.modules as any,
    }).eq("id", w.id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Saved" });
  };

  const removeWeek = async (id: string) => {
    if (!confirm("Delete this week?")) return;
    await supabase.from("course_weeks").delete().eq("id", id);
    setWeeks((prev) => prev.filter((w) => w.id !== id));
  };

  const addModule = (wid: string) =>
    updateWeek(wid, { modules: [...(weeks.find((w) => w.id === wid)?.modules || []), { title: "New Module", videoUrl: "", duration: "" }] });

  const updateModule = (wid: string, idx: number, patch: Partial<Module>) => {
    const w = weeks.find((x) => x.id === wid)!;
    const mods = w.modules.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    updateWeek(wid, { modules: mods });
  };

  const removeModule = (wid: string, idx: number) => {
    const w = weeks.find((x) => x.id === wid)!;
    updateWeek(wid, { modules: w.modules.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Course Content (Weeks & Modules)</h1>
        <p className="text-sm text-muted-foreground">প্রতি কোর্সের week ও module set করো — student dashboard এ দেখাবে</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex-1 min-w-[220px]">
          <Label>Select course</Label>
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={addWeek} disabled={!courseId} className="bg-gradient-primary"><Plus className="mr-1 h-4 w-4" />Add Week</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {weeks.map((w) => (
            <Card key={w.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 border-b border-border p-4">
                <Input className="max-w-[80px]" type="number" value={w.week_number}
                  onChange={(e) => updateWeek(w.id, { week_number: Number(e.target.value), sort_order: Number(e.target.value) })} />
                <Input className="flex-1 min-w-[200px]" value={w.title} onChange={(e) => updateWeek(w.id, { title: e.target.value })} />
                <Button size="sm" variant="outline" onClick={() => setOpen((o) => ({ ...o, [w.id]: !o[w.id] }))}>
                  {open[w.id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                <Button size="sm" onClick={() => saveWeek(w)} className="bg-gradient-primary"><Save className="mr-1 h-4 w-4" />Save</Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeWeek(w.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>

              {open[w.id] && (
                <div className="space-y-2 bg-muted/20 p-4">
                  {w.modules.map((m, idx) => (
                    <div key={idx} className="flex flex-wrap gap-2 rounded-lg border border-border bg-card p-3">
                      <Input className="flex-1 min-w-[200px]" placeholder="Module title" value={m.title}
                        onChange={(e) => updateModule(w.id, idx, { title: e.target.value })} />
                      <Input className="w-28" placeholder="Duration" value={m.duration || ""}
                        onChange={(e) => updateModule(w.id, idx, { duration: e.target.value })} />
                      <Input className="flex-1 min-w-[200px]" placeholder="Video URL (optional)" value={m.videoUrl || ""}
                        onChange={(e) => updateModule(w.id, idx, { videoUrl: e.target.value })} />
                      <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeModule(w.id, idx)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                  <Button size="sm" variant="outline" onClick={() => addModule(w.id)}><Plus className="mr-1 h-4 w-4" />Add Module</Button>
                </div>
              )}
            </Card>
          ))}
          {weeks.length === 0 && <p className="py-10 text-center text-muted-foreground">No weeks yet. Click "Add Week" to start.</p>}
        </div>
      )}
    </div>
  );
}
