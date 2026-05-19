import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Save, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Page = { slug: string; title: string; content: string };

const SLUGS: { slug: string; label: string }[] = [
  { slug: "about", label: "About Us" },
  { slug: "refund", label: "Refund Policy" },
  { slug: "terms", label: "Terms & Conditions" },
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "success-stories", label: "Success Stories" },
];

export default function PagesAdmin() {
  const { toast } = useToast();
  const [pages, setPages] = useState<Record<string, Page>>({});
  const [active, setActive] = useState("about");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await (supabase.from as any)("site_pages").select("*");
    const map: Record<string, Page> = {};
    (data || []).forEach((p: Page) => { map[p.slug] = p; });
    SLUGS.forEach((s) => { if (!map[s.slug]) map[s.slug] = { slug: s.slug, title: s.label, content: "" }; });
    setPages(map);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (slug: string) => {
    const p = pages[slug];
    const { error } = await (supabase.from as any)("site_pages").upsert({ slug: p.slug, title: p.title, content: p.content, updated_at: new Date().toISOString() });
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Saved", description: `${p.title} updated` });
  };

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  const p = pages[active];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Site Pages</h1>
        <p className="text-sm text-muted-foreground">Edit About, Refund, Terms, Privacy, Success Stories. Supports Markdown (# heading, **bold**, - list).</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-2">
          {SLUGS.map((s) => (
            <button
              key={s.slug}
              onClick={() => setActive(s.slug)}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-smooth ${
                active === s.slug ? "bg-primary text-primary-foreground font-semibold" : "text-foreground hover:bg-accent"
              }`}
            >
              <FileText className="h-4 w-4" /> {s.label}
            </button>
          ))}
        </Card>

        {p && (
          <Card className="space-y-4 p-6">
            <div>
              <Label>Page title</Label>
              <Input value={p.title} onChange={(e) => setPages({ ...pages, [active]: { ...p, title: e.target.value } })} />
            </div>
            <div>
              <Label>Content (Markdown)</Label>
              <Textarea
                rows={20}
                className="font-mono text-sm"
                value={p.content}
                onChange={(e) => setPages({ ...pages, [active]: { ...p, content: e.target.value } })}
                placeholder={"# Heading\n\nParagraph text.\n\n- Bullet\n- Bullet"}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => save(active)} className="bg-gradient-primary"><Save className="mr-2 h-4 w-4" /> Save</Button>
              <Button variant="outline" onClick={() => window.open(`/p/${active}`, "_blank")}>Preview</Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
