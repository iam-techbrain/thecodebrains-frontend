"use client";

import { useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  Trash2,
  ShieldCheck,
  Crown,
  Pencil,
  Check,
  X,
  Lock,
  Settings,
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
import {
  formatAdminDate,
  SESSION_EMAIL_KEY,
  SESSION_KEY,
  type AdminRole,
} from "@/lib/adminTypes";
import { useCachedAdminUsers, type AdminUserRecord } from "@/lib/useAdminCache";

function AdminAccessContent({
  token,
  email,
  role,
}: {
  token: string;
  email: string;
  role: AdminRole;
}) {
  const {
    users: adminUsers,
    setUsers,
    isFetching,
    error,
    setError,
    refresh,
  } = useCachedAdminUsers(token, email);

  const isSuperAdmin = role === "super_admin";

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<AdminRole>("admin");
  const [saving, setSaving] = useState(false);

  // Edit user state (Super Admin only)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<AdminRole>("admin");
  const [updating, setUpdating] = useState(false);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !isSuperAdmin) return;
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
          role: newRole,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to add user.");
        return;
      }
      setNewEmail("");
      setNewName("");
      setNewRole("admin");
      refresh();
    } catch {
      setError("Network error while adding user.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (u: AdminUserRecord) => {
    setEditingId(u.id);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditRole(u.role === "super_admin" ? "super_admin" : "admin");
    setError("");
  };

  const handleSaveEdit = async (u: AdminUserRecord) => {
    if (!isSuperAdmin) return;
    setUpdating(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
          "x-admin-email": email,
        },
        body: JSON.stringify({
          id: u.id,
          name: editName.trim(),
          email: editEmail.trim().toLowerCase(),
          role: editRole,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to update user.");
        return;
      }
      if (data.newToken && u.email === email) {
        sessionStorage.setItem(SESSION_KEY, data.newToken);
        sessionStorage.setItem(SESSION_EMAIL_KEY, editEmail.trim().toLowerCase());
      }
      setEditingId(null);
      refresh();
    } catch {
      setError("Network error while updating user.");
    } finally {
      setUpdating(false);
    }
  };

  const handleRemoveUser = async (targetEmail: string) => {
    if (!isSuperAdmin) return;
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
        setError(data.error || "Failed to remove user.");
        return;
      }
      setUsers((prev) => prev.filter((u) => u.email !== targetEmail));
    } catch {
      setError("Network error while removing user.");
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
        {/* Left: Add User Form (Super Admin) or Permission Notice (Admin) */}
        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {isSuperAdmin ? (
                <UserPlus className="h-4 w-4 text-primary" />
              ) : (
                <Lock className="h-4 w-4 text-amber-600" />
              )}
              <span>
                {isSuperAdmin ? "Add Admin / Super Admin" : "Access Permissions"}
              </span>
            </CardTitle>
            <CardDescription className="text-xs">
              {isSuperAdmin
                ? "Super Admins can add users, assign roles, edit emails, and remove members."
                : "You are signed in as a standard Admin."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isSuperAdmin ? (
              <form onSubmit={handleAddUser} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Name
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Enter user name"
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
                    placeholder="Enter email address"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Role
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as AdminRole)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                  >
                    <option value="admin">Admin (View leads & edit own name)</option>
                    <option value="super_admin">
                      Super Admin (Full control + Send emails)
                    </option>
                  </select>
                </div>
                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full gap-1.5 rounded-lg text-xs"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{saving ? "Adding..." : "Add Authorized Member"}</span>
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                  Only <strong>Super Admins</strong> can add, edit roles, change team
                  emails, send client emails, or delete users.
                </div>
                <Link
                  href="/admin/settings"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Update My Profile Name</span>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Team List */}
        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Authorized Team Members</span>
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
                {adminUsers.map((u) => {
                  const isEditing = editingId === u.id;
                  const isUserSuper = u.role === "super_admin";

                  if (isEditing && isSuperAdmin) {
                    return (
                      <div
                        key={u.id}
                        className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/40 p-4"
                      >
                        <div className="grid gap-2.5 sm:grid-cols-3">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Name"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                          />
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            placeholder="Email"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                          />
                          <select
                            value={editRole}
                            onChange={(e) => setEditRole(e.target.value as AdminRole)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                          >
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingId(null)}
                            className="h-7 gap-1 text-xs"
                          >
                            <X className="h-3 w-3" />
                            <span>Cancel</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={updating}
                            onClick={() => handleSaveEdit(u)}
                            className="h-7 gap-1 text-xs"
                          >
                            <Check className="h-3 w-3" />
                            <span>{updating ? "Saving..." : "Save"}</span>
                          </Button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={u.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {u.name}
                          </span>
                          {isUserSuper ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200">
                              <Crown className="h-2.5 w-2.5" />
                              Super Admin
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                              Admin
                            </span>
                          )}
                          {u.email === email && (
                            <Badge variant="success" className="text-[10px]">
                              You
                            </Badge>
                          )}
                        </div>
                        <div className="truncate text-xs text-slate-600">{u.email}</div>
                        <div className="text-[10px] text-slate-400">
                          Added {formatAdminDate(u.created_at)}
                        </div>
                      </div>

                      {isSuperAdmin && (
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => startEdit(u)}
                            className="h-8 w-8 rounded-lg border-slate-200 text-slate-700 hover:bg-white"
                            aria-label={`Edit ${u.email}`}
                            title="Edit user"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {u.email !== email && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => handleRemoveUser(u.email)}
                              className="h-8 w-8 rounded-lg border-slate-200 text-red-600 hover:bg-red-50"
                              aria-label={`Remove ${u.email}`}
                              title="Delete user"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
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
      subtitle="Manage Super Admins, Admins, and team permissions"
    >
      {({ token, email, role }) => (
        <AdminAccessContent token={token} email={email} role={role} />
      )}
    </AdminShell>
  );
}
