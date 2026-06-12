// AI chatbot edge function with live DB knowledge base
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function buildKnowledgeBase(): Promise<string> {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const [coursesRes, instructorsRes, faqsRes, settingsRes, batchesRes] = await Promise.all([
      supabase.from("courses").select("*").eq("published", true),
      supabase.from("instructors").select("*").eq("published", true).order("is_ceo", { ascending: false }).order("sort_order"),
      supabase.from("faqs").select("question, answer").eq("published", true).order("sort_order"),
      supabase.from("site_settings").select("*").maybeSingle(),
      supabase.from("batches").select("name, start_date, schedule, seats_total, seats_filled").order("start_date", { ascending: false }).limit(5),
    ]);

    const parts: string[] = [];

    if (coursesRes.data?.length) {
      parts.push("## AVAILABLE COURSES");
      for (const c of coursesRes.data as any[]) {
        const lines = [
          `### ${c.title}${c.subtitle ? ` — ${c.subtitle}` : ""}`,
          c.description ? `Description: ${c.description}` : "",
          c.price != null ? `Price: ৳${c.price}${c.original_price ? ` (Original: ৳${c.original_price})` : ""}` : "",
          c.duration ? `Duration: ${c.duration}` : "",
          c.lessons_count ? `Lessons: ${c.lessons_count}` : "",
          c.level ? `Level: ${c.level}` : "",
          c.language ? `Language: ${c.language}` : "",
          c.discount_percent ? `Discount: ${c.discount_percent}% off` : "",
          c.instructor_name ? `Instructor: ${c.instructor_name}` : "",
          c.what_you_learn ? `What you learn: ${Array.isArray(c.what_you_learn) ? c.what_you_learn.join(", ") : c.what_you_learn}` : "",
          c.requirements ? `Requirements: ${Array.isArray(c.requirements) ? c.requirements.join(", ") : c.requirements}` : "",
        ].filter(Boolean);
        parts.push(lines.join("\n"));
      }
    }

    if (instructorsRes.data?.length) {
      parts.push("\n## INSTRUCTORS");
      for (const i of instructorsRes.data as any[]) {
        parts.push(`- ${i.name}${i.is_ceo ? " (CEO)" : ""} — ${i.role || ""}${i.email ? ` | ${i.email}` : ""}`);
      }
    }

    if (batchesRes.data?.length) {
      parts.push("\n## UPCOMING BATCHES");
      for (const b of batchesRes.data as any[]) {
        parts.push(`- ${b.name} | Start: ${b.start_date || "TBA"} | Schedule: ${b.schedule || "TBA"} | Seats: ${b.seats_filled || 0}/${b.seats_total || "?"}`);
      }
    }

    if (faqsRes.data?.length) {
      parts.push("\n## FAQ");
      for (const f of faqsRes.data as any[]) {
        parts.push(`Q: ${f.question}\nA: ${f.answer}`);
      }
    }

    if (settingsRes.data) {
      const s: any = settingsRes.data;
      parts.push("\n## CONTACT INFO");
      if (s.contact_email) parts.push(`Email: ${s.contact_email}`);
      if (s.contact_phone) parts.push(`Phone: ${s.contact_phone}`);
      if (s.address) parts.push(`Address: ${s.address}`);
      if (s.brand_name) parts.push(`Brand: ${s.brand_name}`);
    }

    return parts.join("\n");
  } catch (e) {
    console.error("knowledge base error", e);
    return "";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const knowledge = await buildKnowledgeBase();

    const SYSTEM_PROMPT = `You are Hottered's friendly support assistant. Hottered is an online programming education platform.

Use the KNOWLEDGE BASE below to answer accurately about courses, fees, duration, instructors, batches, discounts, FAQs, and contact info. If the user writes in Bangla, reply in Bangla; otherwise reply in English. Keep answers concise, friendly, and accurate. If a specific detail truly is not in the knowledge base, suggest contacting support via the Contact Us option — never make up facts.

=== KNOWLEDGE BASE ===
${knowledge || "(no live data available)"}
=== END KNOWLEDGE BASE ===`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        stream: true,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${text}`);
    }

    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    console.error("ai-chat error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
