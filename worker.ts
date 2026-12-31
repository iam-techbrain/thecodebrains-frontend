// Cloudflare Workers entry point for The Code Brains (TCB)
// Static pages (./out) are served directly from Cloudflare Edge Assets (unlimited & free).
// API routes (/api/*) run here with Cloudflare D1 (binding: DB) + optional webhook notifications.

import {
  onRequestDelete,
  onRequestGet,
  onRequestPatch,
  onRequestPost,
} from "./functions/api/leads";
import { onRequestAdminAuth } from "./functions/api/admin/auth";
import { onRequestAdminEmail } from "./functions/api/admin/email";
import { onRequestAdminUsers } from "./functions/api/admin/users";
import { reportErrorToSentry } from "./lib/sentry";

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: Fetcher;
  DB?: Parameters<typeof onRequestPost>[0]["env"]["DB"];
  LEADS_WEBHOOK_URL?: string;
  LEADS_ADMIN_TOKEN?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_EMAIL?: string;
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;
  BREVO_NOREPLY_EMAIL?: string;
  BREVO_SUPPORT_EMAIL?: string;
  SESSION_SECRET?: string;
  SENTRY_DSN?: string;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const worker = {
  async fetch(
    request: Request,
    env: WorkerEnv,
    ctx: WorkerExecutionContext
  ): Promise<Response> {
    try {
      const url = new URL(request.url);

      if (url.pathname === "/api/admin/auth" || url.pathname === "/api/admin/auth/") {
        return await onRequestAdminAuth({ request, env });
      }

      if (url.pathname === "/api/admin/email" || url.pathname === "/api/admin/email/") {
        return await onRequestAdminEmail({ request, env });
      }

      if (url.pathname === "/api/admin/users" || url.pathname === "/api/admin/users/") {
        return await onRequestAdminUsers({ request, env });
      }

      if (url.pathname === "/api/leads" || url.pathname === "/api/leads/") {
        const pagesContext = {
          request,
          env,
          waitUntil: (promise: Promise<unknown>) => ctx.waitUntil(promise),
        };

        if (request.method === "POST") {
          return await onRequestPost(pagesContext);
        }
        if (request.method === "GET") {
          return await onRequestGet(pagesContext);
        }
        if (request.method === "DELETE") {
          return await onRequestDelete(pagesContext);
        }
        if (request.method === "PATCH") {
          return await onRequestPatch(pagesContext);
        }
        return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
          status: 405,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            Allow: "GET, POST, PATCH, DELETE",
          },
        });
      }

      return await env.ASSETS.fetch(request);
    } catch (err) {
      if (env.SENTRY_DSN) {
        ctx.waitUntil(
          reportErrorToSentry(env.SENTRY_DSN, err, {
            platform: "node",
            url: request.url,
            tags: { runtime: "cloudflare-worker" },
          })
        );
      }
      return new Response(JSON.stringify({ error: "Internal Server Error" }), {
        status: 500,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }
  },
};

export default worker;
