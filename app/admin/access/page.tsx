"use client";

import { useState } from "react";
import { UserPlus, Trash2, ShieldCheck } from "lucide-react";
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
import { formatAdminDate } from "@/lib/adminTypes";
import { useCachedAdminUsers } from "@/lib/useAdminCache";

function AdminAccessContent({ token, email }: { token: string; email: string }) {
  const { users: adminUsers, setUsers, isFetching, error, setError, refresh } =
    useCachedAdminUsers(token, email);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
          "x-admin-email": email,
        },
        body: JSON.stringify({
          email: newEmail.trim().toLowerCase(),
          name: newName.trim() || "Admin",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to add admin email.");
        return;
      }
      setNewEmail("");
      setNewName("");
      refresh();
    } catch {
      setError("Network error while adding admin email.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveUser = async (targetEmail: string) => {
    if (!window.confirm(`Remove "${targetEmail}" from admin access?`)) return;
    setError("");
    try {
      const res = await fetch(
        `/api/admin/users?email=${encodeURIComponent(targetEmail)}`,
        {
          method: "DELETE",
          headers: { "x-admin-token": token, "x-admin-email": email },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to remove admin email.");
        return;
      }
      setUsers((prev) => prev.filter((u) => u.email !== targetEmail));
    } catch {
      setError("Network error while removing admin email.");
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserPlus className="h-4 w-4 text-primary" />
              <span>Authorize New Admin</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Added emails can immediately log in using OTP and receive lead alerts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddUser} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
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
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="team@thecodebrains.com"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={saving}
                className="w-full gap-1.5 rounded-lg text-xs"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>{saving ? "Adding..." : "Add Authorized Email"}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Authorized Team Emails</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Active accounts permitted to access this admin console
            </CardDescription>
          </CardHeader>
          <CardContent>
            {adminUsers.length === 0 ? (
              <p className="py-6 text-xs text-slate-400">
                {isFetching ? "Syncing authorized emails..." : "No admin emails found."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">{u.name}</div>
                      <div className="truncate text-xs text-slate-600">{u.email}</div>
                      <div className="text-[10px] text-slate-400">
                        Added {formatAdminDate(u.created_at)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {u.email === email ? (
                        <Badge variant="success" className="text-[10px]">
                          You
                        </Badge>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => handleRemoveUser(u.email)}
                          className="h-8 w-8 rounded-lg border-slate-200 text-red-600 hover:bg-red-50"
                          aria-label={`Remove ${u.email}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminAccessPage() {
  return (
    <AdminShell
      title="Admin Access"
      subtitle="Control who can sign in and receive client notifications"
    >
      {({ token, email }) => <AdminAccessContent token={token} email={email} />}
    </AdminShell>
  );
}
