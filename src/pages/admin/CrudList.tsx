import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Field = { key: string; label: string; type?: "text" | "textarea" | "number"; placeholder?: string; hint?: string };

export function CrudList({ table, title, subtitle, fields, displayFields }: {
  table: string; title: string; subtitle: string; fields: Field[]; displayFields: { primary: string; secondary?: string };
}) {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const blank = Object.fromEntries(fields.map((f) => [f.key, f.type === "number" ? 0 : ""]));
  const [editing, setEditing] = useState<any>(blank);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from(table as any).select("*").order("sort_order");
    setRows(data || []);
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const save = async () => {
    const payload = { ...editing };
    delete payload.created_at; delete payload.updated_at;
    const { error } = isNew ? await supabase.from(table as any).insert(payload) : await supabase.from(table as any).update(payload).eq("id", editing.id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Saved" });
    setOpen(false); load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    await supabase.from(table as any).delete().eq("id", id); load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1><p className="text-sm text-muted-foreground">{subtitle}</p></div>
        <Button onClick={() => { setEditing({ ...blank, sort_order: (rows.length + 1) * 10 }); setIsNew(true); setOpen(true); }} className="bg-gradient-primary"><Plus className="mr-1 h-4 w-4" /> New</Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <div className="grid gap-3">
          {rows.map((r) => (
            <Card key={r.id} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{r[displayFields.primary]}</p>
                {displayFields.secondary && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r[displayFields.secondary]}</p>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(r); setIsNew(false); setOpen(true); }}><Pencil className="h-3 w-3" /></Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => remove(r.id)}><Trash2 className="h-3 w-3" /></Button>
              </div>
            </Card>
          ))}
          {rows.length === 0 && <p className="py-10 text-center text-muted-foreground">No items yet.</p>}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader><DialogTitle>{isNew ? `New ${title}` : `Edit ${title}`}</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            {fields.map((f) => (
              <div key={f.key}>
                <Label>{f.label}</Label>
                {f.type === "textarea" ? (
                  <Textarea rows={4} value={editing[f.key] ?? ""} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })} placeholder={f.placeholder} />
                ) : (
                  <Input type={f.type === "number" ? "number" : "text"} value={editing[f.key] ?? ""} onChange={(e) => setEditing({ ...editing, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })} placeholder={f.placeholder} />
                )}
                {f.hint && <p className="mt-1 text-[10px] text-muted-foreground">{f.hint}</p>}
              </div>
            ))}
            <div>
              <Label>Sort order</Label>
              <Input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save} className="bg-gradient-primary">Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const FeaturesAdmin = () => <CrudList table="site_features" title="Features" subtitle="এই কোর্সের Features section সম্পাদনা" displayFields={{ primary: "title", secondary: "description" }}
  fields={[
    { key: "icon", label: "Icon name (BookOpen, Users2, Lightbulb, FileCheck, Headphones, Globe, Sparkles, Code2, Rocket, Trophy)", placeholder: "BookOpen" },
    { key: "title", label: "Title" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "color", label: "Color classes", placeholder: "bg-primary/10 text-primary" },
  ]} />;

export const RoadmapAdmin = () => <CrudList table="roadmap_steps" title="Learning Roadmap" subtitle="Roadmap steps সম্পাদনা" displayFields={{ primary: "title", secondary: "description" }}
  fields={[
    { key: "icon", label: "Icon (Sparkles, Code2, Rocket, Trophy)", placeholder: "Sparkles" },
    { key: "level", label: "Level (Beginner/Intermediate/Advanced/Expert)" },
    { key: "title", label: "Title" },
    { key: "description", label: "Description", type: "textarea" },
  ]} />;

export const TestimonialsAdmin = () => <CrudList table="testimonials" title="সফলতার গল্প" subtitle="Testimonials add/edit/delete" displayFields={{ primary: "name", secondary: "quote" }}
  fields={[
    { key: "name", label: "Name" },
    { key: "role", label: "Role / Tag" },
    { key: "quote", label: "Quote", type: "textarea" },
    { key: "rating", label: "Rating (number, optional)", type: "number" },
    { key: "initials", label: "Initials" },
  ]} />;

export const FaqsAdmin = () => <CrudList table="faqs" title="আপনার জিজ্ঞাসা" subtitle="FAQ সম্পাদনা" displayFields={{ primary: "question", secondary: "answer" }}
  fields={[
    { key: "question", label: "Question" },
    { key: "answer", label: "Answer", type: "textarea" },
  ]} />;
