// Cloudflare Workers entry point for The Code Brains (TCB)
// Static pages (./out) are served directly from Cloudflare Edge Assets (unlimited & free).
// API routes (/api/*) run here with Cloudflare D1 (binding: DB) + optional webhook notifications.

import {
  onRequestDelete,
  onRequestGet,
  onRequestPatch,
  onRequestPost,
} from "./functions/api/leads";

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
    const url = new URL(request.url);

    if (url.pathname === "/api/leads" || url.pathname === "/api/leads/") {
      const pagesContext = {
        request,
        env,
        waitUntil: (promise: Promise<unknown>) => ctx.waitUntil(promise),
      };

      if (request.method === "POST") {
        return onRequestPost(pagesContext);
      }
      if (request.method === "GET") {
        return onRequestGet(pagesContext);
      }
      if (request.method === "DELETE") {
        return onRequestDelete(pagesContext);
      }
      if (request.method === "PATCH") {
        return onRequestPatch(pagesContext);
      }
      return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
        status: 405,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Allow: "GET, POST, PATCH, DELETE",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
