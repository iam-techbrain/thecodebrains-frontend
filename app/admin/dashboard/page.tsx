"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Users,
  Sparkles,
  TrendingUp,
  Globe,
  ArrowRight,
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
  type LeadRecord,
  type LeadStatus,
} from "@/lib/adminTypes";

function OverviewContent({ token, email }: { token: string; email: string }) {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to load leads.");
        return;
      }
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch {
      setError("Network error while loading leads.");
    } finally {
      setLoading(false);
    }
  }, [token, email]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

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

  const recentLeads = leads.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">Overview</h2>
          <p className="text-xs text-slate-500">
            Real-time snapshot of client inquiries and follow-ups
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadLeads}
          disabled={loading}
          className="gap-1.5 rounded-lg bg-white text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="rounded-2xl border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold">Total Leads</CardDescription>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold text-slate-950">
              {leads.length}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Stored in database</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold">Today&apos;s Leads</CardDescription>
            <Sparkles className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold text-emerald-600">
              {todayCount}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold">Last 7 Days</CardDescription>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold text-slate-950">
              {weekCount}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Weekly inquiries</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold">Countries</CardDescription>
            <Globe className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-extrabold text-slate-950">
              {uniqueCountries}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Global reach</p>
          </CardContent>
        </Card>
      </div>

      {/* 7-Day Chart + Recent Leads */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">7-Day Lead Trend</CardTitle>
              <CardDescription className="text-xs">
                Daily incoming inquiries
              </CardDescription>
            </div>
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Full Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end justify-between gap-2 pt-2">
              {dailyChartData.map((day) => {
                const heightPct = Math.round((day.count / maxDailyCount) * 100);
                return (
                  <div key={day.key} className="group flex flex-1 flex-col items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-700">{day.count}</span>
                    <div className="flex h-32 w-full items-end justify-center rounded-lg bg-slate-100/80 p-1">
                      <div
                        style={{
                          height: `${Math.max(heightPct, day.count > 0 ? 14 : 4)}%`,
                        }}
                        className={`w-full rounded-md transition-all duration-300 ${
                          day.count > 0
                            ? "bg-primary group-hover:bg-blue-700"
                            : "bg-slate-200"
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Recent Client Leads</CardTitle>
              <CardDescription className="text-xs">
                Click any lead to reply or update status
              </CardDescription>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentLeads.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                {loading ? "Loading recent leads..." : "No leads received yet."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentLeads.map((lead) => {
                  const statusObj =
                    STATUS_OPTIONS.find((s) => s.value === (lead.status || "new")) ??
                    STATUS_OPTIONS[0];
                  return (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => setSelectedLead(lead)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-blue-200 hover:bg-blue-50/40 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {lead.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {lead.email} &bull; {formatAdminDate(lead.created_at)}
                        </div>
                      </div>
                      <Badge
                        variant="subtle"
                        className={`shrink-0 border text-[10px] ${statusObj.style}`}
                      >
                        {statusObj.label}
                      </Badge>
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
        onClose={() => setSelectedLead(null)}
        onStatusUpdated={(id, nextStatus: LeadStatus) => {
          setLeads((prev) =>
            prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
          );
          setSelectedLead((prev) => (prev && prev.id === id ? { ...prev, status: nextStatus } : prev));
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
    <AdminShell
      title="Overview"
      subtitle="Welcome back, Afzal Alam"
    >
      {({ token, email }) => <OverviewContent token={token} email={email} />}
    </AdminShell>
  );
}
