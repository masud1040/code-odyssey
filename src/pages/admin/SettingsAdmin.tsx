import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsAdmin() {
  const { toast } = useToast();
  const [s, setS] = useState<any>(null);
  const [socials, setSocials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [sd, sl] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
      supabase.from("social_links").select("*").order("sort_order"),
    ]);
    setS(sd.data || { id: "main" });
    setSocials(sl.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const set = (k: string, v: any) => setS({ ...s, [k]: v });

  const saveSettings = async () => {
    const { error } = await supabase.from("site_settings").upsert({ ...s, id: "main" });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Settings saved" });
  };

  const addSocial = async () => {
    const { error } = await supabase.from("social_links").insert({ platform: "Facebook", url: "https://", sort_order: (socials.length + 1) * 10 });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    load();
  };
  const updateSocial = (id: string, patch: any) => setSocials((s) => s.map((x) => x.id === id ? { ...x, ...patch } : x));
  const saveSocial = async (row: any) => {
    const { error } = await supabase.from("social_links").update({ platform: row.platform, url: row.url, sort_order: row.sort_order }).eq("id", row.id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Link saved" });
  };
  const removeSocial = async (id: string) => { await supabase.from("social_links").delete().eq("id", id); load(); };

  if (loading || !s) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold md:text-3xl">Site Settings</h1><p className="text-sm text-muted-foreground">Company info, hero, stats, contact, social links</p></div>

      <Card className="space-y-4 p-6">
        <h3 className="font-bold">Company info (everywhere — navbar, footer)</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label>Company name</Label><Input value={s.company_name || ""} onChange={(e) => set("company_name", e.target.value)} /></div>
          <div><Label>Phone number</Label><Input value={s.phone || ""} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><Label>Email</Label><Input value={s.email || ""} onChange={(e) => set("email", e.target.value)} /></div>
          <div><Label>Helpline hours</Label><Input value={s.helpline || ""} onChange={(e) => set("helpline", e.target.value)} /></div>
          <div className="sm:col-span-2"><Label>Address / Location</Label><Input value={s.address || ""} onChange={(e) => set("address", e.target.value)} /></div>
          <div><Label>Trade license</Label><Input value={s.trade_license || ""} onChange={(e) => set("trade_license", e.target.value)} /></div>
          <div className="sm:col-span-2"><Label>Footer tagline</Label><Textarea rows={2} value={s.tagline || ""} onChange={(e) => set("tagline", e.target.value)} /></div>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h3 className="font-bold">Hero — top badge & next batch schedule</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label>Badge text</Label><Input value={s.hero_badge || ""} onChange={(e) => set("hero_badge", e.target.value)} placeholder="Enrollment Open · ব্যাচ ৮" /></div>
          <div>
            <Label>Badge status (color)</Label>
            <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={s.hero_badge_status || "open"} onChange={(e) => set("hero_badge_status", e.target.value)}>
              <option value="open">Open (primary)</option>
              <option value="upcoming">Upcoming (warning)</option>
              <option value="closed">Closed (red)</option>
            </select>
          </div>
          <div /> 
          <div><Label>Enrollment Start date</Label><Input value={s.next_batch_start || ""} onChange={(e) => set("next_batch_start", e.target.value)} placeholder="September 10, 2026" /></div>
          <div><Label>Enrollment End date</Label><Input value={s.next_batch_end || ""} onChange={(e) => set("next_batch_end", e.target.value)} placeholder="September 24, 2026" /></div>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h3 className="font-bold">Hero — Banner / Video</h3>
        <p className="text-xs text-muted-foreground">Banner চালু থাকলে বর্তমান illustration দেখাবে। Banner বন্ধ করলে নিচের video URL দেখাবে (YouTube / Google Drive / direct .mp4)।</p>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-primary" checked={!!s.hero_banner_enabled} onChange={(e) => set("hero_banner_enabled", e.target.checked)} />
          <span>Banner illustration দেখাও (unchecked = video দেখাবে)</span>
        </label>
        <div>
          <Label>Hero Video URL</Label>
          <Input value={s.hero_video_url || ""} onChange={(e) => set("hero_video_url", e.target.value)} placeholder="https://youtu.be/... বা https://drive.google.com/file/d/.../view" />
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h3 className="font-bold">Stats numbers (journey section)</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><Label>Stat 1 value</Label><Input value={s.stat1_value || ""} onChange={(e) => set("stat1_value", e.target.value)} /></div>
          <div><Label>Stat 1 label</Label><Input value={s.stat1_label || ""} onChange={(e) => set("stat1_label", e.target.value)} /></div>
          <div />
          <div><Label>Stat 2 value</Label><Input value={s.stat2_value || ""} onChange={(e) => set("stat2_value", e.target.value)} /></div>
          <div><Label>Stat 2 label</Label><Input value={s.stat2_label || ""} onChange={(e) => set("stat2_label", e.target.value)} /></div>
          <div />
          <div><Label>Stat 3 value</Label><Input value={s.stat3_value || ""} onChange={(e) => set("stat3_value", e.target.value)} /></div>
          <div><Label>Stat 3 label</Label><Input value={s.stat3_label || ""} onChange={(e) => set("stat3_label", e.target.value)} /></div>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h3 className="font-bold">Free counselling number (CTA section)</h3>
        <div><Label>Counselling phone</Label><Input value={s.counselling_phone || ""} onChange={(e) => set("counselling_phone", e.target.value)} placeholder="01XXXXXXXXX" /></div>
      </Card>

      <Button onClick={saveSettings} className="bg-gradient-primary"><Save className="mr-2 h-4 w-4" /> Save All Settings</Button>

      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div><h3 className="font-bold">Follow Us — Social links</h3><p className="text-xs text-muted-foreground">Platform: Facebook, Instagram, Linkedin, Youtube, Twitter, Github</p></div>
          <Button size="sm" onClick={addSocial}><Plus className="mr-1 h-4 w-4" /> Add</Button>
        </div>
        <div className="space-y-2">
          {socials.map((row) => (
            <div key={row.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
              <Input className="sm:col-span-3" value={row.platform} onChange={(e) => updateSocial(row.id, { platform: e.target.value })} placeholder="Facebook" />
              <Input className="sm:col-span-7" value={row.url} onChange={(e) => updateSocial(row.id, { url: e.target.value })} placeholder="https://..." />
              <div className="flex gap-2 sm:col-span-2">
                <Button size="sm" variant="outline" onClick={() => saveSocial(row)}>Save</Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeSocial(row.id)}><Trash2 className="h-3 w-3" /></Button>
              </div>
            </div>
          ))}
          {socials.length === 0 && <p className="text-sm text-muted-foreground">No links yet.</p>}
        </div>
      </Card>
    </div>
  );
}
