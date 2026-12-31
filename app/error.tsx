"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportErrorToSentry } from "@/lib/sentry";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
    if (dsn) {
      reportErrorToSentry(dsn, error, {
        platform: "javascript",
        url: typeof window !== "undefined" ? window.location.href : undefined,
        tags: { source: "react.error_boundary" },
      });
    }
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-xl font-bold text-slate-950">
          Something went wrong
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          An unexpected error occurred. Our team has been notified automatically.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
