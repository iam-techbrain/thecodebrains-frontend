"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  MessageSquare,
  PhoneCall,
  BarChart3,
  BellRing,
} from "lucide-react";
import { useLeadModal } from "@/components/providers/LeadModalContext";
import GoodFirmsBadge from "@/components/shared/GoodFirmsBadge";
import { AmbientBeams, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

type ScenarioId = "voice" | "whatsapp" | "invoice";

interface HeroScenario {
  id: ScenarioId;
  index: number;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  coreStatus: string;
  latency: string;
  summary: string;
  outputs: {
    id: string;
    title: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
    time: string;
  }[];
}

const SCENARIOS: HeroScenario[] = [
  {
    id: "voice",
    index: 0,
    label: "Inbound Phone Call",
    sublabel: "Voice AI Reception",
    icon: PhoneCall,
    coreStatus: "Qualifying caller & checking calendar",
    latency: "284ms",
    summary:
      "AI answers the call, qualifies the lead, books a meeting, and updates HubSpot automatically.",
    outputs: [
      { id: "cal", title: "Calendar Booked", detail: "Thu 3:00 PM IST", icon: CalendarCheck2, time: "0.28s" },
      { id: "crm", title: "HubSpot Updated", detail: "New Deal Logged", icon: Database, time: "0.34s" },
      { id: "wa", title: "WhatsApp Sent", detail: "Confirmation Sent", icon: MessageSquare, time: "0.41s" },
      { id: "alert", title: "Team Notified", detail: "Slack Sales Ping", icon: BellRing, time: "0.45s" },
    ],
  },
  {
    id: "whatsapp",
    index: 1,
    label: "WhatsApp Inquiry",
    sublabel: "Cloud API + Knowledge Base",
    icon: MessageSquare,
    coreStatus: "Searching company docs & pricing",
    latency: "190ms",
    summary:
      "AI replies on WhatsApp using your private docs, logs the lead to Google Sheets, and alerts sales.",
    outputs: [
      { id: "reply", title: "Instant Reply", detail: "Accurate Answer Sent", icon: MessageSquare, time: "0.19s" },
      { id: "sheet", title: "Sheets Synced", detail: "Lead Row Logged", icon: BarChart3, time: "0.26s" },
      { id: "crm", title: "CRM Updated", detail: "Lead Qualified", icon: Database, time: "0.33s" },
      { id: "alert", title: "Sales Alerted", detail: "High-Intent Lead", icon: BellRing, time: "0.38s" },
    ],
  },
  {
    id: "invoice",
    index: 2,
    label: "Vendor Invoice PDF",
    sublabel: "n8n + Make + OCR",
    icon: FileText,
    coreStatus: "Extracting line items & PO number",
    latency: "340ms",
    summary:
      "AI reads incoming PDF invoices, matches the PO number, and syncs entries straight into your ERP.",
    outputs: [
      { id: "ocr", title: "Data Extracted", detail: "PO #99104 Verified", icon: CheckCircle2, time: "0.21s" },
      { id: "sheet", title: "Sheets Ledger", detail: "Totals Updated", icon: BarChart3, time: "0.29s" },
      { id: "erp", title: "ERP Synced", detail: "Zero Manual Entry", icon: Database, time: "0.35s" },
      { id: "alert", title: "Finance Ping", detail: "Audit Copy Saved", icon: BellRing, time: "0.42s" },
    ],
  },
];

const LEFT_PATHS = [
  "M 0 38 C 85 38, 105 128, 190 128",
  "M 0 128 C 80 128, 110 128, 190 128",
  "M 0 218 C 85 218, 105 128, 190 128",
];

const RIGHT_PATHS = [
  "M 0 128 C 85 128, 105 28, 190 28",
  "M 0 128 C 85 128, 105 94, 190 94",
  "M 0 128 C 85 128, 105 162, 190 162",
  "M 0 128 C 85 128, 105 228, 190 228",
];

export default function Hero() {
  const { openLeadModal } = useLeadModal();
  const [activeId, setActiveId] = useState<ScenarioId>("voice");
  const [pulseKey, setPulseKey] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  const current = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  useEffect(() => {
    const win = window as unknown as { CLUTCHCO?: { Init?: () => void } };
    win.CLUTCHCO?.Init?.();
  }, []);

  useEffect(() => {
    if (!autoCycle) return;
    const order: ScenarioId[] = ["voice", "whatsapp", "invoice"];
    const timer = setInterval(() => {
      setActiveId((prev) => order[(order.indexOf(prev) + 1) % order.length]);
      setPulseKey((k) => k + 1);
    }, 4200);
    return () => clearInterval(timer);
  }, [autoCycle]);

  const handleSelectScenario = (id: ScenarioId) => {
    setAutoCycle(false);
    setActiveId(id);
    setPulseKey((k) => k + 1);
  };

  return (
    <section
      id="home"
      className="relative scroll-mt-20 overflow-hidden border-b border-slate-200/80 bg-white px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8"
    >
      <AmbientBeams />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Instant-Clarity Minimalist Executive Headline */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl font-bold tracking-[-0.015em] text-slate-950 leading-[1.18] sm:text-5xl lg:text-[3.25rem]">
            We Build Custom{" "}
            <span className="text-primary">AI Agents</span> &amp; Business
            Workflow Automations
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Automate inbound calls, WhatsApp leads, CRM updates, and invoice processing — engineered for your business and deployed on your own cloud with 100% code ownership.
          </p>

          {/* Clean Calm CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              size="lg"
              onClick={() =>
                openLeadModal({
                  title: "Book a Free AI Consultation",
                  source: "Hero Primary CTA",
                  defaultNote:
                    "Requesting custom AI agent & workflow automation consultation.",
                })
              }
              className="h-11 w-full rounded-lg px-6 text-sm font-semibold shadow-none sm:w-auto"
            >
              <span>Book Free Consultation</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <a
              href="#services"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 sm:w-auto"
            >
              View Services
            </a>
          </div>

          {/* Verified Partner & Review Badges */}
          <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-3">
            <a
              href="https://techbehemoths.com/company/the-code-brains"
              target="_blank"
              rel="noopener"
              data-techbehemoths-verification=""
              className="inline-flex h-[61px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 shadow-2xs transition-colors hover:border-slate-300"
            >
              <img
                src="/images/brand/techbehemoths-verified.jpg"
                alt="Verified on TechBehemoths"
                className="h-10 w-auto object-contain"
              />
            </a>
            <div className="inline-flex h-[61px] w-[178px] items-center overflow-hidden rounded-lg border border-slate-200 bg-white pl-2.5 shadow-2xs">
              <div
                className="clutch-widget"
                data-url="https://widget.clutch.co"
                data-widget-type="1"
                data-height="40"
                data-nofollow="false"
                data-expandifr="true"
                data-scale="105"
                data-clutchcompany-id="2785948"
              />
            </div>
            <a
              href="https://g.page/r/CXXoZFnUFUGrEBM/review"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[61px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 shadow-2xs transition-colors hover:border-slate-300"
            >
              <img
                src="/images/brand/google-reviews.png"
                alt="Google Reviews"
                className="h-11 w-auto object-contain"
              />
            </a>
            <GoodFirmsBadge />
          </div>
        </div>

        {/* CALM, ULTRA-CLEAN LIVE AUTOMATION ARCHITECTURE PREVIEW */}
        <div className="mx-auto mt-14 max-w-5xl">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
            {/* Minimal Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>How Our Automation Works — Live Example</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                Avg. response: <strong className="text-slate-900">{current.latency}</strong>
              </span>
            </div>

            {/* Clean 3-Column Workflow Flow */}
            <div className="px-5 py-7 sm:px-8 sm:py-9">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[235px_1fr_168px_1fr_235px] lg:gap-0">
                {/* 1. Triggers */}
                <div className="flex flex-col gap-2.5">
                  <div className="mb-1 flex items-center justify-between px-1 text-[11px] font-semibold text-slate-500">
                    <span>1. Incoming Event</span>
                    <span className="text-primary">Select</span>
                  </div>

                  {SCENARIOS.map((sc) => {
                    const Icon = sc.icon;
                    const isActive = sc.id === activeId;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => handleSelectScenario(sc.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                          isActive
                            ? "border-primary/50 bg-blue-50/60 shadow-2xs"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                            isActive
                              ? "border-primary/30 bg-primary text-white"
                              : "border-slate-200 bg-slate-50 text-slate-600"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {sc.label}
                          </div>
                          <div className="truncate text-[11px] text-slate-500">
                            {sc.sublabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Clean Connecting SVG Flow Lines (Left -> Center) */}
                <div className="relative hidden h-[256px] w-full lg:block">
                  <svg
                    viewBox="0 0 190 256"
                    fill="none"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    {LEFT_PATHS.map((d, idx) => {
                      const isSelected = idx === current.index;
                      return (
                        <g key={d}>
                          <path d={d} stroke="#e2e8f0" strokeWidth="1.5" />
                          {isSelected && (
                            <>
                              <motion.path
                                key={`in-${activeId}-${pulseKey}`}
                                d={d}
                                stroke="#2563eb"
                                strokeWidth="2"
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.7, ease: "easeOut" }}
                              />
                              <circle r="3.5" fill="#2563eb">
                                <animateMotion
                                  dur="1.8s"
                                  repeatCount="indefinite"
                                  path={d}
                                />
                              </circle>
                            </>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* 2. Calm Center TCB AI Core */}
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="mb-3 h-6 w-px bg-slate-200 lg:hidden" />

                  <div className="relative flex h-28 w-28 items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 rounded-full border border-dashed border-slate-300"
                    />
                    <motion.div
                      key={`core-${activeId}-${pulseKey}`}
                      initial={{ scale: 0.96 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.25 }}
                      className="relative z-10 flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50/80 text-primary shadow-xs"
                    >
                      <Cpu className="h-6 w-6" />
                      <span className="mt-1 font-mono text-[10px] font-bold tracking-wider text-slate-800">
                        AI AGENT
                      </span>
                    </motion.div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.p
                      key={current.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-2 max-w-[155px] text-[11px] font-medium leading-snug text-slate-600"
                    >
                      {current.coreStatus}
                    </motion.p>
                  </AnimatePresence>

                  <div className="mt-3 h-6 w-px bg-slate-200 lg:hidden" />
                </div>

                {/* Clean Connecting SVG Flow Lines (Center -> Right) */}
                <div className="relative hidden h-[256px] w-full lg:block">
                  <svg
                    viewBox="0 0 190 256"
                    fill="none"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    {RIGHT_PATHS.map((d, idx) => (
                      <g key={d}>
                        <path d={d} stroke="#e2e8f0" strokeWidth="1.5" />
                        <motion.path
                          key={`out-${activeId}-${pulseKey}-${idx}`}
                          d={d}
                          stroke="#2563eb"
                          strokeOpacity="0.65"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: 0.65,
                            delay: 0.2 + idx * 0.08,
                            ease: "easeOut",
                          }}
                        />
                        <circle r="3" fill="#2563eb" opacity="0.85">
                          <animateMotion
                            dur={`${1.9 + idx * 0.18}s`}
                            begin={`${idx * 0.25}s`}
                            repeatCount="indefinite"
                            path={d}
                          />
                        </circle>
                      </g>
                    ))}
                  </svg>
                </div>

                {/* 3. Automated Business Actions */}
                <div className="flex flex-col gap-2">
                  <div className="mb-1 flex items-center justify-between px-1 text-[11px] font-semibold text-slate-500">
                    <span>3. Automated Actions</span>
                    <span className="text-emerald-600">Done</span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col gap-2"
                    >
                      {current.outputs.map((out) => {
                        const OutIcon = out.icon;
                        return (
                          <div
                            key={out.id}
                            className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700">
                                <OutIcon className="h-3.5 w-3.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-slate-900">
                                  {out.title}
                                </div>
                                <div className="truncate text-[10px] text-slate-500">
                                  {out.detail}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-[10px] font-medium text-emerald-600">
                              {out.time}
                            </span>
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Clean Summary Footer Strip */}
            <div className="flex flex-col items-start justify-between gap-2 border-t border-slate-200/80 bg-slate-50/70 px-5 py-3 text-xs sm:flex-row sm:items-center">
              <p className="text-slate-600">{current.summary}</p>
              <button
                type="button"
                onClick={() =>
                  openLeadModal({
                    title: `Automate: ${current.label}`,
                    source: `Hero Diagram - ${current.label}`,
                    defaultNote: `Interested in automating ${current.label} for our business.`,
                  })
                }
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
              >
                <span>Build this for my team</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quiet, Credible Bottom Trust Line */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
          {[
            "100% Client Source Code Ownership",
            "No Agency Hosting Markups",
            "Deployed on Your Own Cloud",
          ].map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
