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

export function buildOtpEmailHtml(
  otp: string,
  recipientEmail: string,
  recipientName?: string
): string {
  const displayName = recipientName?.trim() || recipientEmail.split("@")[0] || "Admin";
  return `
    <div style="margin:0;padding:32px 16px;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#111827;">
      <div style="max-width:640px;margin:0 auto;">
        <!-- Top Brand Header + Links -->
        <table style="width:100%;border-collapse:collapse;border-bottom:2px solid #0f172a;padding-bottom:14px;">
          <tr>
            <td style="padding:0 0 14px;vertical-align:middle;">
              <a href="https://thecodebrains.com" style="text-decoration:none;display:inline-block;">
                <img
                  src="https://thecodebrains.com/images/brand/tcb-logo.png"
                  alt="The Code Brains"
                  height="34"
                  style="height:34px;width:auto;display:block;border:0;"
                />
              </a>
            </td>
            <td style="padding:0 0 14px;text-align:right;vertical-align:middle;font-size:13px;font-weight:600;">
              <a href="https://thecodebrains.com/#services" style="color:#1d4ed8;text-decoration:none;margin-left:16px;">Services</a>
              <a href="https://thecodebrains.com/projects" style="color:#1d4ed8;text-decoration:none;margin-left:16px;">Projects</a>
              <a href="https://thecodebrains.com/blog" style="color:#1d4ed8;text-decoration:none;margin-left:16px;">Blog</a>
              <a href="https://thecodebrains.com/contact" style="color:#1d4ed8;text-decoration:none;margin-left:16px;">Contact</a>
            </td>
          </tr>
        </table>

        <!-- Clean Email Body -->
        <div style="padding:28px 0 26px;font-size:14px;line-height:1.75;color:#1f2937;">
          <p style="margin:0 0 16px;">Dear ${escapeHtml(displayName)},</p>
          <p style="margin:0 0 16px;">
            Your One Time Password for completing your The Code Brains Admin Console verification is:
            <strong style="font-size:16px;color:#0f172a;letter-spacing:1px;">${escapeHtml(otp)}</strong>
          </p>
          <p style="margin:0 0 16px;">
            Please use this Password within 10 minutes to complete your login. Do not share this password with anyone.
          </p>
          <p style="margin:0 0 16px;">Thank you,</p>
          <p style="margin:0;font-weight:600;color:#0f172a;">The Code Brains team</p>
        </div>

        <!-- Corporate Gray Disclaimer Footer -->
        <div style="background-color:#f3f4f6;padding:24px 28px;text-align:center;">
          <div style="margin-bottom:16px;">
            <a href="https://www.linkedin.com/company/the-code-brains" style="display:inline-block;text-decoration:none;">
              <span style="display:inline-block;width:28px;height:28px;line-height:28px;background-color:#0a66c2;color:#ffffff;font-weight:800;font-size:15px;border-radius:4px;font-family:Arial,sans-serif;">
                in
              </span>
            </a>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.65;color:#4b5563;">
            This email and any files transmitted with it are confidential and intended solely for the authorized recipient (${escapeHtml(recipientEmail)}).
            If you have received this email in error, please disregard and delete it immediately. Unauthorized access, copying, or distribution of this verification code is strictly prohibited.
            The Code Brains (TCB) &bull; MSME Registered Enterprise (Govt. of India) &bull; Udyam Reg. No: UDYAM-BR-26-0248921 &bull; https://thecodebrains.com
          </p>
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
