import { useEffect, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { supabase } from "@/integrations/supabase/client";

type Faq = { id: string; question: string; answer: string };

export const FAQ = () => {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  useEffect(() => { supabase.from("faqs").select("*").order("sort_order").then(({ data }) => setFaqs((data as Faq[]) || [])); }, []);

  return (
    <section id="faq" className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">আমাদের নিয়ে <span className="text-gradient underline decoration-primary/40 underline-offset-8">আপনার জিজ্ঞাসা</span></h2>
          <p className="mt-4 text-muted-foreground">Frequently asked questions about our courses</p>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f) => (
              <AccordionItem key={f.id} value={f.id} className="rounded-2xl border border-border bg-card px-5 shadow-soft data-[state=open]:border-primary/30 data-[state=open]:shadow-card">
                <AccordionTrigger className="text-left text-sm font-semibold hover:no-underline md:text-base">{f.question}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
