import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Stats } from "@/components/landing/Stats";
import { Courses } from "@/components/landing/Courses";
import { FreeCourses } from "@/components/landing/FreeCourses";
import { Instructors } from "@/components/landing/Instructors";
import { Careers } from "@/components/landing/Careers";

import { Features } from "@/components/landing/Features";
import { Roadmap } from "@/components/landing/Roadmap";
import { Testimonials } from "@/components/landing/Testimonials";
import { CTA } from "@/components/landing/CTA";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Courses />
        <FreeCourses />
        <Instructors />
        <Careers />
        <Features />

        <Roadmap />
        <Testimonials />
        <CTA />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
