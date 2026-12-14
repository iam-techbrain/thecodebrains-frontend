"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  ShieldCheck,
  Linkedin,
  Facebook,
  Youtube,
  ArrowRight,
  CheckCircle2,
  Mail,
} from "lucide-react";
import { useLeadModal } from "@/components/providers/LeadModalContext";
import GoodFirmsBadge from "@/components/shared/GoodFirmsBadge";
import { Card, Badge, Button, Separator } from "@/components/ui";

type FooterLink = {
  name: string;
  href: string;
  badge?: string;
  badgeVariant?: "subtle" | "success";
  external?: boolean;
};

const FOOTER_COLUMNS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "AI Agents",
    links: [
      { name: "Voice AI", href: "/#solutions-catalog" },
      { name: "Sales Agents", href: "/#solutions-catalog" },
      { name: "Support Bots", href: "/#solutions-catalog" },
      { name: "RAG Vaults", href: "/#services" },
      { name: "Custom Agents", href: "/#solutions-catalog" },
    ],
  },
  {
    heading: "Automations",
    links: [
      { name: "WhatsApp API", href: "/#solutions-catalog" },
      { name: "n8n & Make", href: "/#automations" },
      { name: "Zapier Flows", href: "/#solutions-catalog" },
      { name: "Sheets Sync", href: "/#solutions-catalog" },
      { name: "Invoice OCR", href: "/#case-studies" },
    ],
  },
  {
    heading: "Resources",
    links: [
      {
        name: "DevStack",
        href: "https://devstack.thecodebrains.com",
        badge: "FREE",
        badgeVariant: "success",
        external: true,
      },
      {
        name: "SoloFlow",
        href: "https://soloflow.thecodebrains.com",
        badge: "LIVE",
        badgeVariant: "success",
        external: true,
      },
      {
        name: "BrainDesk",
        href: "https://braindesk.thecodebrains.com",
        badge: "LIVE",
        badgeVariant: "success",
        external: true,
      },
      { name: "Projects", href: "/projects", badge: "LIVE", badgeVariant: "subtle" },
      { name: "Blog", href: "/blog", badge: "NEW", badgeVariant: "subtle" },
      { name: "Live Demo", href: "/#automations" },
      { name: "Process", href: "/#how-it-works" },
    ],
  },
  {
    heading: "Company",
    links: [
      { name: "About TCB", href: "/#services" },
      { name: "Contact", href: "/contact" },
      { name: "Careers", href: "/contact", badge: "HIRING", badgeVariant: "success" },
      { name: "Partners", href: "mailto:contact@thecodebrains.com" },
      { name: "Sitemap", href: "/sitemap" },
    ],
  },
];

const LEGAL_LINKS = [
  { name: "Privacy", href: "/privacy" },
  { name: "Terms", href: "/terms" },
  { name: "Security", href: "/privacy#security" },
  { name: "Compliance", href: "/privacy#compliance" },
  { name: "XML Sitemap", href: "/sitemap.xml" },
];

const SOCIALS = [
  {
    icon: Linkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/145366833/",
  },
  {
    icon: Facebook,
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61590711261508",
  },
  {
    icon: Youtube,
    label: "YouTube",
    href: "https://www.youtube.com/@TheCodeBrainsHub",
  },
];

