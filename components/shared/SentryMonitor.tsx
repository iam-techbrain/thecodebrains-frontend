"use client";

import { useEffect } from "react";
import { reportErrorToSentry } from "@/lib/sentry";

export default function SentryMonitor() {
  useEffect(() => {
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
    if (!dsn) return;

    const onError = (event: ErrorEvent) => {
      reportErrorToSentry(dsn, event.error || event.message, {
        platform: "javascript",
        url: window.location.href,
        tags: { source: "window.onerror" },
      });
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      reportErrorToSentry(dsn, event.reason, {
        platform: "javascript",
        url: window.location.href,
        tags: { source: "unhandledrejection" },
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
