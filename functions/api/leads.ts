// Cloudflare Pages Function: /api/leads
// Stores incoming website leads directly in Cloudflare D1 (binding: DB)
// and optionally forwards instant alerts to LEADS_WEBHOOK_URL (n8n, Make, Slack, Google Sheets).

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  exec(query: string): Promise<unknown>;
}

interface Env {
  DB?: D1Database;
  LEADS_WEBHOOK_URL?: string;
  LEADS_ADMIN_TOKEN?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}

interface LeadPayload {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  plan?: string;
  priceText?: string;
  country?: string;
  message?: string;
  pageUrl?: string;
  pageTitle?: string;
  referrer?: string;
  utmDetails?: string;
  utm?: string;
  deviceType?: string;
  device?: string;
}

const CREATE_LEADS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company TEXT,
    source TEXT,
    plan TEXT,
    country TEXT,
    message TEXT,
    page_url TEXT,
    page_title TEXT,
    referrer TEXT,
    utm_details TEXT,
    device_type TEXT
  );
`;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function cleanText(value: unknown, maxLen = 1000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  try {
    const body = (await request.json().catch(() => ({}))) as LeadPayload;

    const name = cleanText(body.name, 160) || "Website Visitor";
    const rawEmail = cleanText(body.email, 200).toLowerCase();
    const phone = cleanText(body.phone, 60);
    const cleanPhone = phone.replace(/\D/g, "");
    const email =
      rawEmail && rawEmail.includes("@")
        ? rawEmail
        : cleanPhone
        ? `lead_${cleanPhone}@thecodebrains.com`
        : `lead_${Date.now()}@thecodebrains.com`;

    const leadId = `TCB-${Date.now().toString(36).toUpperCase()}`;
    const createdAt = new Date().toISOString();

    const leadRecord = {
      id: leadId,
      created_at: createdAt,
      name,
      email,
      phone,
      company: cleanText(body.company, 160) || "Website Inquiry",
      source: cleanText(body.source, 160) || "Website Lead Form",
      plan: cleanText(body.plan, 200) || "AI Consultation",
      country: cleanText(body.country, 120) || "Global",
      message: cleanText(body.message, 4000),
      page_url: cleanText(body.pageUrl, 500),
      page_title: cleanText(body.pageTitle, 240),
      referrer: cleanText(body.referrer, 500) || "Direct Visit",
      utm_details: cleanText(body.utmDetails || body.utm, 400),
      device_type: cleanText(body.deviceType || body.device, 80) || "Web Browser",
    };

    let savedToD1 = false;

    // 1. Save directly to Cloudflare D1 Database (if DB binding is attached)
    if (env.DB) {
      try {
        await env.DB.prepare(CREATE_LEADS_TABLE_SQL).run();
        await env.DB.prepare(
          `INSERT INTO leads (
            id, created_at, name, email, phone, company, source, plan,
            country, message, page_url, page_title, referrer, utm_details, device_type
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            leadRecord.id,
            leadRecord.created_at,
            leadRecord.name,
            leadRecord.email,
            leadRecord.phone,
            leadRecord.company,
            leadRecord.source,
            leadRecord.plan,
            leadRecord.country,
            leadRecord.message,
            leadRecord.page_url,
            leadRecord.page_title,
            leadRecord.referrer,
            leadRecord.utm_details,
            leadRecord.device_type
          )
          .run();
        savedToD1 = true;
      } catch (dbErr) {
        console.error("Cloudflare D1 insert error:", dbErr);
      }
    }

    // 2. Optional real-time webhook dispatch (Google Sheets, n8n, Make, Slack, Telegram)
    if (env.LEADS_WEBHOOK_URL) {
      const webhookPromise = fetch(env.LEADS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadRecord),
      }).catch((err) => console.error("Webhook dispatch error:", err));

      context.waitUntil(webhookPromise);
    }

    return jsonResponse({
      success: true,
      leadId,
      contactId: leadId,
      storage: savedToD1 ? "cloudflare_d1" : env.LEADS_WEBHOOK_URL ? "webhook" : "received",
      message: "Your consultation request has been confirmed! Our engineering team will reach out shortly.",
    });
  } catch (error) {
    console.error("Error processing lead:", error);
    return jsonResponse(
      {
        success: false,
        message: "Unable to process request right now. Please email contact@thecodebrains.com.",
      },
      500
    );
  }
}

// Optional protected GET endpoint to inspect recent leads via API
// Requires LEADS_ADMIN_TOKEN set in Cloudflare Pages Environment Variables
export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const expectedToken = env.ADMIN_PASSWORD || env.LEADS_ADMIN_TOKEN;
  if (!expectedToken) {
    return jsonResponse({ error: "Admin password is not configured." }, 403);
  }

  const url = new URL(request.url);
  const providedToken =
    request.headers.get("x-admin-token") || url.searchParams.get("token") || "";
  const providedEmail = (request.headers.get("x-admin-email") || "").trim().toLowerCase();
  const expectedEmail = (env.ADMIN_EMAIL || "").trim().toLowerCase();

  if (expectedEmail && providedEmail !== expectedEmail) {
    return jsonResponse({ error: "Invalid email or password." }, 401);
  }

  if (!providedToken || providedToken !== expectedToken) {
    return jsonResponse({ error: "Invalid email or password." }, 401);
  }

  if (!env.DB) {
    return jsonResponse({ error: "Cloudflare D1 database binding (DB) not configured." }, 500);
  }

  try {
    await env.DB.prepare(CREATE_LEADS_TABLE_SQL).run();
    const { results } = await env.DB.prepare(
      "SELECT * FROM leads ORDER BY created_at DESC LIMIT 100"
    ).all();

    return jsonResponse({
      success: true,
      count: results.length,
      leads: results,
    });
  } catch (err) {
    console.error("Cloudflare D1 query error:", err);
    return jsonResponse({ error: "Failed to read leads." }, 500);
  }
}
