"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Lock,
  RefreshCw,
  Download,
  Search,
  LogOut,
  Mail,
  Phone,
  Building2,
  Globe,
  Calendar,
  X,
  ArrowLeft,
  Users,
  Sparkles,
  LayoutDashboard,
  BarChart3,
  ExternalLink,
  Menu,
  TrendingUp,
  Database,
  CheckCircle2,
} from "lucide-react";
import { Button, Badge, Card } from "@/components/ui";

interface LeadRecord {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  source: string | null;
  plan: string | null;
  country: string | null;
  message: string | null;
  page_url: string | null;
  page_title: string | null;
  referrer: string | null;
  utm_details: string | null;
  device_type: string | null;
}

type AdminTab = "overview" | "leads" | "analytics";

const SESSION_KEY = "tcb_leads_admin_token";
const SESSION_EMAIL_KEY = "tcb_leads_admin_email";

export default function AdminLeadsDashboard() {
  const [emailInput, setEmailInput] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [activeEmail, setActiveEmail] = useState<string>("");
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchLeads = useCallback(async (token: string, email = "") => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        headers: {
          "x-admin-token": token,
          "x-admin-email": email,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (res.status === 401 || res.status === 403) {
          sessionStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_EMAIL_KEY);
          setActiveToken(null);
          setActiveEmail("");
        }
        setError(data.error || "Failed to load leads. Check your email and password.");
        return;
      }
      sessionStorage.setItem(SESSION_KEY, token);
      sessionStorage.setItem(SESSION_EMAIL_KEY, email);
      setActiveToken(token);
      setActiveEmail(email);
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch {
      setError("Network error while fetching leads.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedToken = sessionStorage.getItem(SESSION_KEY);
      const savedEmail = sessionStorage.getItem(SESSION_EMAIL_KEY) || "";
      if (savedToken) {
        fetchLeads(savedToken, savedEmail);
      }
    } catch {
      /* ignore sessionStorage errors */
    }
  }, [fetchLeads]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = emailInput.trim();
    const trimmedToken = tokenInput.trim();
    if (!trimmedEmail || !trimmedToken) {
      setError("Please enter both your admin email and password.");
      return;
    }
    fetchLeads(trimmedToken, trimmedEmail);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_EMAIL_KEY);
    setActiveToken(null);
    setActiveEmail("");
    setLeads([]);
    setEmailInput("");
    setTokenInput("");
    setError("");
  };

  const uniqueCountries = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.country) set.add(l.country);
    });
    return Array.from(set).sort();
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      const matchesCountry =
        countryFilter === "all" || (l.country || "") === countryFilter;
      const matchesQuery =
        !q ||
        [l.name, l.email, l.phone, l.company, l.plan, l.country, l.message, l.id]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));
      return matchesCountry && matchesQuery;
    });
  }, [leads, searchQuery, countryFilter]);

  const todayCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return leads.filter((l) => l.created_at?.startsWith(today)).length;
  }, [leads]);

  const weekCount = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return leads.filter((l) => new Date(l.created_at).getTime() >= cutoff).length;
  }, [leads]);

  // 7-Day Trend Data for Chart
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

  // Topics / Plan Breakdown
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
      .slice(0, 6);
  }, [leads]);

  // Country Breakdown
  const countryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    leads.forEach((l) => {
      const key = l.country || "Unknown";
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [leads]);

  const exportCsv = () => {
    if (filteredLeads.length === 0) return;
    const headers = [
      "ID",
      "Created At",
      "Name",
      "Email",
      "Phone",
      "Company",
      "Source",
      "Plan",
      "Country",
      "Message",
      "Page URL",
      "Referrer",
      "UTM",
      "Device",
    ];
    const escapeCell = (v: string | null) =>
      `"${String(v ?? "").replace(/"/g, '""')}"`;

    const rows = filteredLeads.map((l) =>
      [
        l.id,
        l.created_at,
        l.name,
        l.email,
        l.phone,
        l.company,
        l.source,
        l.plan,
        l.country,
        l.message,
        l.page_url,
        l.referrer,
        l.utm_details,
        l.device_type,
      ]
        .map(escapeCell)
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tcb-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return iso;
    }
  };

  if (!activeToken) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <Card className="w-full max-w-md rounded-2xl border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-primary">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-slate-900">
                  TCB Admin Console
                </h1>
                <p className="text-xs text-slate-500">
                  Cloudflare D1 Protected Portal
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your admin email"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-token"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Admin Password
              </label>
              <input
                id="admin-token"
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Enter your admin password"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" disabled={loading} className="w-full rounded-lg">
              {loading ? "Verifying..." : "Sign In to Dashboard"}
            </Button>
          </form>
        </Card>
      </main>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "leads", label: "All Leads", icon: Users },
    { id: "analytics", label: "Analytics & Graphs", icon: BarChart3 },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-slate-950 text-slate-200">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/icon.png"
              alt="The Code Brains"
              className="h-8 w-8 rounded-full object-contain"
            />
            <div>
              <div className="font-display text-sm font-bold text-white">
                The Code Brains
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-blue-400">
                Admin Dashboard
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-3 py-5">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="px-3 pt-6 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Quick Links
          </div>
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
          >
            <span>Live Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/contact"
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
          >
            <span>Contact Form</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </nav>
      </div>

      {/* Admin Profile Card at Bottom */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
            AA
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-white">Afzal Alam</div>
            <div className="truncate text-[10px] text-slate-400">
              {activeEmail || "afzalalam.afzuu@gmail.com"}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-950/50 hover:text-red-300 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area (Header + Body + Footer) */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-slate-950 sm:text-lg">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Welcome back, <span className="font-semibold text-slate-800">Afzal Alam</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 md:inline-flex">
              <Database className="h-3 w-3" />
              <span>D1 Live</span>
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fetchLeads(activeToken, activeEmail)}
              disabled={loading}
              className="gap-1.5 rounded-lg bg-white text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={exportCsv}
              disabled={filteredLeads.length === 0}
              className="gap-1.5 rounded-lg bg-white text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                AA
              </span>
              <span className="text-xs font-semibold text-slate-800">Afzal Alam</span>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Card className="rounded-2xl border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Total Leads</span>
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">
                  {leads.length}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">Stored in D1</div>
              </Card>

              <Card className="rounded-2xl border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Today&apos;s Leads</span>
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 font-display text-3xl font-extrabold text-emerald-600">
                  {todayCount}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">Last 24 hours</div>
              </Card>

              <Card className="rounded-2xl border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Last 7 Days</span>
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                </div>
                <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">
                  {weekCount}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">Weekly inquiries</div>
              </Card>

              <Card className="rounded-2xl border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Countries</span>
                  <Globe className="h-4 w-4 text-primary" />
                </div>
                <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">
                  {uniqueCountries.length}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">Global reach</div>
              </Card>
            </div>

            {/* Graphs Section (Shown on Overview & Analytics) */}
            {(activeTab === "overview" || activeTab === "analytics") && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* 7-Day Bar Chart */}
                <Card className="rounded-2xl border-slate-200 bg-white p-6 lg:col-span-7">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-950">
                        7-Day Lead Trend
                      </h2>
                      <p className="text-xs text-slate-500">
                        Daily incoming consultation requests
                      </p>
                    </div>
                    <Badge variant="subtle" className="text-[11px]">
                      Last 7 Days
                    </Badge>
                  </div>

                  <div className="flex h-48 items-end justify-between gap-2 pt-4">
                    {dailyChartData.map((day) => {
                      const heightPct = Math.round((day.count / maxDailyCount) * 100);
                      return (
                        <div
                          key={day.key}
                          className="group flex flex-1 flex-col items-center gap-2"
                        >
                          <span className="text-[11px] font-bold text-slate-700">
                            {day.count}
                          </span>
                          <div className="flex h-32 w-full items-end justify-center rounded-lg bg-slate-100/80 p-1">
                            <div
                              style={{ height: `${Math.max(heightPct, day.count > 0 ? 12 : 4)}%` }}
                              className={`w-full rounded-md transition-all duration-300 ${
                                day.count > 0
                                  ? "bg-primary group-hover:bg-blue-700"
                                  : "bg-slate-200"
                              }`}
                            />
                          </div>
                          <span className="text-[10px] font-medium text-slate-500">
                            {day.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                {/* Topics & Country Breakdown */}
                <Card className="rounded-2xl border-slate-200 bg-white p-6 lg:col-span-5">
                  <h2 className="font-display text-base font-bold text-slate-950">
                    Top Requested Topics
                  </h2>
                  <p className="mb-4 text-xs text-slate-500">
                    Breakdown by service &amp; region
                  </p>

                  <div className="space-y-3">
                    {topicBreakdown.length === 0 ? (
                      <p className="text-xs text-slate-400">No data yet.</p>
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
                  </div>

                  {countryBreakdown.length > 0 && (
                    <div className="mt-6 border-t border-slate-100 pt-4">
                      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                        By Country
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {countryBreakdown.map((c) => (
                          <span
                            key={c.label}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                          >
                            <span>{c.label}</span>
                            <span className="rounded-full bg-white px-1.5 text-[10px] font-bold text-primary">
                              {c.count}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* Leads Table Section (Shown on Overview & All Leads) */}
            {(activeTab === "overview" || activeTab === "leads") && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative w-full max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name, email, phone, company, or message..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <select
                    value={countryFilter}
                    onChange={(e) => setCountryFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:border-primary focus:outline-none"
                    aria-label="Filter by country"
                  >
                    <option value="all">All Countries ({leads.length})</option>
                    {uniqueCountries.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>

                <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white">
                  {filteredLeads.length === 0 ? (
                    <div className="px-6 py-16 text-center text-sm text-slate-500">
                      {loading ? "Loading leads..." : "No leads found."}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-3.5">Lead</th>
                            <th className="px-4 py-3.5">Contact</th>
                            <th className="px-4 py-3.5">Topics / Plan</th>
                            <th className="px-4 py-3.5">Country</th>
                            <th className="px-4 py-3.5">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredLeads.map((lead) => (
                            <tr
                              key={lead.id}
                              onClick={() => setSelectedLead(lead)}
                              className="cursor-pointer transition-colors hover:bg-blue-50/40"
                            >
                              <td className="px-4 py-3.5">
                                <div className="font-semibold text-slate-900">{lead.name}</div>
                                <div className="text-xs text-slate-500">
                                  {lead.company || "Website Inquiry"}
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="text-xs font-medium text-slate-800">{lead.email}</div>
                                <div className="text-xs text-slate-500">{lead.phone || "—"}</div>
                              </td>
                              <td className="px-4 py-3.5">
                                <Badge variant="subtle" className="max-w-[220px] truncate text-[11px]">
                                  {lead.plan || lead.source || "General"}
                                </Badge>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600">
                                {lead.country || "—"}
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500">
                                {formatDate(lead.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>
            )}
          </div>
        </main>

        {/* Admin Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                The Code Brains Admin Console &bull; Managed by{" "}
                <strong className="text-slate-800">Afzal Alam</strong>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-slate-900">
                Website
              </Link>
              <Link href="/projects" className="hover:text-slate-900">
                Projects
              </Link>
              <Link href="/contact" className="hover:text-slate-900">
                Contact
              </Link>
            </div>
          </div>
        </footer>
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setSelectedLead(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-8">
              <Badge variant="subtle" className="mb-2 font-mono text-[10px]">
                {selectedLead.id}
              </Badge>
              <h2 className="font-display text-xl font-bold text-slate-950">
                {selectedLead.name}
              </h2>
              <p className="text-xs text-slate-500">
                {selectedLead.company || "Website Inquiry"} &bull; {formatDate(selectedLead.created_at)}
              </p>
            </div>

            <div className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="h-3.5 w-3.5 text-primary" />
                <a href={`mailto:${selectedLead.email}`} className="font-medium hover:underline">
                  {selectedLead.email}
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="h-3.5 w-3.5 text-primary" />
                <span>{selectedLead.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                <span>{selectedLead.plan || selectedLead.source || "General Inquiry"}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>{selectedLead.country || "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>Source: {selectedLead.page_url || "—"}</span>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Message
              </h3>
              <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 font-sans text-xs leading-relaxed text-slate-800">
                {selectedLead.message || "No message provided."}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
