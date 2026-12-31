"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Users,
  Sparkles,
  TrendingUp,
  Globe,
  ArrowRight,
  Mail,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import AdminShell from "@/components/admin/AdminShell";
import LeadDetailModal from "@/components/admin/LeadDetailModal";
import {
  formatAdminDate,
  STATUS_OPTIONS,
  type AdminRole,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/adminTypes";
import { useCachedLeads } from "@/lib/useAdminCache";

function OverviewContent({
  token,
  email,
  role,
}: {
  token: string;
  email: string;
  role: AdminRole;
}) {
  const { leads, setLeads, isFetching, error, refresh } = useCachedLeads(token, email);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);

  const todayCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return leads.filter((l) => l.created_at?.startsWith(today)).length;
  }, [leads]);

  const weekCount = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return leads.filter((l) => new Date(l.created_at).getTime() >= cutoff).length;
  }, [leads]);

  const uniqueCountries = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.country) set.add(l.country);
    });
    return set.size;
  }, [leads]);

  const statusCounts = useMemo(() => {
    return STATUS_OPTIONS.filter((s) => s.value !== "closed").map((opt) => ({
      ...opt,
      count: leads.filter((l) => ((l.status || "new") as LeadStatus) === opt.value).length,
    }));
  }, [leads]);

  const dailyChartData = useMemo(() => {
    const days: { key: string; label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
      const count = leads.filter((l) => l.created_at?.startsWith(key)).length;
      days.push({ key, label, count });
    }
    return days;
  }, [leads]);

  const maxDailyCount = Math.max(...dailyChartData.map((d) => d.count), 1);

  // Build smooth SVG polyline/area coordinates
  const svgPoints = useMemo(() => {
    const width = 560;
    const height = 140;
    const padX = 24;
    const padY = 18;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const coords = dailyChartData.map((d, idx) => {
      const x = padX + (idx / Math.max(dailyChartData.length - 1, 1)) * usableW;
      const y = height - padY - (d.count / maxDailyCount) * usableH;
      return { x, y, ...d };
    });

    const linePath = coords
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

    return { width, height, padY, coords, linePath, areaPath };
  }, [dailyChartData, maxDailyCount]);

  const recentLeads = leads.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Action Strip (no duplicate page title) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {statusCounts.map((s) => (
            <Link
              key={s.value}
              href="/admin/leads"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-primary/40 hover:text-slate-950"
            >
              <span className={`h-2 w-2 rounded-full ${s.dotColor}`} />
              <span>{s.label}</span>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-900">
                {s.count}
              </span>
            </Link>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={isFetching}
          className="gap-1.5 rounded-lg bg-white text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          <span>{isFetching ? "Syncing..." : "Sync Now"}</span>
        </Button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold text-slate-500">
              Total Leads
            </CardDescription>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-primary">
              <Users className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold tracking-tight text-slate-950">
              {leads.length}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">All client inquiries</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold text-slate-500">
              Today&apos;s Leads
            </CardDescription>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Sparkles className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold tracking-tight text-emerald-600">
              {todayCount}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Received today</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold text-slate-500">
              Last 7 Days
            </CardDescription>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-primary">
              <TrendingUp className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold tracking-tight text-slate-950">
              {weekCount}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Weekly inquiries</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold text-slate-500">
              Countries
            </CardDescription>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Globe className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold tracking-tight text-slate-950">
              {uniqueCountries}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Active regions</p>
          </CardContent>
        </Card>
      </div>

      {/* Sleek SVG Area Trend Chart + Recent Leads */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-slate-200 bg-white shadow-2xs lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-base">7-Day Lead Trend</CardTitle>
              <CardDescription className="text-xs">
                Daily consultation volume across the last 7 days
              </CardDescription>
            </div>
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <span>Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="pt-2">
            <svg
              viewBox={`0 0 ${svgPoints.width} ${svgPoints.height}`}
              className="h-44 w-full overflow-visible"
              aria-label="7-Day Lead Trend Chart"
            >
              <defs>
                <linearGradient id="tcbAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y =
                  svgPoints.height -
                  svgPoints.padY -
                  ratio * (svgPoints.height - svgPoints.padY * 2);
                return (
                  <line
                    key={ratio}
                    x1={24}
                    x2={svgPoints.width - 24}
                    y1={y}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                );
              })}

              <path d={svgPoints.areaPath} fill="url(#tcbAreaGrad)" />
              <path
                d={svgPoints.linePath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {svgPoints.coords.map((pt) => (
                <g key={pt.key}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    fill="#ffffff"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className="fill-slate-700 text-[10px] font-bold"
                  >
                    {pt.count}
                  </text>
                </g>
              ))}
            </svg>

            <div className="mt-1 flex items-center justify-between px-3 text-[11px] font-medium text-slate-500">
              {dailyChartData.map((d) => (
                <span key={d.key}>{d.label}</span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white shadow-2xs lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">Recent Client Leads</CardTitle>
              <CardDescription className="text-xs">
                Click any card to reply via email
              </CardDescription>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <span>All Leads</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentLeads.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                {isFetching ? "Syncing leads..." : "No leads received yet."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentLeads.map((lead) => {
                  const statusObj =
                    STATUS_OPTIONS.find((s) => s.value === (lead.status || "new")) ??
                    STATUS_OPTIONS[0];
                  const initials = lead.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => setSelectedLead(lead)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-all hover:border-primary/40 hover:bg-blue-50/30 cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                          {initials || "CL"}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-slate-900">
                            {lead.name}
                          </div>
                          <div className="flex items-center gap-1.5 truncate text-[11px] text-slate-500">
                            <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                            <span className="truncate">{lead.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <Badge
                          variant="subtle"
                          className={`border text-[10px] ${statusObj.style}`}
                        >
                          {statusObj.label}
                        </Badge>
                        <span className="text-[10px] text-slate-400">
                          {formatAdminDate(lead.created_at)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <LeadDetailModal
        lead={selectedLead}
        token={token}
        email={email}
        canSendEmail={role === "super_admin"}
        onClose={() => setSelectedLead(null)}
        onStatusUpdated={(id, nextStatus: LeadStatus) => {
          setLeads((prev) =>
            prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
          );
          setSelectedLead((prev) =>
            prev && prev.id === id ? { ...prev, status: nextStatus } : prev
          );
        }}
        onLeadDeleted={(id) => {
          setLeads((prev) => prev.filter((l) => l.id !== id));
        }}
      />
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <AdminShell title="Overview" subtitle="Welcome back">
      {({ token, email, role }) => (
        <OverviewContent token={token} email={email} role={role} />
      )}
    </AdminShell>
  );
}
