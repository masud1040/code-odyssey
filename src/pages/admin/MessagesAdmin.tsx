import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Search, Trash2, Mail, MailOpen, Phone, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Msg = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  read: boolean;
  created_at: string;
};

export default function MessagesAdmin() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Msg | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    setRows((data as Msg[]) || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const toggleRead = async (m: Msg) => {
    const { error } = await supabase.from("contact_messages").update({ read: !m.read }).eq("id", m.id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setRows((rs) => rs.map((r) => (r.id === m.id ? { ...r, read: !m.read } : r)));
    if (selected?.id === m.id) setSelected({ ...m, read: !m.read });
  };

  const openMessage = async (m: Msg) => {
    setSelected(m);
    if (!m.read) await toggleRead(m);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setRows((rs) => rs.filter((r) => r.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const filtered = rows.filter((r) => {
    const s = q.toLowerCase().trim();
    if (!s) return true;
    return [r.name, r.email, r.phone, r.message].some((v) => v.toLowerCase().includes(s));
  });

  const unreadCount = rows.filter((r) => !r.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold md:text-3xl">Messages</h1>
          <p className="text-sm text-muted-foreground">
            Contact form submissions {unreadCount > 0 && <Badge className="ml-2">{unreadCount} unread</Badge>}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone…" className="pl-9" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((m) => (
            <Card
              key={m.id}
              className={`flex items-start justify-between gap-4 p-4 transition-colors ${
                !m.read ? "border-l-4 border-l-primary bg-primary/5" : ""
              }`}
            >
              <button onClick={() => openMessage(m)} className="min-w-0 flex-1 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={`font-bold ${!m.read ? "text-foreground" : "text-muted-foreground"}`}>{m.name}</p>
                  {!m.read && <Badge variant="default" className="text-[10px]">NEW</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{m.email} · {m.phone}</p>
                <p className="mt-2 line-clamp-2 text-sm">{m.message}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
              </button>
              <div className="flex flex-col gap-2">
                <Button size="sm" variant="outline" onClick={() => openMessage(m)}><Eye className="h-3 w-3" /></Button>
                <Button size="sm" variant="outline" onClick={() => toggleRead(m)} title={m.read ? "Mark unread" : "Mark read"}>
                  {m.read ? <Mail className="h-3 w-3" /> : <MailOpen className="h-3 w-3" />}
                </Button>
                <Button size="sm" variant="outline" className="text-destructive" onClick={() => remove(m.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && <p className="py-10 text-center text-muted-foreground">No messages found.</p>}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {selected.email}</span>
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {selected.phone}</span>
              </div>
              <p className="text-xs text-muted-foreground">{new Date(selected.created_at).toLocaleString()}</p>
              <div className="rounded-lg border border-border bg-muted/30 p-3 whitespace-pre-wrap">{selected.message}</div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => toggleRead(selected)}>
                  {selected.read ? "Mark Unread" : "Mark Read"}
                </Button>
                <Button variant="outline" className="flex-1 text-destructive" onClick={() => remove(selected.id)}>
                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
