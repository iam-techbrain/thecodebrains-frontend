// Web Crypto-based OTP-only admin authentication & D1 user verification for Cloudflare Workers

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ success: boolean }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  exec?(query: string): Promise<unknown>;
}

export interface AdminAuthEnv {
  DB?: D1Database;
  ADMIN_EMAIL?: string;
  SESSION_SECRET?: string;
  BREVO_API_KEY?: string;
}

export type AdminRole = "super_admin" | "admin";

const CREATE_ADMIN_USERS_SQL = `
  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT 'Admin',
    role TEXT NOT NULL DEFAULT 'admin',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`;

export function getAllowedAdminEmails(env: AdminAuthEnv): string[] {
  return (env.ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function ensureAdminUsersTable(
  db: D1Database,
  env: AdminAuthEnv
): Promise<void> {
  await db.prepare(CREATE_ADMIN_USERS_SQL).run();

  // Safely add role column for existing databases created before role support
  try {
    await db
      .prepare("ALTER TABLE admin_users ADD COLUMN role TEXT NOT NULL DEFAULT 'admin'")
      .run();
  } catch {
    /* column already exists */
  }

  // Bootstrap initial admin emails from ADMIN_EMAIL only when table is empty
  const { results } = await db
    .prepare("SELECT COUNT(*) as cnt FROM admin_users")
    .all<{ cnt: number }>();
  const count = Number(results[0]?.cnt ?? 0);

  if (count === 0) {
    const seedEmails = getAllowedAdminEmails(env);
    for (let i = 0; i < seedEmails.length; i++) {
      const email = seedEmails[i];
      const role: AdminRole = i === 0 ? "super_admin" : "admin";
      await db
        .prepare(
          "INSERT OR IGNORE INTO admin_users (id, email, name, role, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)"
        )
        .bind(
          `adm_${crypto.randomUUID()}`,
          email,
          i === 0 ? "Afzal Alam" : "Admin",
          role,
          new Date().toISOString()
        )
        .run();
    }
    return;
  }

  // Ensure at least one super_admin exists if migrating from older schema
  const { results: superRows } = await db
    .prepare("SELECT COUNT(*) as cnt FROM admin_users WHERE role = 'super_admin' AND is_active = 1")
    .all<{ cnt: number }>();
  if (Number(superRows[0]?.cnt ?? 0) === 0) {
    const seedEmails = getAllowedAdminEmails(env);
    if (seedEmails.length > 0) {
      await db
        .prepare("UPDATE admin_users SET role = 'super_admin' WHERE email = ?")
        .bind(seedEmails[0])
        .run();
    }
    // Fallback: promote earliest active admin if still none
    const { results: recheck } = await db
      .prepare("SELECT COUNT(*) as cnt FROM admin_users WHERE role = 'super_admin' AND is_active = 1")
      .all<{ cnt: number }>();
    if (Number(recheck[0]?.cnt ?? 0) === 0) {
      await db
        .prepare(
          "UPDATE admin_users SET role = 'super_admin' WHERE id = (SELECT id FROM admin_users WHERE is_active = 1 ORDER BY created_at ASC LIMIT 1)"
        )
        .run();
    }
  }
}

export async function findActiveAdminUser(
  email: string,
  db: D1Database,
  env: AdminAuthEnv
): Promise<{ id: string; email: string; name: string; role: AdminRole } | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  await ensureAdminUsersTable(db, env);
  const { results } = await db
    .prepare(
      "SELECT id, email, name, role FROM admin_users WHERE email = ? AND is_active = 1 LIMIT 1"
    )
    .bind(normalized)
    .all<{ id: string; email: string; name: string; role?: string }>();

  const row = results[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name || "Admin",
    role: row.role === "super_admin" ? "super_admin" : "admin",
  };
}

export function getSessionSecret(env: AdminAuthEnv): string {
  return env.SESSION_SECRET?.trim() || env.BREVO_API_KEY?.trim() || "";
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacSign(payloadB64: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64)
  );
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createSessionToken(
  email: string,
  env: AdminAuthEnv,
  ttlSeconds = 86400
): Promise<string> {
  const secret = getSessionSecret(env);
  if (!secret) {
    throw new Error("Missing SESSION_SECRET or BREVO_API_KEY for signing sessions.");
  }
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
  const payloadB64 = btoa(payload);
  const sig = await hmacSign(payloadB64, secret);
  return `tcb_sess_${payloadB64}.${sig}`;
}

export async function verifySessionToken(
  token: string,
  expectedEmail: string,
  env: AdminAuthEnv
): Promise<{
  valid: boolean;
  email?: string;
  name?: string;
  role?: AdminRole;
}> {
  if (!token.startsWith("tcb_sess_") || !env.DB) return { valid: false };
  const secret = getSessionSecret(env);
  if (!secret) return { valid: false };

  const raw = token.slice("tcb_sess_".length);
  const dotIdx = raw.lastIndexOf(".");
  if (dotIdx <= 0) return { valid: false };

  const payloadB64 = raw.slice(0, dotIdx);
  const providedSig = raw.slice(dotIdx + 1);
  const expectedSig = await hmacSign(payloadB64, secret);

  if (providedSig !== expectedSig) return { valid: false };

  try {
    const parsed = JSON.parse(atob(payloadB64)) as { email?: string; exp?: number };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false };
    }
    if (!parsed.email) return { valid: false };
    if (expectedEmail && parsed.email !== expectedEmail.trim().toLowerCase()) {
      return { valid: false };
    }

    const activeUser = await findActiveAdminUser(parsed.email, env.DB, env);
    if (!activeUser) return { valid: false };

    return {
      valid: true,
      email: activeUser.email,
      name: activeUser.name,
      role: activeUser.role,
    };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthorized(
  request: Request,
  env: AdminAuthEnv
): Promise<{
  ok: boolean;
  status: number;
  error?: string;
  email?: string;
  name?: string;
  role?: AdminRole;
}> {
  if (!env.DB) {
    return { ok: false, status: 500, error: "Cloudflare D1 database (DB) not configured." };
  }

  const url = new URL(request.url);
  const providedToken =
    request.headers.get("x-admin-token") || url.searchParams.get("token") || "";
  const providedEmail = (request.headers.get("x-admin-email") || "").trim().toLowerCase();

  if (!providedToken || !providedToken.startsWith("tcb_sess_")) {
    return { ok: false, status: 401, error: "Please sign in with Email OTP." };
  }

  const check = await verifySessionToken(providedToken, providedEmail, env);
  if (!check.valid || !check.email) {
    return {
      ok: false,
      status: 401,
      error: "Session expired or email not authorized. Please sign in with OTP.",
    };
  }

  return {
    ok: true,
    status: 200,
    email: check.email,
    name: check.name || "Admin",
    role: check.role || "admin",
  };
}
