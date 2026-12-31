import { isAdminAuthorized, type AdminAuthEnv } from "../../../lib/adminAuth";
import { buildClientReplyHtml, sendBrevoEmail, type BrevoEnv } from "../../../lib/brevo";

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface EmailEnv extends AdminAuthEnv, BrevoEnv {
  DB?: D1Database;
}

const CREATE_EMAIL_LOGS_SQL = `
  CREATE TABLE IF NOT EXISTS email_logs (
    id TEXT PRIMARY KEY,
    lead_id TEXT NOT NULL,
    to_email TEXT NOT NULL,
    to_name TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    sent_by TEXT,
    brevo_message_id TEXT,
    created_at TEXT NOT NULL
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

export async function onRequestAdminEmail(context: {
  request: Request;
  env: EmailEnv;
}): Promise<Response> {
  const { request, env } = context;

  const auth = await isAdminAuthorized(request, env);
  if (!auth.ok) {
    return jsonResponse({ success: false, error: auth.error }, auth.status);
  }

  if (!env.DB) {
    return jsonResponse(
      { success: false, error: "Cloudflare D1 database binding (DB) is not configured." },
      500
    );
  }

  await env.DB.prepare(CREATE_EMAIL_LOGS_SQL).run();

  if (request.method === "GET") {
    const url = new URL(request.url);
    const leadId = (url.searchParams.get("leadId") || "").trim();
    if (!leadId) {
      return jsonResponse({ success: false, error: "leadId is required." }, 400);
    }

    const { results } = await env.DB.prepare(
      "SELECT * FROM email_logs WHERE lead_id = ? ORDER BY created_at DESC LIMIT 50"
    )
      .bind(leadId)
      .all();

    return jsonResponse({ success: true, emails: results });
  }

  if (request.method === "POST") {
    if (auth.role !== "super_admin") {
      return jsonResponse(
        { success: false, error: "Only Super Admins can send emails to clients." },
        403
      );
    }

    try {
      const body = (await request.json().catch(() => ({}))) as {
        leadId?: string;
        toEmail?: string;
        toName?: string;
        subject?: string;
        message?: string;
      };

      const leadId = (body.leadId || "").trim();
      const toEmail = (body.toEmail || "").trim();
      const toName = (body.toName || "Client").trim();
      const subject = (body.subject || "").trim();
      const message = (body.message || "").trim();

      if (!leadId || !toEmail || !subject || !message) {
        return jsonResponse(
          { success: false, error: "Lead ID, recipient email, subject, and message are required." },
          400
        );
      }

      const supportSender =
        env.BREVO_SUPPORT_EMAIL?.trim() ||
        env.BREVO_SENDER_EMAIL?.trim() ||
        "info@thecodebrains.com";

      const sendResult = await sendBrevoEmail({
        env,
        fromEmail: supportSender,
        toEmail,
        toName,
        subject,
        htmlContent: buildClientReplyHtml(message, toName),
        replyToEmail: supportSender,
      });

      if (!sendResult.ok) {
        return jsonResponse(
          { success: false, error: `Failed to send email via Brevo: ${sendResult.error}` },
          502
        );
      }

      const logId = `mail_${crypto.randomUUID()}`;
      const createdAt = new Date().toISOString();

      await env.DB.prepare(
        `INSERT INTO email_logs (id, lead_id, to_email, to_name, subject, message, sent_by, brevo_message_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          logId,
          leadId,
          toEmail,
          toName,
          subject,
          message,
          auth.email || env.ADMIN_EMAIL || "Admin",
          sendResult.messageId || "",
          createdAt
        )
        .run();

      // Automatically mark 'new' lead as 'contacted' when an email reply is sent
      try {
        await env.DB.prepare(
          "UPDATE leads SET status = 'contacted' WHERE id = ? AND (status IS NULL OR status = 'new')"
        )
          .bind(leadId)
          .run();
      } catch {
        /* ignore if status column not present */
      }

      return jsonResponse({
        success: true,
        email: {
          id: logId,
          lead_id: leadId,
          to_email: toEmail,
          to_name: toName,
          subject,
          message,
          sent_by: auth.email || "Admin",
          created_at: createdAt,
        },
      });
    } catch (err) {
      console.error("Admin send email error:", err);
      return jsonResponse({ success: false, error: "Failed to send email." }, 500);
    }
  }

  return jsonResponse({ success: false, error: "Method Not Allowed" }, 405);
}
