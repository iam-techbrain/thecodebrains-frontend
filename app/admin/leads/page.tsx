"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  RefreshCw,
  Download,
  Search,
  Trash2,
  LayoutGrid,
  List,
  Mail,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import AdminShell from "@/components/admin/AdminShell";
import LeadDetailModal from "@/components/admin/LeadDetailModal";
import {
  exportLeadsCsv,
  formatAdminDate,
  STATUS_OPTIONS,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/adminTypes";

function LeadsContent({ token, email }: { token: string; email: string }) {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("list");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const handleStatusChange = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    setUpdatingStatusId(lead.id);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
          "x-admin-email": email,
        },
        body: JSON.stringify({ id: lead.id, status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to update status.");
        return;
      }
      setLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id ? { ...item, status: nextStatus } : item
        )
      );
    } catch {
      setError("Network error while updating status.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDeleteLead = async (lead: LeadRecord) => {
    if (!window.confirm(`Delete lead from "${lead.name}" (${lead.email})?`)) return;
    setDeletingId(lead.id);
    setError("");
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(lead.id)}`, {
        method: "DELETE",
        headers: { "x-admin-token": token, "x-admin-email": email },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to delete lead.");
        return;
      }
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
    } catch {
      setError("Network error while deleting lead.");
    } finally {
      setDeletingId(null);
    }
  };

  const kanbanStatuses = STATUS_OPTIONS.filter((s) => s.value !== "closed");

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">
            All Leads ({filteredLeads.length})
          </h2>
          <p className="text-xs text-slate-500">
            Switch between Table List and Kanban Board, filter leads, or reply via email
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "kanban"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => exportLeadsCsv(filteredLeads)}
            disabled={filteredLeads.length === 0}
            className="gap-1.5 rounded-lg bg-white text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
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
            aria-label="Filter by status"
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

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {/* List View vs Kanban View */}
      {viewMode === "list" ? (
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
                  {filteredLeads.map((lead) => {
                    const currentStatus = (lead.status || "new") as LeadStatus;
                    const opt =
                      STATUS_OPTIONS.find((o) => o.value === currentStatus) ??
                      STATUS_OPTIONS[0];
                    return (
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
                          <Badge variant="subtle" className="max-w-[200px] truncate text-[11px]">
                            {lead.plan || lead.source || "General"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={currentStatus}
                            disabled={updatingStatusId === lead.id}
                            onChange={(e) =>
                              handleStatusChange(lead, e.target.value as LeadStatus)
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${opt.style}`}
                            aria-label={`Status for ${lead.name}`}
                          >
                            {STATUS_OPTIONS.map((o) => (
                              <option
                                key={o.value}
                                value={o.value}
                                className="bg-white text-slate-900"
                              >
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {lead.country || "—"}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500">
                          {formatAdminDate(lead.created_at)}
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
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {kanbanStatuses.map((col) => {
            const colLeads = filteredLeads.filter(
              (l) => ((l.status || "new") as LeadStatus) === col.value
            );
            return (
              <div
                key={col.value}
                className="flex flex-col rounded-2xl border border-slate-200 bg-slate-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dotColor}`} />
                    <span className="text-xs font-bold text-slate-900">{col.label}</span>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {colLeads.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colLeads.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-[11px] text-slate-400">
                      No leads
                    </div>
                  ) : (
                    colLeads.map((lead) => (
                      <Card
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className="cursor-pointer rounded-xl border-slate-200 bg-white p-3.5 shadow-2xs transition-all hover:border-primary/50 hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold text-slate-400">
                            {lead.id.slice(0, 12)}
                          </span>
                          <Mail className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <div className="mt-1.5 text-xs font-bold text-slate-950">
                          {lead.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {lead.company || lead.email}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                          <span className="truncate">{lead.country || "Global"}</span>
                          <span>{formatAdminDate(lead.created_at)}</span>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <LeadDetailModal
        lead={selectedLead}
        token={token}
        email={email}
        onClose={() => setSelectedLead(null)}
        onStatusUpdated={(id, nextStatus) => {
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

export default function AdminLeadsPage() {
  return (
    <AdminShell
      title="All Leads"
      subtitle="Manage client inquiries, follow-ups, and email replies"
    >
      {({ token, email }) => <LeadsContent token={token} email={email} />}
    </AdminShell>
  );
}
