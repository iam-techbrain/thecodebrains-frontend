import {
  createSessionToken,
  findActiveAdminUser,
  sha256Hex,
  type AdminAuthEnv,
} from "../../../lib/adminAuth";
import { buildOtpEmailHtml, sendBrevoEmail, type BrevoEnv } from "../../../lib/brevo";

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface AuthEnv extends AdminAuthEnv, BrevoEnv {
  DB?: D1Database;
}

const CREATE_OTPS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS admin_otps (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    otp_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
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

function generateSixDigitOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

export async function onRequestAdminAuth(context: {
  request: Request;
  env: AuthEnv;
}): Promise<Response> {
  const { request, env } = context;

  if (request.method !== "POST") {
    return jsonResponse({ success: false, error: "Method Not Allowed" }, 405);
  }

  if (!env.DB) {
    return jsonResponse(
      { success: false, error: "Cloudflare D1 database binding (DB) is not configured." },
      500
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      email?: string;
      otp?: string;
    };

    const action = (body.action || "").trim();
    const email = (body.email || "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return jsonResponse({ success: false, error: "Please enter a valid email address." }, 400);
    }

    // Step 1: Verify email exists in D1 admin_users table BEFORE sending any OTP
    const adminUser = await findActiveAdminUser(email, env.DB, env);
    if (!adminUser) {
      return jsonResponse(
        {
          success: false,
          error: "This email is not registered in the admin database.",
        },
        403
      );
    }

    await env.DB.prepare(CREATE_OTPS_TABLE_SQL).run();

    if (action === "request_otp") {
      if (!env.BREVO_API_KEY?.trim()) {
        return jsonResponse(
          { success: false, error: "Email verification service is currently unavailable." },
          500
        );
      }

      const otp = generateSixDigitOtp();
      const otpHash = await sha256Hex(`${email}:${otp}`);
      const nowSec = Math.floor(Date.now() / 1000);
      const expiresAt = nowSec + 600; // 10 minutes
      const id = `otp_${crypto.randomUUID()}`;

      // Clean up any expired OTPs or previous OTPs for this email
      await env.DB.prepare("DELETE FROM admin_otps WHERE email = ? OR expires_at < ?")
        .bind(email, nowSec)
        .run();

      await env.DB.prepare(
        "INSERT INTO admin_otps (id, email, otp_hash, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)"
      )
        .bind(id, email, otpHash, expiresAt, new Date().toISOString())
        .run();

      const noreplySender =
        env.BREVO_NOREPLY_EMAIL?.trim() ||
        env.BREVO_SENDER_EMAIL?.trim() ||
        "noreply@thecodebrains.com";

      const emailResult = await sendBrevoEmail({
        env,
        fromEmail: noreplySender,
        toEmail: email,
        toName: adminUser.name || "The Code Brains Admin",
        subject: "One Time Password — The Code Brains",
        htmlContent: buildOtpEmailHtml(otp, email, adminUser.name),
      });

      if (!emailResult.ok) {
        return jsonResponse(
          {
            success: false,
            error: `Could not send OTP email via Brevo: ${emailResult.error}`,
          },
          502
        );
      }

      return jsonResponse({
        success: true,
        message: `OTP sent to ${email}. Valid for 10 minutes.`,
      });
    }

    if (action === "verify_otp") {
      const otp = (body.otp || "").trim();
      if (!/^\d{6}$/.test(otp)) {
        return jsonResponse({ success: false, error: "Please enter a valid 6-digit OTP." }, 400);
      }

      const nowSec = Math.floor(Date.now() / 1000);
      const { results } = await env.DB.prepare(
        "SELECT id, otp_hash, expires_at FROM admin_otps WHERE email = ? AND used = 0 ORDER BY created_at DESC LIMIT 1"
      )
        .bind(email)
        .all<{ id: string; otp_hash: string; expires_at: number }>();

      const record = results[0];
      if (!record || record.expires_at < nowSec) {
        return jsonResponse(
          { success: false, error: "OTP has expired or is invalid. Please request a new OTP." },
          401
        );
      }

      const expectedHash = await sha256Hex(`${email}:${otp}`);
      if (record.otp_hash !== expectedHash) {
        return jsonResponse({ success: false, error: "Incorrect OTP. Please try again." }, 401);
      }

      // Delete OTP row immediately after successful verification
      await env.DB.prepare("DELETE FROM admin_otps WHERE id = ?")
        .bind(record.id)
        .run();

      const token = await createSessionToken(email, env);
      return jsonResponse({
        success: true,
        token,
        email,
      });
    }

    return jsonResponse({ success: false, error: "Invalid action." }, 400);
  } catch (err) {
    console.error("Admin OTP auth error:", err);
    return jsonResponse({ success: false, error: "Authentication failed." }, 500);
  }
}
