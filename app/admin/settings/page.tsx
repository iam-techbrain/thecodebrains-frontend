"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  UserCog,
  Crown,
  Sun,
  Moon,
  ShieldCheck,
  Mail,
  KeyRound,
  Save,
  ArrowRight,
} from "lucide-react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import AdminShell from "@/components/admin/AdminShell";
import {
  ADMIN_THEME_KEY,
  SESSION_EMAIL_KEY,
  SESSION_KEY,
  type AdminRole,
} from "@/lib/adminTypes";
import { useCachedAdminUsers } from "@/lib/useAdminCache";

function SettingsContent({
  token,
  email,
  role,
  name,
}: {
  token: string;
  email: string;
  role: AdminRole;
  name: string;
}) {
  const { setCurrentUser, refresh } = useCachedAdminUsers(token, email);
  const isSuperAdmin = role === "super_admin";

  const [profileName, setProfileName] = useState(name);
  const [profileEmail, setProfileEmail] = useState(email);
  const [savingProfile, setSavingProfile] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setProfileName(name);
    setProfileEmail(email);
  }, [name, email]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ADMIN_THEME_KEY);
      if (saved === "dark" || saved === "light") setTheme(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const handleThemeChange = (next: "light" | "dark") => {
    setTheme(next);
    try {
      localStorage.setItem(ADMIN_THEME_KEY, next);
      window.dispatchEvent(new Event("tcb-admin-theme-change"));
    } catch {
      /* ignore */
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    setSavingProfile(true);
    setFeedback(null);

    try {
      const payload: Record<string, string> = {
        targetEmail: email,
        name: profileName.trim(),
      };
      if (isSuperAdmin && profileEmail.trim()) {
        payload.email = profileEmail.trim().toLowerCase();
      }

      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
          "x-admin-email": email,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setFeedback({
          type: "err",
          text: data.error || "Could not update profile.",
        });
        return;
      }

      const nextEmail = data.user?.email || email;
      const nextName = data.user?.name || profileName.trim();
      if (data.newToken) {
        sessionStorage.setItem(SESSION_KEY, data.newToken);
      }
      sessionStorage.setItem(SESSION_EMAIL_KEY, nextEmail);

      setCurrentUser({
        email: nextEmail,
        name: nextName,
        role,
      });
      refresh();

      setFeedback({
        type: "ok",
        text: "Profile updated successfully.",
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while updating profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Management Card */}
        <Card className="rounded-2xl border-slate-200 bg-white lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCog className="h-4 w-4 text-primary" />
                <span>My Profile</span>
              </CardTitle>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isSuperAdmin
                    ? "border border-indigo-200 bg-indigo-50 text-indigo-700"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {isSuperAdmin && <Crown className="h-3 w-3" />}
                {isSuperAdmin ? "Super Admin" : "Admin"}
              </span>
            </div>
            <CardDescription className="text-xs">
              {isSuperAdmin
                ? "As a Super Admin, you can update both your name and email address."
                : "Admins can update their display name. Email & role changes require a Super Admin."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  disabled={!isSuperAdmin}
                  className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-xs ${
                    isSuperAdmin
                      ? "bg-slate-50 text-slate-900 focus:border-primary focus:bg-white focus:outline-none"
                      : "cursor-not-allowed bg-slate-100 text-slate-500"
                  }`}
                  required
                />
              </div>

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

              <Button
                type="submit"
                disabled={savingProfile}
                className="gap-1.5 rounded-lg text-xs"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingProfile ? "Saving..." : "Save Profile"}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Column: Appearance + Super Admin & Security */}
        <div className="space-y-6 lg:col-span-5">
          {/* White / Black Appearance Card */}
          <Card className="rounded-2xl border-slate-200 bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {theme === "light" ? (
                  <Sun className="h-4 w-4 text-amber-500" />
                ) : (
                  <Moon className="h-4 w-4 text-indigo-400" />
                )}
                <span>Console Theme</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Switch between White (Light) and Black (Dark) workspace mode
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleThemeChange("light")}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                    theme === "light"
                      ? "border-primary bg-blue-50 text-primary"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Sun className="h-4 w-4" />
                  <span>White (Light)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange("dark")}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                    theme === "dark"
                      ? "border-primary bg-zinc-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Moon className="h-4 w-4" />
                  <span>Black (Dark)</span>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Permissions & Security Overview */}
          <Card className="rounded-2xl border-slate-200 bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Permissions & Security</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                  Login Method
                </span>
                <span className="font-semibold text-emerald-700">
                  Email OTP (Passwordless)
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  Client Email Replies
                </span>
                <span
                  className={`font-semibold ${
                    isSuperAdmin ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {isSuperAdmin ? "Allowed (Super Admin)" : "Super Admin Only"}
                </span>
              </div>

              <Link
                href="/admin/access"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <span>
                  {isSuperAdmin
                    ? "Manage Admins & Super Admins"
                    : "View Team Members"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminShell
      title="Profile & Settings"
      subtitle="Manage your profile, theme, and admin permissions"
    >
      {({ token, email, role, name }) => (
        <SettingsContent token={token} email={email} role={role} name={name} />
      )}
    </AdminShell>
  );
}
