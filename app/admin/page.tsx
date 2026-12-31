"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Lock,
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  RefreshCw,
  Database,
  Send,
  Sparkles,
} from "lucide-react";
import { AmbientBeams, Badge, Button } from "@/components/ui";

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
        setError(data.error || "This email is not registered in the admin database.");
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
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Checking admin session...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10 sm:px-6">
      <AmbientBeams />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_70px_-24px_rgba(15,23,42,0.16)] md:grid-cols-12"
      >
        {/* Left Brand & Security Column */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-slate-950 p-8 text-white md:col-span-5 sm:p-9">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-primary/30 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"
          />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <img
                src="/icon.png"
                alt="The Code Brains"
                className="h-9 w-9 rounded-full object-contain ring-2 ring-white/15"
              />
              <div>
                <div className="font-display text-sm font-bold tracking-tight text-white">
                  The Code Brains
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-400">
                  Admin Console
                </div>
              </div>
            </div>

            <h1 className="mt-8 font-display text-2xl font-bold leading-snug tracking-tight text-white">
              Client Leads &amp; Email Command Center
            </h1>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              Passwordless access protected by Cloudflare D1 database verification and single-use Brevo OTP codes.
            </p>

            <div className="mt-7 space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-400">
                  <Database className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">D1 Email Whitelist</div>
                  <div className="text-[11px] text-slate-400">
                    Only emails stored in your D1 database can request an OTP.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">Single-Use 6-Digit OTP</div>
                  <div className="text-[11px] text-slate-400">
                    Auto-expires in 10 minutes and deletes immediately after login.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-400">
                  <Send className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">Direct Client Replies</div>
                  <div className="text-[11px] text-slate-400">
                    Reply to leads via Brevo and track follow-ups in real time.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-8 border-t border-white/10 pt-4 text-[11px] text-slate-400">
            Secured by Cloudflare Workers &amp; D1 Edge
          </div>
        </div>

        {/* Right Interactive Login Column */}
        <div className="flex flex-col justify-between p-8 md:col-span-7 sm:p-10">
          <div>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="subtle" className="gap-1.5 text-[11px]">
                <Sparkles className="h-3 w-3 text-primary" />
                <span>{step === "email" ? "Step 1 of 2" : "Step 2 of 2"}</span>
              </Badge>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Site</span>
              </Link>
            </div>

            <div className="mt-7">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-primary">
                {step === "email" ? (
                  <Lock className="h-5 w-5" />
                ) : (
                  <ShieldCheck className="h-5 w-5" />
                )}
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
                {step === "email" ? "Sign in to Admin" : "Check your inbox"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {step === "email"
                  ? "Enter your registered admin email to receive a one-time verification code."
                  : `We sent a 6-digit login code from The Code Brains to ${emailInput}.`}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {step === "email" ? (
                <motion.form
                  key="step-email"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleRequestOtp}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Registered Admin Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="admin-email"
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="you@thecodebrains.com"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-none"
                  >
                    <span>
                      {loading ? "Verifying Email & Sending OTP..." : "Send Login OTP"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.form>
              ) : (
                <motion.form
                  key="step-otp"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleVerifyOtp}
                  className="mt-6 space-y-4"
                >
                  {info && (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                      {info}
                    </p>
                  )}

                  <div>
                    <label
                      htmlFor="admin-otp"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="admin-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="••••••"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.45em] text-slate-950 transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
                      required
                      autoFocus
                    />
                  </div>

                  {error && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-none"
                  >
                    <span>{loading ? "Verifying OTP..." : "Verify & Open Dashboard"}</span>
                    <ArrowRight className="h-4 w-4" />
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
                      &larr; Change Email
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleRequestOtp()}
                      className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Resend OTP</span>
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-4 text-center text-[11px] text-slate-400">
            The Code Brains &bull; Passwordless Brevo OTP Authentication
          </div>
        </div>
      </motion.div>
    </main>
  );
}
