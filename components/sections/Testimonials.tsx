"use client";

import { Sparkles } from "lucide-react";
import { Card, Badge } from "@/components/ui";

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative overflow-hidden border-t border-slate-200/80 bg-slate-50/70 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="subtle" className="mb-4">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Verified Client Outcomes</span>
          </Badge>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.01em] text-slate-950 sm:text-3xl lg:text-[2.5rem]">
            Real impact from our{" "}
            <span className="text-primary">
              custom AI agents
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            How growing teams remove manual bottlenecks and automate daily operations with TCB.
          </p>
        </div>

        {/* Authentic Metrics Strip */}
        <Card className="mt-10 grid grid-cols-2 gap-4 rounded-3xl border-white/90 bg-white/85 p-5 shadow-[0_14px_40px_-18px_rgba(15,23,42,0.10)] backdrop-blur-md sm:mt-12 sm:grid-cols-4 sm:p-6">
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">7+</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Client Projects Delivered</div>
          </div>
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold text-primary sm:text-3xl">11+</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Live Automation Setups</div>
          </div>
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">100%</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Client Code &amp; IP Ownership</div>
          </div>
          <div className="text-center">
            <div className="font-display text-2xl font-extrabold text-primary sm:text-3xl">24/7</div>
            <div className="mt-1 text-xs font-medium text-slate-500">Autonomous Agent Uptime</div>
          </div>
        </Card>
      </div>
    </section>
  );
}
