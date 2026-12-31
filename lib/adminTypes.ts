export interface LeadRecord {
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

export type LeadStatus = "new" | "follow_up" | "contacted" | "converted" | "closed";

export const STATUS_OPTIONS: {
  value: LeadStatus;
  label: string;
  style: string;
  dotColor: string;
}[] = [
  {
    value: "new",
    label: "New Lead",
    style: "border-amber-200 bg-amber-50 text-amber-700",
    dotColor: "bg-amber-500",
  },
  {
    value: "contacted",
    label: "Contacted",
    style: "border-blue-200 bg-blue-50 text-primary",
    dotColor: "bg-blue-500",
  },
  {
    value: "follow_up",
    label: "Follow-up Taken",
    style: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotColor: "bg-emerald-500",
  },
  {
    value: "converted",
    label: "Converted",
    style: "border-emerald-300 bg-emerald-100 text-emerald-800",
    dotColor: "bg-emerald-600",
  },
  {
    value: "closed",
    label: "Closed",
    style: "border-slate-200 bg-slate-100 text-slate-600",
    dotColor: "bg-slate-400",
  },
];

export type AdminRole = "super_admin" | "admin";

export const SESSION_KEY = "tcb_leads_admin_token";
export const SESSION_EMAIL_KEY = "tcb_leads_admin_email";
export const ADMIN_THEME_KEY = "tcb_admin_theme";

export function formatAdminDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function exportLeadsCsv(rowsToExport: LeadRecord[]): void {
  if (rowsToExport.length === 0) return;
  const headers = [
    "ID",
    "Created At",
    "Name",
    "Email",
    "Phone",
    "Company",
    "Status",
    "Source",
    "Plan",
    "Country",
    "Message",
    "Page URL",
    "Referrer",
    "UTM",
    "Device",
  ];
  const escapeCell = (v: string | null | undefined) =>
    `"${String(v ?? "").replace(/"/g, '""')}"`;

  const rows = rowsToExport.map((l) =>
    [
      l.id,
      l.created_at,
      l.name,
      l.email,
      l.phone,
      l.company,
      l.status || "new",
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
}
