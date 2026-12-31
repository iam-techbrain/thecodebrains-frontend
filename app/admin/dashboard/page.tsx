"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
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
  Users,
  Sparkles,
  LayoutDashboard,
  BarChart3,
  ExternalLink,
  Menu,
  TrendingUp,
  Database,
  CheckCircle2,
  Trash2,
  Send,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Separator,
  Sheet,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";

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
  status?: string | null;
}

type LeadStatus = "new" | "follow_up" | "contacted" | "converted" | "closed";

const STATUS_OPTIONS: { value: LeadStatus; label: string; style: string }[] = [
  {
    value: "new",
    label: "New Lead",
    style: "border-amber-200 bg-amber-50 text-amber-700",
  },
  {
    value: "follow_up",
    label: "Follow-up Taken",
    style: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    value: "contacted",
    label: "Contacted",
    style: "border-blue-200 bg-blue-50 text-primary",
  },
  {
    value: "converted",
    label: "Converted",
    style: "border-emerald-300 bg-emerald-100 text-emerald-800",
  },
  {
    value: "closed",
    label: "Closed",
    style: "border-slate-200 bg-slate-100 text-slate-600",
  },
];

type AdminTab = "overview" | "leads" | "analytics" | "access";

const SESSION_KEY = "tcb_leads_admin_token";
const SESSION_EMAIL_KEY = "tcb_leads_admin_email";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [activeToken, setActiveToken] = useState<string>("");
  const [activeEmail, setActiveEmail] = useState<string>("");
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [emailLogs, setEmailLogs] = useState<
    { id: string; subject: string; message: string; sent_by: string; created_at: string }[]
  >([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [adminUsers, setAdminUsers] = useState<
    { id: string; email: string; name: string; created_at: string }[]
  >([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [savingAdminUser, setSavingAdminUser] = useState(false);

  const fetchAdminUsers = useCallback(async (token: string, email: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.users)) {
        setAdminUsers(data.users);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (authorized && activeToken && activeTab === "access") {
      fetchAdminUsers(activeToken, activeEmail);
    }
  }, [authorized, activeToken, activeEmail, activeTab, fetchAdminUsers]);

  const handleAddAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setSavingAdminUser(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": activeToken,
          "x-admin-email": activeEmail,
        },
        body: JSON.stringify({
          email: newAdminEmail.trim().toLowerCase(),
          name: newAdminName.trim() || "Admin",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to add admin email.");
        return;
      }
      setNewAdminEmail("");
      setNewAdminName("");
      fetchAdminUsers(activeToken, activeEmail);
    } catch {
      setError("Network error while adding admin email.");
    } finally {
      setSavingAdminUser(false);
    }
  };

  const handleRemoveAdminUser = async (email: string) => {
    if (!window.confirm(`Remove "${email}" from admin access?`)) return;
    setError("");
    try {
      const res = await fetch(
        `/api/admin/users?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
          headers: {
            "x-admin-token": activeToken,
            "x-admin-email": activeEmail,
          },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to remove admin email.");
        return;
      }
      setAdminUsers((prev) => prev.filter((u) => u.email !== email));
    } catch {
      setError("Network error while removing admin email.");
    }
  };

  useEffect(() => {
    if (!selectedLead || !activeToken) {
      setEmailLogs([]);
      setEmailFeedback(null);
      return;
    }
    setEmailSubject(`Re: Your Inquiry with The Code Brains`);
    setEmailBody("");
    setEmailFeedback(null);
    setLoadingEmails(true);

    fetch(`/api/admin/email?leadId=${encodeURIComponent(selectedLead.id)}`, {
      headers: {
        "x-admin-token": activeToken,
        "x-admin-email": activeEmail,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.emails)) {
          setEmailLogs(data.emails);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingEmails(false));
  }, [selectedLead, activeToken, activeEmail]);

  const handleSendReplyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    if (!emailSubject.trim() || !emailBody.trim()) {
      setEmailFeedback({ type: "err", text: "Please enter both subject and message." });
      return;
    }

    setSendingEmail(true);
    setEmailFeedback(null);
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": activeToken,
          "x-admin-email": activeEmail,
        },
        body: JSON.stringify({
          leadId: selectedLead.id,
          toEmail: selectedLead.email,
          toName: selectedLead.name,
          subject: emailSubject.trim(),
          message: emailBody.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setEmailFeedback({
          type: "err",
          text: data.error || "Failed to send email via Brevo.",
        });
        return;
      }

      if (data.email) {
        setEmailLogs((prev) => [data.email, ...prev]);
      }
      setEmailBody("");
      setEmailFeedback({
        type: "ok",
        text: `Email sent to ${selectedLead.email} via Brevo!`,
      });

      if (!selectedLead.status || selectedLead.status === "new") {
        setLeads((prev) =>
          prev.map((item) =>
            item.id === selectedLead.id ? { ...item, status: "contacted" } : item
          )
        );
        setSelectedLead((prev) => (prev ? { ...prev, status: "contacted" } : null));
      }
    } catch {
      setEmailFeedback({ type: "err", text: "Network error while sending email." });
    } finally {
      setSendingEmail(false);
    }
  };

  const fetchLeads = useCallback(
    async (token: string, email = "") => {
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
          sessionStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_EMAIL_KEY);
          router.replace("/admin");
          return;
        }
        setAuthorized(true);
        setActiveToken(token);
        setActiveEmail(email);
        setLeads(Array.isArray(data.leads) ? data.leads : []);
      } catch {
        setError("Network error while fetching leads.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    try {
      const savedToken = sessionStorage.getItem(SESSION_KEY);
      const savedEmail = sessionStorage.getItem(SESSION_EMAIL_KEY) || "";
      if (!savedToken) {
        router.replace("/admin");
        return;
      }
      fetchLeads(savedToken, savedEmail);
    } catch {
      router.replace("/admin");
    }
  }, [fetchLeads, router]);

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_EMAIL_KEY);
    router.replace("/admin");
  };

  const handleDeleteLead = async (lead: LeadRecord) => {
    if (!window.confirm(`Delete lead from "${lead.name}" (${lead.email})?`)) {
      return;
    }
    setDeletingId(lead.id);
    setError("");
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(lead.id)}`, {
        method: "DELETE",
        headers: {
          "x-admin-token": activeToken,
          "x-admin-email": activeEmail,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to delete lead.");
        return;
      }
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      if (selectedLead?.id === lead.id) {
        setSelectedLead(null);
      }
    } catch {
      setError("Network error while deleting lead.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    setUpdatingStatusId(lead.id);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": activeToken,
          "x-admin-email": activeEmail,
        },
        body: JSON.stringify({ id: lead.id, status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to update follow-up status.");
        return;
      }
      setLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id ? { ...item, status: nextStatus } : item
        )
      );
      if (selectedLead?.id === lead.id) {
        setSelectedLead((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch {
      setError("Network error while updating status.");
    } finally {
      setUpdatingStatusId(null);
    }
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
      const normalizedStatus = (l.status || "new") as LeadStatus;
      const matchesCountry =
        countryFilter === "all" || (l.country || "") === countryFilter;
      const matchesStatus =
        statusFilter === "all" || normalizedStatus === statusFilter;
      const matchesQuery =
        !q ||
        [l.name, l.email, l.phone, l.company, l.plan, l.country, l.message, l.id]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));
      return matchesCountry && matchesStatus && matchesQuery;
    });
  }, [leads, searchQuery, countryFilter, statusFilter]);

  const todayCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return leads.filter((l) => l.created_at?.startsWith(today)).length;
  }, [leads]);

  const weekCount = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return leads.filter((l) => new Date(l.created_at).getTime() >= cutoff).length;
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

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="text-xs font-medium text-slate-500">Verifying admin session...</p>
      </main>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "leads", label: "All Leads", icon: Users },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "access", label: "Admin Access", icon: ShieldCheck },
  ];

  const SidebarNav = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-white text-slate-700">
      <div>
        {!isMobile && (
          <div className="flex h-16 items-center border-b border-slate-200 px-5">
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src="/images/brand/tcb-logo.png"
                alt="The Code Brains"
                className="h-8 w-auto object-contain"
              />
              <span className="sr-only">The Code Brains</span>
            </Link>
          </div>
        )}

        <div className="px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Admin Console
          </p>
          <nav className="space-y-1">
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
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-blue-50 text-primary"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <Separator className="my-4" />

          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Quick Links
          </p>
          <div className="space-y-1">
            <Link
              href="/"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>Live Website</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/projects"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>Projects Page</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/contact"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>Contact Form</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* White Admin Profile Footer inside Sidebar */}
      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
            SA
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">Super Admin</div>
            <div className="truncate text-[10px] text-slate-500">
              {activeEmail || "afzalalam.afzuu@gmail.com"}
            </div>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="mt-2 w-full justify-center gap-1.5 rounded-lg border-slate-200 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900">
      {/* Fixed Non-Scrolling White Sidebar */}
      <aside className="hidden h-full w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <SidebarNav />
      </aside>

      {/* Mobile Sidebar via shadcn Sheet */}
      <Sheet
        side="left"
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        title="The Code Brains Admin"
        className="p-4"
      >
        <SidebarNav isMobile />
      </Sheet>

      {/* Scrollable Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              className="h-9 w-9 shrink-0 rounded-lg border-slate-200 bg-white text-slate-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-display text-base font-bold text-slate-950 sm:text-lg">
                Leads Admin Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Badge variant="success" className="hidden gap-1.5 px-2.5 py-1 text-[11px] md:inline-flex">
              <Database className="h-3 w-3" />
              <span>D1 Connected</span>
            </Badge>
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
                SA
              </span>
              <span className="text-xs font-semibold text-slate-800">Super Admin</span>
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tabs
                value={activeTab}
                onValueChange={(val) => setActiveTab(val as AdminTab)}
              >
                <TabsList>
                  <TabsTrigger value="overview" className="gap-1.5 text-xs">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>Overview</span>
                  </TabsTrigger>
                  <TabsTrigger value="leads" className="gap-1.5 text-xs">
                    <Users className="h-3.5 w-3.5" />
                    <span>All Leads</span>
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="gap-1.5 text-xs">
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>Analytics</span>
                  </TabsTrigger>
                  <TabsTrigger value="access" className="gap-1.5 text-xs">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin Access</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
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
                  <p className="mt-1 text-[11px] text-slate-400">Stored in D1</p>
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
                    {uniqueCountries.length}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">Global reach</p>
                </CardContent>
              </Card>
            </div>

            {/* Graphs Section */}
            {(activeTab === "overview" || activeTab === "analytics") && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-7">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                      <CardTitle className="text-base">7-Day Lead Trend</CardTitle>
                      <CardDescription className="text-xs">
                        Daily incoming consultation requests
                      </CardDescription>
                    </div>
                    <Badge variant="subtle" className="text-[11px]">
                      Last 7 Days
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="flex h-48 items-end justify-between gap-2 pt-2">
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
                            <span className="text-[10px] font-medium text-slate-500">
                              {day.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-5">
                  <CardHeader>
                    <CardTitle className="text-base">Top Requested Topics</CardTitle>
                    <CardDescription className="text-xs">
                      Breakdown by service &amp; region
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {topicBreakdown.length === 0 ? (
                        <p className="text-xs text-slate-400">No data yet.</p>
                      ) : (
                        topicBreakdown.map((item) => {
                          const pct = Math.round(
                            (item.count / Math.max(leads.length, 1)) * 100
                          );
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
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          By Country
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {countryBreakdown.map((c) => (
                            <Badge key={c.label} variant="subtle" className="gap-1.5 text-[11px]">
                              <span>{c.label}</span>
                              <span className="font-bold text-primary">{c.count}</span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Admin Access Management Tab */}
            {activeTab === "access" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <UserPlus className="h-4 w-4 text-primary" />
                      <span>Authorize New Admin Email</span>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Only emails saved in D1 (`admin_users`) can request an OTP and sign in.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddAdminUser} className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Name
                        </label>
                        <input
                          type="text"
                          value={newAdminName}
                          onChange={(e) => setNewAdminName(e.target.value)}
                          placeholder="Afzal Alam"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          placeholder="admin@thecodebrains.com"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={savingAdminUser}
                        className="w-full gap-1.5 rounded-lg text-xs"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>{savingAdminUser ? "Adding..." : "Add Authorized Email"}</span>
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-7">
                  <CardHeader>
                    <CardTitle className="text-base">Authorized Admin Emails (D1)</CardTitle>
                    <CardDescription className="text-xs">
                      Active emails permitted to log in via Brevo OTP
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2.5">
                      {adminUsers.length === 0 ? (
                        <p className="text-xs text-slate-400">Loading authorized emails...</p>
                      ) : (
                        adminUsers.map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900">{u.name}</div>
                              <div className="truncate text-xs text-slate-600">{u.email}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              {u.email === activeEmail ? (
                                <Badge variant="success" className="text-[10px]">
                                  You
                                </Badge>
                              ) : (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  onClick={() => handleRemoveAdminUser(u.email)}
                                  className="h-8 w-8 rounded-lg border-slate-200 text-red-600 hover:bg-red-50"
                                  aria-label={`Remove ${u.email}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Leads Table */}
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

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:border-primary focus:outline-none"
                      aria-label="Filter by follow-up status"
                    >
                      <option value="all">All Statuses</option>
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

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
                            <th className="px-4 py-3.5">Follow-up Status</th>
                            <th className="px-4 py-3.5">Country</th>
                            <th className="px-4 py-3.5">Date</th>
                            <th className="px-4 py-3.5 text-right">Action</th>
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
                              <td
                                className="px-4 py-3.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {(() => {
                                  const currentStatus = (lead.status || "new") as LeadStatus;
                                  const opt =
                                    STATUS_OPTIONS.find((o) => o.value === currentStatus) ??
                                    STATUS_OPTIONS[0];
                                  return (
                                    <select
                                      value={currentStatus}
                                      disabled={updatingStatusId === lead.id}
                                      onChange={(e) =>
                                        handleStatusChange(lead, e.target.value as LeadStatus)
                                      }
                                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${opt.style}`}
                                      aria-label={`Follow-up status for ${lead.name}`}
                                    >
                                      {STATUS_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value} className="bg-white text-slate-900">
                                          {o.label}
                                        </option>
                                      ))}
                                    </select>
                                  );
                                })()}
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600">
                                {lead.country || "—"}
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500">
                                {formatDate(lead.created_at)}
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  disabled={deletingId === lead.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteLead(lead);
                                  }}
                                  className="h-8 w-8 rounded-lg border-slate-200 text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                  aria-label={`Delete ${lead.name}`}
                                  title="Delete lead"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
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
        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                The Code Brains Admin Console &bull; Managed by{" "}
                <strong className="text-slate-800">Super Admin</strong>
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
          <Card className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border-slate-200 bg-white p-6 shadow-xl">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setSelectedLead(null)}
              className="absolute right-4 top-4 h-8 w-8 rounded-lg"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </Button>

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

            {/* Direct Reply via Brevo */}
            <div className="mt-5 rounded-xl border border-blue-200/80 bg-blue-50/30 p-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <Mail className="h-3.5 w-3.5" />
                <span>Reply to {selectedLead.name} via Brevo</span>
              </h3>
              <form onSubmit={handleSendReplyEmail} className="space-y-3">
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Email subject..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
                <textarea
                  rows={4}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder={`Write your reply to ${selectedLead.email}...`}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
                {emailFeedback && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${
                      emailFeedback.type === "ok"
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {emailFeedback.text}
                  </p>
                )}
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={sendingEmail}
                    className="gap-1.5 rounded-lg text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{sendingEmail ? "Sending..." : "Send Email"}</span>
                  </Button>
                </div>
              </form>
            </div>

            {/* Sent Email History */}
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Sent Email History
              </h3>
              {loadingEmails ? (
                <p className="text-xs text-slate-400">Loading email history...</p>
              ) : emailLogs.length === 0 ? (
                <p className="text-xs text-slate-400">No replies sent to this client yet.</p>
              ) : (
                <div className="space-y-2">
                  {emailLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{log.subject}</span>
                        <span className="text-[10px] text-slate-400">
                          {formatDate(log.created_at)}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-slate-600">{log.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Status:</span>
                <select
                  value={(selectedLead.status || "new") as LeadStatus}
                  disabled={updatingStatusId === selectedLead.id}
                  onChange={(e) =>
                    handleStatusChange(selectedLead, e.target.value as LeadStatus)
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-primary focus:outline-none"
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deletingId === selectedLead.id}
                onClick={() => handleDeleteLead(selectedLead)}
                className="gap-1.5 rounded-lg border-red-200 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{deletingId === selectedLead.id ? "Deleting..." : "Delete Lead"}</span>
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
