import { useEffect, useRef, useState, type ReactNode } from "react";
import { MessageCircle, X, Bot, Mail, Send, Loader2, CheckCircle2, Phone, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

type Panel = "menu" | "chat" | "contact";
type ChatMsg = { role: "user" | "assistant"; content: string };

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().min(5, "Phone required").max(30),
  message: z.string().trim().min(1, "Message required").max(2000),
});

// Renders assistant markdown-ish text. Turns [label](tel:xxx) into a Call button,
// [label](https://...) into an external link, and bare URLs/tel: into clickable links.
function renderRichMessage(text: string) {
  const nodes: React.ReactNode[] = [];
  const regex = /\[([^\]]+)\]\((tel:[^)]+|https?:\/\/[^)]+|mailto:[^)]+)\)|(https?:\/\/[^\s)]+)|(tel:\+?[\d\s-]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const [full, label, url, bareHttp, bareTel] = m;
    const href = url || bareHttp || bareTel;
    const lbl = label || href;
    if (href.startsWith("tel:")) {
      nodes.push(
        <a
          key={key++}
          href={href}
          className="my-1 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90"
        >
          <Phone className="h-3.5 w-3.5" /> {lbl.replace(/^\[?📞\s*/, "") || "Call Us"}
        </a>
      );
    } else if (href.startsWith("mailto:")) {
      nodes.push(
        <a key={key++} href={href} className="inline-flex items-center gap-1 text-primary underline underline-offset-2">
          <Mail className="h-3 w-3" /> {lbl}
        </a>
      );
    } else {
      nodes.push(
        <a
          key={key++}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary underline underline-offset-2"
        >
          {lbl} <ExternalLink className="h-3 w-3" />
        </a>
      );
    }
    last = m.index + full.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

export const FloatingSupport = () => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>("menu");

  // Chat state
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: "হ্যালো! 👋 আমি Hottered-এর AI সাহায্যকারী। কীভাবে সাহায্য করতে পারি?" },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Contact form
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || streaming) return;
    const newMsgs: ChatMsg[] = [...messages, { role: "user", content: text }];
    setMessages(newMsgs);
    setChatInput("");
    setStreaming(true);

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: newMsgs, origin: window.location.origin }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";
      setMessages((m) => [...m, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              assistantText += delta;
              setMessages((m) => {
                const copy = [...m];
                copy[copy.length - 1] = { role: "assistant", content: assistantText };
                return copy;
              });
            }
          } catch {}
        }
      }
    } catch (e: any) {
      setMessages((m) => [...m, { role: "assistant", content: `দুঃখিত, একটি সমস্যা হয়েছে: ${e.message}` }]);
    } finally {
      setStreaming(false);
    }
  };

  const submitContact = async () => {
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "অসম্পূর্ণ", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { name, email, phone, message } = parsed.data;
    const { error } = await supabase.from("contact_messages").insert({ name, email, phone, message });
    setSubmitting(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setSubmitted(true);
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  const closeAll = () => {
    setOpen(false);
    setTimeout(() => {
      setPanel("menu");
      setSubmitted(false);
    }, 250);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open support"
        className="fixed bottom-5 left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-2xl transition-all duration-300 hover:scale-110 hover:shadow-primary/40 active:scale-95"
      >
        <div className={`transition-all duration-300 ${open ? "rotate-90 scale-0" : "rotate-0 scale-100"}`}>
          <MessageCircle className="h-6 w-6" />
        </div>
        <div className={`absolute transition-all duration-300 ${open ? "rotate-0 scale-100" : "-rotate-90 scale-0"}`}>
          <X className="h-6 w-6" />
        </div>
        {!open && (
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" />
        )}
      </button>

      {/* Panel */}
      <div
        className={`fixed bottom-24 left-3 right-3 z-50 sm:left-5 sm:right-auto sm:w-[380px] transition-all duration-300 ${
          open ? "translate-y-0 opacity-100 pointer-events-auto" : "translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          {panel === "menu" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground">
                <h3 className="text-lg font-bold">কীভাবে সাহায্য করতে পারি? 👋</h3>
                <p className="mt-1 text-sm opacity-90">একটি অপশন বেছে নিন</p>
              </div>
              <div className="space-y-2 p-3">
                <button
                  onClick={() => setPanel("chat")}
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition-all hover:border-primary hover:bg-accent"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">AI Chatbot</p>
                    <p className="text-xs text-muted-foreground">তাৎক্ষণিক উত্তর পান</p>
                  </div>
                </button>
                <button
                  onClick={() => setPanel("contact")}
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition-all hover:border-primary hover:bg-accent"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">Contact Us</p>
                    <p className="text-xs text-muted-foreground">মেসেজ পাঠান, আমরা যোগাযোগ করব</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {panel === "chat" && (
            <div className="flex h-[70vh] max-h-[560px] flex-col animate-in fade-in slide-in-from-right-2 duration-200">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-gradient-to-br from-primary to-primary/80 p-4 text-primary-foreground">
                <button onClick={() => setPanel("menu")} className="text-xs opacity-80 hover:opacity-100">← Back</button>
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  <span className="font-bold">AI Assistant</span>
                </div>
                <button onClick={closeAll}><X className="h-4 w-4" /></button>
              </div>
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${
                        m.role === "user"
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-bl-sm bg-card text-foreground shadow-sm"
                      }`}
                    >
                      {m.content
                        ? renderRichMessage(m.content)
                        : (streaming && i === messages.length - 1 ? "…" : "")}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 border-t border-border bg-card p-3">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendChat())}
                  placeholder="আপনার মেসেজ লিখুন..."
                  disabled={streaming}
                  className="flex-1"
                />
                <Button onClick={sendChat} disabled={streaming || !chatInput.trim()} size="icon" className="shrink-0">
                  {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          )}

          {panel === "contact" && (
            <div className="animate-in fade-in slide-in-from-right-2 duration-200">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-gradient-to-br from-primary to-primary/80 p-4 text-primary-foreground">
                <button onClick={() => { setPanel("menu"); setSubmitted(false); }} className="text-xs opacity-80 hover:opacity-100">← Back</button>
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  <span className="font-bold">Contact Us</span>
                </div>
                <button onClick={closeAll}><X className="h-4 w-4" /></button>
              </div>
              {submitted ? (
                <div className="flex flex-col items-center gap-3 p-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-green-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h4 className="text-lg font-bold">ধন্যবাদ! ✨</h4>
                  <p className="text-sm text-muted-foreground">আপনার মেসেজ পাঠানো হয়েছে। আমরা শীঘ্রই যোগাযোগ করব।</p>
                  <Button onClick={closeAll} className="mt-2 w-full">Close</Button>
                </div>
              ) : (
                <div className="space-y-3 p-4">
                  <div>
                    <Label className="text-xs">Full Name *</Label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="আপনার নাম" />
                  </div>
                  <div>
                    <Label className="text-xs">Email *</Label>
                    <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
                  </div>
                  <div>
                    <Label className="text-xs">Phone Number *</Label>
                    <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
                  </div>
                  <div>
                    <Label className="text-xs">Message *</Label>
                    <Textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="আপনার বার্তা..." />
                  </div>
                  <Button onClick={submitContact} disabled={submitting} className="w-full">
                    {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Send Message
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
