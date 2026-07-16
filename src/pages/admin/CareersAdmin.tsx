import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Trash2, Plus, Save } from "lucide-react";

type Section = "company_hirings" | "internships" | "job_placements";

const FIELDS: Record<Section, { key: string; label: string; type?: string; textarea?: boolean }[]> = {
  company_hirings: [
    { key: "position", label: "Position" },
    { key: "department", label: "Department" },
    { key: "job_type", label: "Job Type (Full-time, Part-time...)" },
    { key: "location", label: "Location" },
    { key: "salary_range", label: "Salary Range" },
    { key: "apply_url", label: "Apply URL" },
    { key: "description", label: "Description", textarea: true },
    { key: "requirements", label: "Requirements", textarea: true },
  ],
  internships: [
    { key: "title", label: "Title" },
    { key: "company", label: "Company" },
    { key: "duration", label: "Duration" },
    { key: "stipend", label: "Stipend" },
    { key: "apply_url", label: "Apply URL" },
    { key: "description", label: "Description", textarea: true },
    { key: "requirements", label: "Requirements", textarea: true },
  ],
  job_placements: [
    { key: "student_name", label: "Student Name" },
    { key: "company", label: "Company" },
    { key: "role", label: "Role" },
    { key: "location", label: "Location" },
    { key: "batch", label: "Batch" },
    { key: "photo_url", label: "Photo URL" },
    { key: "linkedin_url", label: "LinkedIn URL" },
  ],
};

const Manager = ({ table }: { table: Section }) => {
  const [rows, setRows] = useState<any[]>([]);
  const [draft, setDraft] = useState<any>({});
  const fields = FIELDS[table];

  const load = async () => {
    const { data } = await supabase.from(table).select("*").order("sort_order");
    setRows(data || []);
  };
  useEffect(() => { load(); }, [table]);

  const create = async () => {
    const required = fields[0].key;
    if (!draft[required]) { toast.error(`${fields[0].label} required`); return; }
    const { error } = await supabase.from(table).insert({ ...draft, sort_order: rows.length });
    if (error) return toast.error(error.message);
    toast.success("Added");
    setDraft({});
    load();
  };
  const update = async (id: string, patch: any) => {
    const { error } = await supabase.from(table).update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    load();
  };
  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4">
        <h3 className="mb-3 font-bold flex items-center gap-2"><Plus className="h-4 w-4" /> Add new</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.textarea ? "md:col-span-2" : ""}>
              <Label className="text-xs">{f.label}</Label>
              {f.textarea ? (
                <Textarea value={draft[f.key] || ""} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} rows={3} />
              ) : (
                <Input value={draft[f.key] || ""} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
              )}
            </div>
          ))}
        </div>
        <Button onClick={create} className="mt-4">Add</Button>
      </div>

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-4">
            <div className="grid gap-3 md:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key} className={f.textarea ? "md:col-span-2" : ""}>
                  <Label className="text-xs">{f.label}</Label>
                  {f.textarea ? (
                    <Textarea defaultValue={r[f.key] || ""} onBlur={(e) => e.target.value !== (r[f.key] || "") && update(r.id, { [f.key]: e.target.value })} rows={2} />
                  ) : (
                    <Input defaultValue={r[f.key] || ""} onBlur={(e) => e.target.value !== (r[f.key] || "") && update(r.id, { [f.key]: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={r.is_active} onChange={(e) => update(r.id, { is_active: e.target.checked })} /> Active
              </label>
              <Button variant="destructive" size="sm" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No items yet.</p>}
      </div>
    </div>
  );
};

export default function CareersAdmin() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Careers</h1>
        <p className="text-sm text-muted-foreground">Manage internships, job placements, and company hirings.</p>
      </div>
      <Tabs defaultValue="hirings">
        <TabsList>
          <TabsTrigger value="hirings">Company Hirings</TabsTrigger>
          <TabsTrigger value="internships">Internships</TabsTrigger>
          <TabsTrigger value="placements">Job Placements</TabsTrigger>
        </TabsList>
        <TabsContent value="hirings" className="mt-4"><Manager table="company_hirings" /></TabsContent>
        <TabsContent value="internships" className="mt-4"><Manager table="internships" /></TabsContent>
        <TabsContent value="placements" className="mt-4"><Manager table="job_placements" /></TabsContent>
      </Tabs>
    </div>
  );
}
