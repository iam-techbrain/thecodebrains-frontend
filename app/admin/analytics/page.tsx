"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { RefreshCw } from "lucide-react";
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
import { STATUS_OPTIONS, type LeadRecord, type LeadStatus } from "@/lib/adminTypes";

function AnalyticsContent({ token, email }: { token: string; email: string }) {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to load analytics.");
        return;
      }
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch {
      setError("Network error while loading analytics.");
    } finally {
      setLoading(false);
    }
  }, [token, email]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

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

  const topicBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    leads.forEach((l) => {
      const raw = l.plan || l.source || "General Inquiry";
      raw.split(",").forEach((part) => {
        const key = part.trim() || "General Inquiry";
        map.set(key, (map.get(key) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [leads]);

  const countryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    leads.forEach((l) => {
      const key = l.country || "Unknown";
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  }, [leads]);

  const statusBreakdown = useMemo(() => {
    return STATUS_OPTIONS.map((opt) => ({
      ...opt,
      count: leads.filter((l) => ((l.status || "new") as LeadStatus) === opt.value).length,
    }));
  }, [leads]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">Analytics</h2>
          <p className="text-xs text-slate-500">
            Lead velocity, follow-up funnel, requested services, and regional reach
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">7-Day Lead Volume</CardTitle>
              <CardDescription className="text-xs">
                Daily submissions over the last 7 days
              </CardDescription>
            </div>
            <Badge variant="subtle" className="text-[11px]">
              {leads.length} Total
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="flex h-52 items-end justify-between gap-2 pt-2">
              {dailyChartData.map((day) => {
                const heightPct = Math.round((day.count / maxDailyCount) * 100);
                return (
                  <div key={day.key} className="group flex flex-1 flex-col items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-700">{day.count}</span>
                    <div className="flex h-36 w-full items-end justify-center rounded-lg bg-slate-100/80 p-1">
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

        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Follow-up Funnel</CardTitle>
            <CardDescription className="text-xs">
              Leads grouped by current status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {statusBreakdown.map((item) => {
              const pct = Math.round((item.count / Math.max(leads.length, 1)) * 100);
              return (
                <div key={item.value} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-slate-700">
                      <span className={`h-2 w-2 rounded-full ${item.dotColor}`} />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Top Requested Services</CardTitle>
            <CardDescription className="text-xs">
              Most popular topics selected by clients
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {topicBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400">No topic data yet.</p>
            ) : (
              topicBreakdown.map((item) => {
                const pct = Math.round((item.count / Math.max(leads.length, 1)) * 100);
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-semibold text-slate-700">
                        {item.label}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Leads by Country</CardTitle>
            <CardDescription className="text-xs">
              Geographic distribution of incoming inquiries
            </CardDescription>
          </CardHeader>
          <CardContent>
            {countryBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400">No country data yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {countryBreakdown.map((c) => (
                  <Badge
                    key={c.label}
                    variant="subtle"
                    className="gap-2 px-3 py-1.5 text-xs"
                  >
                    <span>{c.label}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-primary">
                      {c.count}
                    </span>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <AdminShell
      title="Analytics"
      subtitle="Lead trends, service demand, and follow-up performance"
    >
      {({ token, email }) => <AnalyticsContent token={token} email={email} />}
    </AdminShell>
  );
}