export default function Footer() {
  const { openLeadModal } = useLeadModal();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const win = window as unknown as { CLUTCHCO?: { Init?: () => void } };
    win.CLUTCHCO?.Init?.();
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-[#F8FAFC] pt-16 pb-14 text-slate-600 sm:pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* TIER 1: Clean Light Newsletter & Quick Audit Card */}
        <Card className="mb-14 rounded-2xl border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                AI Playbooks &amp; Updates
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                Get real AI agent architectures in your inbox.
              </h2>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                7+ client projects &bull; 11+ live automations. Practical teardowns of Voice AI, n8n/Make, and private RAG workflows.
              </p>
            </div>

            <div className="lg:col-span-5">
              {subscribed ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Subscribed! Watch your inbox for our next blueprint.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your work email"
                      aria-label="Work email address"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    className="h-10 shrink-0 rounded-lg px-5 shadow-none"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </form>
              )}

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>No spam. Unsubscribe anytime.</span>
                <button
                  type="button"
                  onClick={() =>
                    openLeadModal({
                      title: "Book a Free AI Audit",
                      source: "Footer Newsletter Quick Audit CTA",
                      defaultNote: "Requesting free AI audit and architecture consultation.",
                    })
                  }
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Or book a 1-on-1 audit &rarr;
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* TIER 2: Single-Line Perfectly Aligned Sitemap (2-Col on Mobile, 6-Col on Desktop) */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pb-12 lg:grid-cols-6 lg:gap-10">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="inline-flex flex-col items-start gap-2">
              <img
                src="/images/brand/tcb-logo.png"
                alt="The Code Brains"
                className="h-12 w-auto object-contain"
              />
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                AI Agents &amp; Automation Studio
              </span>
            </Link>

            <p className="mt-3.5 max-w-xs text-xs leading-relaxed text-slate-500">
              Custom Voice AI, WhatsApp CRM flows, n8n/Make pipelines, and private RAG vaults with 100% client code ownership.
            </p>

            <a
              href="mailto:contact@thecodebrains.com"
              className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>contact@thecodebrains.com</span>
            </a>

            <div className="mt-5 flex items-center gap-2">
              {SOCIALS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="col-span-1">
              <h3 className="whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900">
                {col.heading}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-2 whitespace-nowrap text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950"
                    >
                      <span>{link.name}</span>
                      {link.badge && (
                        <Badge
                          variant={link.badgeVariant ?? "subtle"}
                          className="px-1.5 py-0 text-[9px] font-bold uppercase tracking-wider"
                        >
                          {link.badge}
                        </Badge>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* TIER 3: Clean Two-Row Compliance & Verified Reviews Card */}
        <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-white">
          {/* Row 1: Security & Compliance (Cloudflare + MSME) */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Security &amp; Compliance
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex h-[52px] shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
                <span className="text-[11px] font-medium text-slate-500">Secured by</span>
                <img
                  src="/images/brand/cloudflare-logo.png"
                  alt="Cloudflare"
                  className="h-6 w-auto object-contain"
                />
              </div>
              <div className="inline-flex h-[52px] shrink-0 items-center gap-2.5 rounded-full border border-blue-200 bg-blue-50/90 px-4 py-1.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="whitespace-nowrap text-[11px] font-bold text-slate-900">
                    MSME Registered Enterprise (Govt. of India)
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-medium text-blue-600">
                    Udyam Reg. No: UDYAM-BR-26-0248921
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Verified & Reviewed */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Verified &amp; Reviewed
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://techbehemoths.com/company/the-code-brains"
                target="_blank"
                rel="noopener"
                data-techbehemoths-verification=""
                className="inline-flex h-[61px] shrink-0 items-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 shadow-2xs transition-colors hover:border-slate-300"
              >
                <img
                  src="/images/brand/techbehemoths-verified.jpg"
                  alt="Verified on TechBehemoths"
                  className="h-10 w-auto object-contain"
                />
              </a>
              <div className="inline-flex h-[61px] w-[172px] shrink-0 items-center overflow-hidden rounded-lg border border-slate-200 bg-white pl-2.5 shadow-2xs">
                <div
                  className="clutch-widget"
                  data-url="https://widget.clutch.co"
                  data-widget-type="1"
                  data-height="40"
                  data-nofollow="false"
                  data-expandifr="true"
                  data-scale="100"
                  data-clutchcompany-id="2785948"
                />
              </div>
              <GoodFirmsBadge />
              <a
                href="https://g.page/r/CXXoZFnUFUGrEBM/review"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[61px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 shadow-2xs transition-colors hover:border-slate-300"
              >
                <img
                  src="/images/brand/google-reviews.png"
                  alt="Google Reviews"
                  className="h-11 w-auto object-contain"
                />
              </a>
            </div>
          </div>

          <Script
            src="https://widget.clutch.co/static/js/widget.js"
            strategy="afterInteractive"
            onLoad={() => {
              const win = window as unknown as { CLUTCHCO?: { Init?: () => void } };
              win.CLUTCHCO?.Init?.();
            }}
          />
        </div>

        {/* TIER 4: Clear, Crisp Tall Editorial Monument Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none overflow-hidden py-10 sm:py-14 text-center"
        >
          <span className="inline-block origin-center scale-y-[1.42] sm:scale-y-[1.52] font-display text-[clamp(2.4rem,8.6vw,7.4rem)] font-black leading-[0.86] tracking-[-0.02em] whitespace-nowrap text-transparent bg-clip-text bg-gradient-to-b from-slate-900 via-slate-700 to-slate-400/50">
            THE CODE BRAINS
          </span>
        </div>

        <Separator />

        {/* TIER 5: Clean Single-Line Legal & Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 sm:justify-start">
            <span className="whitespace-nowrap">
              &copy; {new Date().getFullYear()} The Code Brains (TCB)
            </span>
            <span className="text-slate-300">&bull;</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>All Systems Operational</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs">
            {LEGAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="whitespace-nowrap text-slate-500 transition-colors hover:text-slate-900"
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
