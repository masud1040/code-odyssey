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
  const [settings, setSettings] = useState<any>(null);
  const [socials, setSocials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [s, sl] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
      supabase.from("social_links").select("*").order("sort_order"),
    ]);
    setSettings(s.data || { id: "main", company_name: "", phone: "", email: "", address: "", trade_license: "", helpline: "", tagline: "" });
    setSocials(sl.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveSettings = async () => {
    const { error } = await supabase.from("site_settings").upsert({ ...settings, id: "main" });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Settings saved" });
  };

  const addSocial = async () => {
    const { error } = await supabase.from("social_links").insert({ platform: "Facebook", url: "https://", sort_order: (socials.length + 1) * 10 });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    load();
  };
  const updateSocial = async (id: string, patch: any) => {
    setSocials((s) => s.map((x) => x.id === id ? { ...x, ...patch } : x));
  };
  const saveSocial = async (row: any) => {
    const { error } = await supabase.from("social_links").update({ platform: row.platform, url: row.url, sort_order: row.sort_order }).eq("id", row.id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Link saved" });
  };
  const removeSocial = async (id: string) => {
    await supabase.from("social_links").delete().eq("id", id); load();
  };

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold md:text-3xl">Site Settings</h1><p className="text-sm text-muted-foreground">Company info, contact, trade license, social links</p></div>

      <Card className="space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label>Company name</Label><Input value={settings.company_name} onChange={(e) => setSettings({ ...settings, company_name: e.target.value })} /></div>
          <div><Label>Phone number</Label><Input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
          <div><Label>Email</Label><Input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} /></div>
          <div><Label>Helpline hours</Label><Input value={settings.helpline} onChange={(e) => setSettings({ ...settings, helpline: e.target.value })} /></div>
          <div className="sm:col-span-2"><Label>Address / Location</Label><Input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} /></div>
          <div><Label>Trade license</Label><Input value={settings.trade_license} onChange={(e) => setSettings({ ...settings, trade_license: e.target.value })} /></div>
          <div className="sm:col-span-2"><Label>Footer tagline</Label><Textarea rows={2} value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} /></div>
        </div>
        <Button onClick={saveSettings} className="bg-gradient-primary"><Save className="mr-2 h-4 w-4" /> Save Settings</Button>
      </Card>

      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div><h3 className="font-bold">Follow Us — Social links</h3><p className="text-xs text-muted-foreground">Platform: Facebook, Instagram, Linkedin, Youtube, Twitter, Github</p></div>
          <Button size="sm" onClick={addSocial}><Plus className="mr-1 h-4 w-4" /> Add</Button>
        </div>
        <div className="space-y-2">
          {socials.map((s) => (
            <div key={s.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
              <Input className="sm:col-span-3" value={s.platform} onChange={(e) => updateSocial(s.id, { platform: e.target.value })} placeholder="Facebook" />
              <Input className="sm:col-span-7" value={s.url} onChange={(e) => updateSocial(s.id, { url: e.target.value })} placeholder="https://..." />
              <div className="flex gap-2 sm:col-span-2">
                <Button size="sm" variant="outline" onClick={() => saveSocial(s)}>Save</Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeSocial(s.id)}><Trash2 className="h-3 w-3" /></Button>
              </div>
            </div>
          ))}
          {socials.length === 0 && <p className="text-sm text-muted-foreground">No links yet.</p>}
        </div>
      </Card>
    </div>
  );
}
