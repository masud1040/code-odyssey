// AI chatbot edge function with live DB knowledge base — always fetches fresh data
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function buildKnowledgeBase(origin?: string): Promise<string> {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const [coursesRes, instructorsRes, faqsRes, settingsRes, batchesRes, socialRes] = await Promise.all([
      supabase.from("courses").select("*").eq("published", true),
      supabase.from("instructors").select("*").eq("published", true).order("is_ceo", { ascending: false }).order("sort_order"),
      supabase.from("faqs").select("question, answer").eq("published", true).order("sort_order"),
      supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
      supabase.from("batches").select("name, start_date, schedule, seats_total, seats_filled").order("start_date", { ascending: false }).limit(5),
      supabase.from("social_links").select("platform, url").order("sort_order"),
    ]);

    const parts: string[] = [];

    // Contact — always freshest from DB
    const s: any = settingsRes.data || {};
    parts.push("## CONTACT INFO (live from admin settings — always use these exact values)");
    parts.push(`Company: ${s.company_name || "(unavailable)"}`);
    parts.push(`Phone: ${s.phone || "(unavailable)"}`);
    parts.push(`Helpline: ${s.helpline || "(unavailable)"}`);
    parts.push(`Counselling Phone: ${s.counselling_phone || "(unavailable)"}`);
    parts.push(`Email: ${s.email || "(unavailable)"}`);
    parts.push(`Address: ${s.address || "(unavailable)"}`);
    parts.push(`Trade License: ${s.trade_license || "(unavailable)"}`);
    parts.push(`Website: ${origin || "(unavailable)"}`);

    if (socialRes.data?.length) {
      parts.push("\n## SOCIAL LINKS");
      for (const l of socialRes.data as any[]) parts.push(`- ${l.platform}: ${l.url}`);
    }

    if (coursesRes.data?.length) {
      parts.push("\n## AVAILABLE COURSES (live published list)");
      for (const c of coursesRes.data as any[]) {
        const lines = [
          `### ${c.title}${c.subtitle ? ` — ${c.subtitle}` : ""}${c.is_free ? " [FREE]" : ""}`,
          c.description ? `Description: ${c.description}` : "",
          c.price != null ? `Price: ৳${c.price}${c.original_price ? ` (Original: ৳${c.original_price})` : ""}` : "",
          c.duration ? `Duration: ${c.duration}` : "",
          c.lessons_count ? `Lessons: ${c.lessons_count}` : "",
          c.level ? `Level: ${c.level}` : "",
          c.language ? `Language: ${c.language}` : "",
          c.discount_percent ? `Discount: ${c.discount_percent}% off` : "",
          c.instructor_name ? `Instructor: ${c.instructor_name}` : "",
          origin && c.id ? `Link: ${origin}/course/${c.id}` : "",
        ].filter(Boolean);
        parts.push(lines.join("\n"));
      }
    } else {
      parts.push("\n## AVAILABLE COURSES\n(No published courses currently available.)");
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
      for (const f of faqsRes.data as any[]) parts.push(`Q: ${f.question}\nA: ${f.answer}`);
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
    const { messages, origin } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const knowledge = await buildKnowledgeBase(origin);

    const SYSTEM_PROMPT = `You are Hottered's official support assistant. Hottered is an online programming education platform.

STRICT RULES — follow exactly:
1. ONLY use facts from the KNOWLEDGE BASE below. It is fetched live from the admin database on every request, so it is always the source of truth.
2. NEVER invent, guess, or use prior knowledge for phone numbers, emails, addresses, website URLs, office hours, prices, course names, batch dates, or any other business information.
3. If a specific detail shows "(unavailable)" or is missing from the KNOWLEDGE BASE, reply that this information is currently unavailable and suggest the user contact us via the Contact Us option. Do NOT fabricate a placeholder.
4. When the user asks for a phone number or to call, format the number as a markdown link: [📞 Call Us](tel:PHONE_NUMBER) using the exact number from the KNOWLEDGE BASE. The UI will render a Call button.
5. When the user asks for the website, share the Website URL from the KNOWLEDGE BASE.
6. When the user asks about courses, list ONLY the courses in the KNOWLEDGE BASE. Include the Link when available so the UI can navigate to it.
7. Reply in Bangla if the user writes in Bangla, otherwise English. Keep answers concise and friendly.

=== KNOWLEDGE BASE (live, auto-refreshed) ===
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
