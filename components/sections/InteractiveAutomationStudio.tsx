"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Terminal, ArrowRight } from "lucide-react";
import { useLeadModal } from "@/components/providers/LeadModalContext";
import {
  Badge,
  Button,
  Card,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type Scenario = {
  id: string;
  tabLabel: string;
  title: string;
  badge: string;
  triggerName: string;
  triggerType: string;
  steps: {
    name: string;
    tech: string;
    latency: string;
    desc: string;
  }[];
  logs: string[];
  metrics: {
    speed: string;
    accuracy: string;
    monthlySavings: string;
    eventsPerHour: string;
  };
};

const SCENARIOS: Scenario[] = [
  {
    id: "rag",
    tabLabel: "RAG Knowledge",
    title: "Private RAG Knowledge Vault",
    badge: "Verified",
    triggerName: "Technical Support Query",
    triggerType: "Zendesk / Chat",
    steps: [
      { name: "Embed Query", tech: "Cohere Embed-v3", latency: "22ms", desc: "Hybrid semantic search" },
      { name: "Vector Fetch", tech: "Pinecone / Qdrant", latency: "34ms", desc: "Top-k chunk retrieval" },
      { name: "Reranker", tech: "Cohere Rerank v3", latency: "41ms", desc: "Precision score filter" },
      { name: "Synthesizer", tech: "GPT-4o + Citations", latency: "170ms", desc: "Source-grounded reply" },
      { name: "Dispatch", tech: "Zendesk / Intercom", latency: "28ms", desc: "Instant ticket response" },
    ],
    logs: [
      "[00:00.022] QUERY_IN: Received enterprise compliance & SLA question",
      "[00:00.056] VECTOR_DB: Retrieved 12 candidate chunks from private vault",
      "[00:00.097] RERANKER: Selected top 2 authoritative policy sections",
      "[00:00.267] LLM_REPLY: Drafted grounded answer citing Section 4.2",
      "[00:00.295] DISPATCH: Delivered verified response with source links",
    ],
    metrics: {
      speed: "295ms",
      accuracy: "99.9%",
      monthlySavings: "35+ hrs/wk",
      eventsPerHour: "25K queries",
    },
  },
  {
    id: "workflow",
    tabLabel: "Invoice & ERP",
    title: "Invoice & ERP Automation",
    badge: "Zero-Touch",
    triggerName: "Vendor Invoice PDF",
    triggerType: "Webhook / Gmail",
    steps: [
      { name: "Doc Ingest", tech: "FastAPI + AWS S3", latency: "42ms", desc: "Encrypted file intake" },
      { name: "Layout OCR", tech: "AWS Textract + LLM", latency: "210ms", desc: "Line-item & tax parse" },
      { name: "PO Match", tech: "PostgreSQL DB", latency: "18ms", desc: "Cross-check open POs" },
      { name: "ERP Write", tech: "SAP / QuickBooks", latency: "65ms", desc: "Commit ledger entry" },
      { name: "Team Alert", tech: "Slack / WhatsApp", latency: "14ms", desc: "Finance approval ping" },
    ],
    logs: [
      "[00:00.042] WEBHOOK: Received 3-page vendor PDF invoice attachment",
      "[00:00.252] OCR_PARSE: Extracted PO #99104, subtotal & GST line items",
      "[00:00.270] DB_CHECK: Verified purchase approval against open POs",
      "[00:00.335] ERP_SYNC: Posted transaction #TXN-77218 in ledger cleanly",
      "[00:00.349] ALERT_SENT: Dispatched audit summary to finance channel",
    ],
    metrics: {
      speed: "349ms",
      accuracy: "99.9%",
      monthlySavings: "40+ hrs/wk",
      eventsPerHour: "4,500 docs",
    },
  },
  {
    id: "voice",
    tabLabel: "Voice Telephony",
    title: "Autonomous Voice Telephony",
    badge: "<350ms",
    triggerName: "Inbound Customer Call",
    triggerType: "Twilio SIP",
    steps: [
      { name: "Streaming STT", tech: "Deepgram Nova-2", latency: "74ms", desc: "Real-time speech capture" },
      { name: "RAG Lookup", tech: "Qdrant + LangChain", latency: "38ms", desc: "Private context retrieval" },
      { name: "Intent Engine", tech: "Claude 3.5 / GPT-4o", latency: "142ms", desc: "Deterministic routing" },
      { name: "Voice Output", tech: "ElevenLabs Turbo", latency: "62ms", desc: "Natural human prosody" },
      { name: "CRM Sync", tech: "HubSpot / Calendar", latency: "28ms", desc: "Live booking & log sync" },
    ],
    logs: [
      "[00:00.074] SIP_STREAM: Inbound audio frame connected via Twilio trunk",
      "[00:00.112] STT_NOVA2: Transcribed request to reschedule enterprise demo",
      "[00:00.150] RAG_VAULT: Matched calendar slot #CAL-8842 (score=0.984)",
      "[00:00.292] LLM_CORE: Confirmed Thursday 3:00 PM slot with guardrails",
      "[00:00.344] SYNC_DONE: Calendar invite & HubSpot record updated live",
    ],
    metrics: {
      speed: "316ms",
      accuracy: "99.8%",
      monthlySavings: "30+ hrs/wk",
      eventsPerHour: "1,200 calls",
    },
  },
];

export default function InteractiveAutomationStudio() {
  const { openLeadModal } = useLeadModal();
  const [activeScenarioId, setActiveScenarioId] = useState<string>("rag");
  const [activeStep, setActiveStep] = useState<number>(2);

  const scenario =
    SCENARIOS.find((s) => s.id === activeScenarioId) ?? SCENARIOS[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 5);
    }, 2400);
    return () => clearInterval(timer);
  }, [activeScenarioId]);

  return (
    <section
      id="automations"
      className="relative scroll-mt-20 overflow-hidden border-y border-slate-200/80 bg-slate-50/60 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header: Strict h2 + muted p */}
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <Badge variant="subtle" className="mb-3 uppercase tracking-wider text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Interactive Automation Studio</span>
          </Badge>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.01em] text-foreground sm:text-3xl lg:text-[2.5rem]">
            Watch Autonomous AI Pipelines Run{" "}
            <span className="text-primary">
              Live
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Switch between production architectures to inspect latency and execution logs.
          </p>
        </div>

        {/* Equal-Width Clean shadcn Tabs */}
        <div className="mb-8 flex justify-center">
          <Tabs
            value={activeScenarioId}
            onValueChange={(val) => {
              setActiveScenarioId(val);
              setActiveStep(0);
            }}
            className="w-auto"
          >
            <TabsList className="grid grid-cols-3 gap-1 p-1.5">
              {SCENARIOS.map((sc) => (
                <TabsTrigger
                  key={sc.id}
                  value={sc.id}
                  className="gap-2 px-3 py-2 text-xs sm:px-5"
                >
                  <span>{sc.tabLabel}</span>
                  <span className="hidden rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-bold text-primary sm:inline">
                    {sc.badge}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Pipeline Card */}
        <Card className="overflow-hidden rounded-3xl border-border bg-card p-5 shadow-card sm:p-8">
          {/* Top Trigger Status Strip */}
          <div className="flex flex-col items-start justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
              <span className="font-mono text-xs text-muted-foreground">
                TRIGGER: <strong className="text-foreground">{scenario.triggerName}</strong>
              </span>
              <Badge variant="subtle" className="font-mono text-[10px]">
                {scenario.triggerType}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span>TLS 1.3</span>
              <span>&bull;</span>
              <span>AES-256</span>
              <span>&bull;</span>
              <span className="font-semibold text-emerald-600">● OPERATIONAL</span>
            </div>
          </div>

          {/* 5 Equal-Height Interactive Pipeline Nodes */}
          <div className="relative grid grid-cols-1 gap-4 py-8 md:grid-cols-5">
            {scenario.steps.map((step, idx) => {
              const isCurrent = idx === activeStep;
              const isPassed = idx < activeStep;

              return (
                <div key={step.name} className="relative flex flex-col">
                  <motion.div
                    onClick={() => setActiveStep(idx)}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "relative flex h-full min-h-[138px] w-full flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      isCurrent
                        ? "border-primary bg-accent/70 shadow-soft"
                        : isPassed
                        ? "border-border bg-muted/50"
                        : "border-border/80 bg-background"
                    )}
                  >
                    {isCurrent && (
                      <Badge className="absolute -top-2.5 right-3 px-2 py-0 text-[9px] uppercase">
                        Active
                      </Badge>
                    )}

                    <div>
                      <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                        <span className="font-semibold text-muted-foreground">
                          NODE 0{idx + 1}
                        </span>
                        <span className="font-bold text-primary">{step.latency}</span>
                      </div>
                      <h3 className="text-sm font-bold leading-snug text-foreground">
                        {step.name}
                      </h3>
                      <div className="mt-0.5 text-[11px] font-semibold text-primary">
                        {step.tech}
                      </div>
                    </div>

                    <p className="mt-3 text-[11px] leading-snug text-muted-foreground">
                      {step.desc}
                    </p>
                  </motion.div>

                  {idx < 4 && (
                    <div className="pointer-events-none absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-primary md:flex">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <Separator className="mb-6" />

          {/* Bottom Fixed-Height Terminal + Metrics Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Terminal Log (Exactly 5 Lines -> Zero Height Jump) */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-300 lg:col-span-8">
              <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5 text-[11px] text-slate-400">
                <h4 className="flex items-center gap-2 font-mono text-[11px] font-semibold text-slate-300">
                  <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                  <span>LIVE EXECUTION STREAM</span>
                </h4>
                <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  ACTIVE
                </span>
              </div>

              <div className="min-h-[156px] space-y-2 text-[11px] leading-relaxed">
                {scenario.logs.map((log, lIdx) => (
                  <div
                    key={lIdx}
                    className={cn(
                      "rounded px-2 py-1 transition-colors",
                      lIdx === activeStep
                        ? "bg-white/10 font-semibold text-indigo-200"
                        : "text-slate-400"
                    )}
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Uniform Metrics + Action Button */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                  <h5 className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                    Speed
                  </h5>
                  <div className="mt-1 font-mono text-xl font-extrabold text-foreground">
                    {scenario.metrics.speed}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                  <h5 className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                    Precision
                  </h5>
                  <div className="mt-1 font-mono text-xl font-extrabold text-primary">
                    {scenario.metrics.accuracy}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                  <h5 className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                    Time Saved
                  </h5>
                  <div className="mt-1 font-mono text-xl font-extrabold text-emerald-600">
                    {scenario.metrics.monthlySavings}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                  <h5 className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                    Throughput
                  </h5>
                  <div className="mt-1 font-mono text-xl font-extrabold text-foreground">
                    {scenario.metrics.eventsPerHour}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="default"
                className="w-full rounded-xl"
                onClick={() =>
                  openLeadModal({
                    title: `Deploy: ${scenario.title}`,
                    source: `Interactive Studio - ${scenario.title}`,
                    defaultNote: `Interested in deploying ${scenario.title} on our cloud.`,
                  })
                }
              >
                <span>Deploy On Your Cloud</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
