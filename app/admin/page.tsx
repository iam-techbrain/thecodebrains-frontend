"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowLeft } from "lucide-react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";

const SESSION_KEY = "tcb_leads_admin_token";
const SESSION_EMAIL_KEY = "tcb_leads_admin_email";

export default function AdminLoginPage() {
  const router = useRouter();
  const [emailInput, setEmailInput] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedToken = sessionStorage.getItem(SESSION_KEY);
      if (savedToken) {
        router.replace("/admin/dashboard");
        return;
      }
    } catch {
      /* ignore sessionStorage errors */
    }
    setCheckingSession(false);
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = emailInput.trim();
    const trimmedToken = tokenInput.trim();
    if (!trimmedEmail || !trimmedToken) {
      setError("Please enter both your admin email and password.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        headers: {
          "x-admin-token": trimmedToken,
          "x-admin-email": trimmedEmail,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Invalid email or password.");
        return;
      }

      sessionStorage.setItem(SESSION_KEY, trimmedToken);
      sessionStorage.setItem(SESSION_EMAIL_KEY, trimmedEmail);
      router.replace("/admin/dashboard");
    } catch {
      setError("Network error while verifying credentials.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="text-xs font-medium text-slate-500">Checking session...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border-slate-200 bg-white shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">TCB Admin Console</CardTitle>
              <CardDescription>Cloudflare D1 Protected Portal</CardDescription>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Site</span>
          </Link>
        </CardHeader>

        <CardContent>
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

            <Button type="submit" disabled={loading} className="w-full rounded-lg">
              {loading ? "Verifying..." : "Sign In to Dashboard"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
