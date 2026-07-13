import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Loader2 } from "lucide-react";

const FALLBACK: Record<string, { title: string; content: string }> = {
  about: { title: "About Us", content: "About us content coming soon." },
  refund: { title: "Refund Policy", content: "Refund policy coming soon." },
  terms: { title: "Terms & Conditions", content: "Terms coming soon." },
  privacy: { title: "Privacy Policy", content: "Privacy policy coming soon." },
  "success-stories": { title: "Success Stories", content: "Stories coming soon." },
};

// Tiny markdown renderer (headings, bold, lists, paragraphs)
function renderMd(md: string) {
  const lines = md.split(/\r?\n/);
  const out: JSX.Element[] = [];
  let listBuf: string[] = [];
  const flushList = () => {
    if (listBuf.length) {
      out.push(
        <ul key={`ul-${out.length}`} className="my-4 ml-6 list-disc space-y-1 text-muted-foreground">
          {listBuf.map((li, i) => <li key={i} dangerouslySetInnerHTML={{ __html: inline(li) }} />)}
        </ul>
      );
      listBuf = [];
    }
  };
  const inline = (s: string) =>
    s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
  lines.forEach((line, idx) => {
    if (/^#\s+/.test(line)) { flushList(); out.push(<h1 key={idx} className="mt-6 text-3xl font-extrabold md:text-4xl">{line.replace(/^#\s+/, "")}</h1>); }
    else if (/^##\s+/.test(line)) { flushList(); out.push(<h2 key={idx} className="mt-6 text-xl font-bold md:text-2xl">{line.replace(/^##\s+/, "")}</h2>); }
    else if (/^###\s+/.test(line)) { flushList(); out.push(<h3 key={idx} className="mt-4 text-lg font-bold">{line.replace(/^###\s+/, "")}</h3>); }
    else if (/^\s*-\s+/.test(line)) { listBuf.push(line.replace(/^\s*-\s+/, "")); }
    else if (line.trim() === "") { flushList(); }
    else { flushList(); out.push(<p key={idx} className="my-3 leading-relaxed text-muted-foreground" dangerouslySetInnerHTML={{ __html: inline(line) }} />); }
  });
  flushList();
  return out;
}

export default function SitePage() {
  const { slug = "" } = useParams();
  const [page, setPage] = useState<{ title: string; content: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await (supabase.from as any)("site_pages").select("title,content").eq("slug", slug).maybeSingle();
      setPage(data || FALLBACK[slug] || { title: "Page not found", content: "" });
      setLoading(false);
      window.scrollTo(0, 0);
    })();
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="container mx-auto max-w-3xl px-4 py-16">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <article className="prose-like">{page && renderMd(page.content)}</article>
        )}
      </main>
      <Footer />
    </div>
  );
}
