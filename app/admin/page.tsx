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
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);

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

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((l) =>
      [l.name, l.email, l.phone, l.company, l.plan, l.country, l.message, l.id]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [leads, searchQuery]);

  const todayCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return leads.filter((l) => l.created_at?.startsWith(today)).length;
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
                  TCB Leads Dashboard
                </h1>
                <p className="text-xs text-slate-500">
                  Cloudflare D1 Protected View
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
                placeholder="afzal@gmail.com"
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

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg"
            >
              {loading ? "Verifying..." : "Unlock Leads Dashboard"}
            </Button>
          </form>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-950"
              title="Back to website"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-950">
                TCB Leads Dashboard
              </h1>
              <p className="text-xs text-slate-500">
                Live submissions stored in Cloudflare D1 (`the-code-brains-tcb`)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fetchLeads(activeToken, activeEmail)}
              disabled={loading}
              className="gap-1.5 rounded-lg bg-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={exportCsv}
              disabled={filteredLeads.length === 0}
              className="gap-1.5 rounded-lg bg-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5 rounded-lg bg-white text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Lock</span>
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="rounded-xl border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Leads (Recent 100)</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">
              {leads.length}
            </div>
          </Card>
          <Card className="rounded-xl border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Today&apos;s Leads</span>
              <Sparkles className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-emerald-600">
              {todayCount}
            </div>
          </Card>
          <Card className="rounded-xl border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Showing Results</span>
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-slate-950">
              {filteredLeads.length}
            </div>
          </Card>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, company, or message..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        {/* Leads Table */}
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
    </main>
  );
}
