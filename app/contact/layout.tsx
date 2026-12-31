import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Consultation",
  description:
    "Book a free technical consultation with The Code Brains to scope custom AI agents, Voice AI callers, WhatsApp Business automation, or n8n/Make workflows on your own cloud.",
  alternates: {
    canonical: "https://thecodebrains.com/contact",
  },
  openGraph: {
    type: "website",
    url: "https://thecodebrains.com/contact",
    title: "Contact The Code Brains — Book a Free AI Automation Audit",
    description:
      "Share your workflow and goals. Receive a scoped AI architecture proposal within 24 hours with 100% client source code ownership.",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
