// Lightweight zero-dependency Sentry Store API reporter (works in Cloudflare Workers & Browser)

interface ParsedDsn {
  endpoint: string;
  publicKey: string;
}

export function parseSentryDsn(dsn: string): ParsedDsn | null {
  try {
    const url = new URL(dsn.trim());
    const publicKey = url.username;
    const projectId = url.pathname.replace(/^\/+/, "");
    if (!publicKey || !projectId) return null;
    return {
      endpoint: `${url.protocol}//${url.host}/api/${projectId}/store/`,
      publicKey,
    };
  } catch {
    return null;
  }
}

export async function reportErrorToSentry(
  dsn: string | undefined,
  error: unknown,
  context: {
    platform: "javascript" | "node";
    url?: string;
    tags?: Record<string, string>;
  }
): Promise<void> {
  if (!dsn?.trim()) return;
  const parsed = parseSentryDsn(dsn);
  if (!parsed) return;

  const errObj =
    error instanceof Error
      ? { type: error.name || "Error", value: error.message || "Unknown error" }
      : { type: "Error", value: typeof error === "string" ? error : JSON.stringify(error) };

  const payload = {
    event_id: crypto.randomUUID().replace(/-/g, ""),
    timestamp: new Date().toISOString(),
    platform: context.platform,
    level: "error",
    environment: "production",
    tags: context.tags || {},
    request: context.url ? { url: context.url } : undefined,
    exception: {
      values: [
        {
          type: errObj.type,
          value: errObj.value,
        },
      ],
    },
  };

  try {
    await fetch(parsed.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_client=tcb-light/1.0, sentry_key=${parsed.publicKey}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    /* never throw from error reporter */
  }
}
