import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "এই কোর্স কাদের জন্য?", a: "যারা programming-এ শূন্য থেকে শুরু করতে চাও, বা DSA ও problem-solving এ দক্ষ হতে চাও — সবার জন্য এই কোর্স। CSE student, non-CSE student, job seeker — সবাই join করতে পারে।" },
  { q: "তোমার কেন এই কোর্স করা উচিত?", a: "Industry-relevant curriculum, 1:1 mentorship, structured roadmap, এবং strong community — সব মিলিয়ে এটা programming শেখার সবচেয়ে effective way।" },
  { q: "এই কোর্স শুরুর আগে কী কী পূর্ব অভিজ্ঞতা থাকা দরকার?", a: "কিছুই না! শুধু একটা laptop, internet connection, আর শেখার আগ্রহ থাকলেই হবে। আমরা একদম zero থেকে শুরু করি।" },
  { q: "কোর্সের মধ্যে কী কী আছে?", a: "Live classes, recorded videos, weekly assignments, monthly exams, 1:1 mentor support, problem-solving sessions, এবং dedicated community group।" },
  { q: "কোর্সের ভিডিও গুলো কীভাবে পাবো?", a: "Course access পাওয়ার পর তুমি আমাদের platform-এ login করে সব video, assignment, এবং resources access করতে পারবে — যতবার ইচ্ছা।" },
  { q: "এই কোর্স complete করতে কতদিন সময় লাগবে?", a: "সম্পূর্ণ course (3 semesters) complete করতে গড়ে 6-8 মাস সময় লাগে। তবে তুমি নিজের pace-এ এগোতে পারো।" },
];

export const FAQ = () => {
  return (
    <section id="faq" className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl lg:text-5xl">
            আমাদের নিয়ে <span className="text-gradient underline decoration-primary/40 underline-offset-8">আপনার জিজ্ঞাসা</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Frequently asked questions about our courses
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="rounded-2xl border border-border bg-card px-5 shadow-soft data-[state=open]:border-primary/30 data-[state=open]:shadow-card"
              >
                <AccordionTrigger className="text-left text-sm font-semibold hover:no-underline md:text-base">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
