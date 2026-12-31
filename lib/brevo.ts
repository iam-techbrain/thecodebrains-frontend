// Server-side Brevo REST API helper for Cloudflare Workers (no Node.js SMTP needed)

export interface BrevoEnv {
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;
  BREVO_NOREPLY_EMAIL?: string;
  BREVO_SUPPORT_EMAIL?: string;
  ADMIN_EMAIL?: string;
}

interface SendBrevoEmailParams {
  env: BrevoEnv;
  toEmail?: string;
  toName?: string;
  toList?: { email: string; name?: string }[];
  fromEmail?: string;
  fromName?: string;
  subject: string;
  htmlContent: string;
  replyToEmail?: string;
}

export async function sendBrevoEmail({
  env,
  toEmail,
  toName,
  toList,
  fromEmail,
  fromName,
  subject,
  htmlContent,
  replyToEmail,
}: SendBrevoEmailParams): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "BREVO_API_KEY is not configured." };
  }

  const senderEmail =
    fromEmail?.trim() ||
    env.BREVO_SENDER_EMAIL?.trim() ||
    env.BREVO_NOREPLY_EMAIL?.trim() ||
    env.ADMIN_EMAIL?.split(",")[0]?.trim() ||
    "noreply@thecodebrains.com";
  const senderName = fromName?.trim() || env.BREVO_SENDER_NAME?.trim() || "The Code Brains";

  const recipients =
    toList && toList.length > 0
      ? toList.map((r) => ({ email: r.email, name: r.name || r.email }))
      : toEmail
        ? [{ email: toEmail, name: toName || toEmail }]
        : [];

  if (recipients.length === 0) {
    return { ok: false, error: "No recipient email specified." };
  }

  const payload: Record<string, unknown> = {
    sender: { name: senderName, email: senderEmail },
    to: recipients,
    subject,
    htmlContent,
  };

  if (replyToEmail) {
    payload.replyTo = { email: replyToEmail, name: senderName };
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      messageId?: string;
      message?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        error: data.message || `Brevo API error (${res.status})`,
      };
    }

    return { ok: true, messageId: data.messageId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to reach Brevo API.",
    };
  }
}

export function buildOtpEmailHtml(otp: string, recipientEmail: string): string {
  return `
    <div style="margin:0;padding:32px 16px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#1d4ed8,#2563eb);padding:24px 28px;text-align:left;">
          <div style="font-size:18px;font-weight:800;color:#ffffff;letter-spacing:-0.01em;">
            The Code Brains
          </div>
          <div style="font-size:12px;color:#dbeafe;margin-top:2px;">
            Admin Console Security Verification
          </div>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 12px;font-size:15px;font-weight:600;color:#0f172a;">
            Your One-Time Login Code
          </p>
          <p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#475569;">
            Use the verification code below to sign in to <strong>The Code Brains Admin Console</strong> for <strong>${escapeHtml(recipientEmail)}</strong>.
          </p>
          <div style="margin:0 0 20px;padding:18px;background:#eff6ff;border:1px dashed #93c5fd;border-radius:12px;text-align:center;">
            <span style="font-family:'Courier New',monospace;font-size:32px;font-weight:800;letter-spacing:8px;color:#1d4ed8;">
              ${escapeHtml(otp)}
            </span>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">
            This OTP expires in <strong>10 minutes</strong>. If you did not request this login, you can safely ignore this email.
          </p>
        </div>
        <div style="padding:14px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;">
          &copy; ${new Date().getFullYear()} The Code Brains (TCB) &bull; https://thecodebrains.com
        </div>
      </div>
    </div>
  `;
}

export function buildNewLeadEmailHtml(lead: {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  plan: string;
  country: string;
  message: string;
}): string {
  return `
    <div style="margin:0;padding:24px 16px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:#0f172a;padding:20px 24px;">
          <div style="font-size:16px;font-weight:800;color:#ffffff;">New Client Inquiry — The Code Brains</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Lead ID: ${escapeHtml(lead.id)}</div>
        </div>
        <div style="padding:24px;font-size:13px;line-height:1.6;">
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:6px 0;color:#64748b;width:110px;">Name:</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(lead.name)}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Email:</td><td style="padding:6px 0;">${escapeHtml(lead.email)}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Phone:</td><td style="padding:6px 0;">${escapeHtml(lead.phone || "—")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Company:</td><td style="padding:6px 0;">${escapeHtml(lead.company || "—")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Topic / Plan:</td><td style="padding:6px 0;">${escapeHtml(lead.plan || "General")}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Country:</td><td style="padding:6px 0;">${escapeHtml(lead.country || "—")}</td></tr>
          </table>
          <div style="margin-top:16px;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;white-space:pre-wrap;">${escapeHtml(lead.message || "No message")}</div>
          <div style="margin-top:20px;">
            <a href="https://thecodebrains.com/admin" style="display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:13px;">
              Open Admin Dashboard &amp; Reply
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function buildClientReplyHtml(messageBody: string, clientName: string): string {
  return `
    <div style="margin:0;padding:24px 16px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#1d4ed8,#2563eb);padding:20px 24px;">
          <div style="font-size:17px;font-weight:800;color:#ffffff;">The Code Brains</div>
          <div style="font-size:12px;color:#dbeafe;margin-top:2px;">AI Agents &amp; Business Workflow Automation</div>
        </div>
        <div style="padding:24px;font-size:14px;line-height:1.7;color:#1e293b;">
          <p style="margin:0 0 12px;">Hi ${escapeHtml(clientName)},</p>
          <div style="white-space:pre-wrap;margin:0 0 20px;">${escapeHtml(messageBody)}</div>
          <p style="margin:0;font-size:13px;color:#475569;">
            Best regards,<br/>
            <strong>The Code Brains Team</strong><br/>
            <a href="https://thecodebrains.com" style="color:#2563eb;text-decoration:none;">thecodebrains.com</a>
          </p>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
