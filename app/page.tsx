import EcosystemHeader from "@/components/layout/EcosystemHeader";
import Hero from "@/components/sections/Hero";
import ReviewedAcrossWeb from "@/components/sections/ReviewedAcrossWeb";
import AIAgentsListSection from "@/components/sections/AIAgentsListSection";
import InteractiveAutomationStudio from "@/components/sections/InteractiveAutomationStudio";
import RealProjectsRealResults from "@/components/sections/RealProjectsRealResults";
import TechStackShowcase from "@/components/sections/TechStackShowcase";
import HowItWorks from "@/components/sections/HowItWorks";
import Testimonials from "@/components/sections/Testimonials";
import FAQ from "@/components/sections/FAQ";
import ContactBand from "@/components/sections/ContactBand";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/shared/JsonLd";
import { getHomePageJsonLd } from "@/lib/jsonLd";

export const metadata = {
  title: "Code Brains — Custom AI Agents & Business Workflow Automation Studio",
  description:
    "We design and deploy custom AI agents, voice reception systems, WhatsApp & CRM automations, and private RAG knowledge vaults built directly on your cloud with 100% source code ownership.",
};

export default function HomePage() {
  return (
    <main className="min-h-screen w-full max-w-full overflow-x-hidden bg-white text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
      <JsonLd data={getHomePageJsonLd()} />

      {/* 1. Clean Sticky Navigation */}
      <EcosystemHeader />

      {/* 2. Instant-Clarity Hero + Calm Live Automation Diagram */}
      <Hero />

      {/* 2b. Reviewed Across The Web Strip */}
      <ReviewedAcrossWeb />

      {/* 3. Core AI Services Catalog */}
      <AIAgentsListSection />

      {/* 4. Interactive Live Workflow Studio */}
      <InteractiveAutomationStudio />

      {/* 5. Case Studies & Real Results */}
      <RealProjectsRealResults />

      {/* 6. Integrations & Tech Stack Matrix */}
      <TechStackShowcase />

      {/* 7. 5-Step Delivery Process */}
      <HowItWorks />

      {/* 8. Authentic Client Outcomes & Reviews */}
      <Testimonials />

      {/* 9. Frequently Asked Questions */}
      <FAQ />

      {/* 10. Direct Consultation CTA & Airy Light Footer */}
      <ContactBand />
      <Footer />
    </main>
  );
}
