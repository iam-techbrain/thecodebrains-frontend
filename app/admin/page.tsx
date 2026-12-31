"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowLeft, Mail, ShieldCheck, RefreshCw } from "lucide-react";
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
  const [step, setStep] = useState<"email" | "otp">("email");
  const [emailInput, setEmailInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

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

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedEmail = emailInput.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid admin email address.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp", email: trimmedEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "This email is not authorized for admin access.");
        return;
      }

      setEmailInput(trimmedEmail);
      setStep("otp");
      setInfo(data.message || `OTP sent to ${trimmedEmail}.`);
    } catch {
      setError("Network error while verifying email.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedOtp = otpInput.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          email: emailInput.trim().toLowerCase(),
          otp: trimmedOtp,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.token) {
        setError(data.error || "Invalid or expired OTP.");
        return;
      }

      sessionStorage.setItem(SESSION_KEY, data.token);
      sessionStorage.setItem(SESSION_EMAIL_KEY, data.email || emailInput.trim().toLowerCase());
      router.replace("/admin/dashboard");
    } catch {
      setError("Network error while verifying OTP.");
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
              {step === "email" ? <Lock className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </div>
            <div>
              <CardTitle className="text-lg">The Code Brains Admin</CardTitle>
              <CardDescription>
                {step === "email"
                  ? "Authorized Email Verification"
                  : "Enter 6-Digit Brevo Email OTP"}
              </CardDescription>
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
          {step === "email" ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="afzal@thecodebrains.com"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-primary focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Only authorized admin emails receive a one-time login code from The Code Brains.
                </p>
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={loading} className="w-full rounded-lg">
                {loading ? "Checking Email & Sending OTP..." : "Send Login OTP"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {info && (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {info}
                </p>
              )}

              <div>
                <label
                  htmlFor="admin-otp"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  6-Digit OTP
                </label>
                <input
                  id="admin-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-center font-mono text-lg font-bold tracking-[0.4em] text-slate-900 focus:border-primary focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={loading} className="w-full rounded-lg">
                {loading ? "Verifying OTP..." : "Verify & Open Dashboard"}
              </Button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtpInput("");
                    setError("");
                    setInfo("");
                  }}
                  className="font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Change Email
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleRequestOtp()}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Resend OTP</span>
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
