"use client";

import { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  Building2,
  Globe,
  Calendar,
  X,
  Trash2,
  Send,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import {
  formatAdminDate,
  STATUS_OPTIONS,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/adminTypes";

interface LeadDetailModalProps {
  lead: LeadRecord | null;
  token: string;
  email: string;
  canSendEmail?: boolean;
  onClose: () => void;
  onStatusUpdated: (leadId: string, status: LeadStatus) => void;
  onLeadDeleted: (leadId: string) => void;
}

export default function LeadDetailModal({
  lead,
  token,
  email,
  canSendEmail = true,
  onClose,
  onStatusUpdated,
  onLeadDeleted,
}: LeadDetailModalProps) {
  const [emailLogs, setEmailLogs] = useState<
    { id: string; subject: string; message: string; sent_by: string; created_at: string }[]
  >([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!lead || !token) {
      setEmailLogs([]);
      setFeedback(null);
      return;
    }
    setEmailSubject("Re: Your Inquiry with The Code Brains");
    setEmailBody("");
    setFeedback(null);
    setLoadingEmails(true);

    fetch(`/api/admin/email?leadId=${encodeURIComponent(lead.id)}`, {
      headers: {
        "x-admin-token": token,
        "x-admin-email": email,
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
  }, [lead, token, email]);

  if (!lead) return null;

  const handleStatusChange = async (nextStatus: LeadStatus) => {
    setUpdatingStatus(true);
    setFeedback(null);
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
        setFeedback({ type: "err", text: data.error || "Failed to update status." });
        return;
      }
      onStatusUpdated(lead.id, nextStatus);
    } catch {
      setFeedback({ type: "err", text: "Network error while updating status." });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete lead from "${lead.name}" (${lead.email})?`)) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(lead.id)}`, {
        method: "DELETE",
        headers: {
          "x-admin-token": token,
          "x-admin-email": email,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setFeedback({ type: "err", text: data.error || "Failed to delete lead." });
        return;
      }
      onLeadDeleted(lead.id);
      onClose();
    } catch {
      setFeedback({ type: "err", text: "Network error while deleting lead." });
    } finally {
      setDeleting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSubject.trim() || !emailBody.trim()) {
      setFeedback({ type: "err", text: "Please enter both subject and message." });
      return;
    }

    setSendingEmail(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
          "x-admin-email": email,
        },
        body: JSON.stringify({
          leadId: lead.id,
          toEmail: lead.email,
          toName: lead.name,
          subject: emailSubject.trim(),
          message: emailBody.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setFeedback({ type: "err", text: data.error || "Failed to send email." });
        return;
      }
      if (data.email) {
        setEmailLogs((prev) => [data.email, ...prev]);
      }
      setEmailBody("");
      setFeedback({ type: "ok", text: `Email sent to ${lead.email}!` });
      if (!lead.status || lead.status === "new") {
        onStatusUpdated(lead.id, "contacted");
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while sending email." });
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <Card className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border-slate-200 bg-white p-6 shadow-xl">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onClose}
          className="absolute right-4 top-4 h-8 w-8 rounded-lg"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Button>

        <div className="pr-8">
          <Badge variant="subtle" className="mb-2 font-mono text-[10px]">
            {lead.id}
          </Badge>
          <h2 className="font-display text-xl font-bold text-slate-950">{lead.name}</h2>
          <p className="text-xs text-slate-500">
            {lead.company || "Website Inquiry"} &bull; {formatAdminDate(lead.created_at)}
          </p>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <Mail className="h-3.5 w-3.5 text-primary" />
            <a href={`mailto:${lead.email}`} className="font-medium hover:underline">
              {lead.email}
            </a>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Phone className="h-3.5 w-3.5 text-primary" />
            <span>{lead.phone || "—"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Building2 className="h-3.5 w-3.5 text-primary" />
            <span>{lead.plan || lead.source || "General Inquiry"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Globe className="h-3.5 w-3.5 text-primary" />
            <span>{lead.country || "—"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            <span>Source: {lead.page_url || "—"}</span>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Client Message
          </h3>
          <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 font-sans text-xs leading-relaxed text-slate-800">
            {lead.message || "No message provided."}
          </pre>
        </div>

        {/* Direct Reply */}
        <div className="mt-5 rounded-xl border border-blue-200/80 bg-blue-50/30 p-4">
          <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Mail className="h-3.5 w-3.5" />
            <span>Reply to {lead.name}</span>
          </h3>
          {!canSendEmail ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">
              Only Super Admins can send emails to clients. Contact your Super Admin to request access.
            </p>
          ) : (
            <form onSubmit={handleSendReply} className="space-y-3">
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
                placeholder={`Write your reply to ${lead.email}...`}
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              {feedback && (
                <p
                  className={`rounded-lg px-3 py-2 text-xs font-medium ${
                    feedback.type === "ok"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.text}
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
          )}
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
                      {formatAdminDate(log.created_at)}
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
              value={(lead.status || "new") as LeadStatus}
              disabled={updatingStatus}
              onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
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
            disabled={deleting}
            onClick={handleDelete}
            className="gap-1.5 rounded-lg border-red-200 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{deleting ? "Deleting..." : "Delete Lead"}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
