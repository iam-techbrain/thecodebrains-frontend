import {
  ensureAdminUsersTable,
  isAdminAuthorized,
  type AdminAuthEnv,
  type D1Database,
} from "../../../lib/adminAuth";

interface UsersEnv extends AdminAuthEnv {
  DB?: D1Database;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestAdminUsers(context: {
  request: Request;
  env: UsersEnv;
}): Promise<Response> {
  const { request, env } = context;

  const auth = await isAdminAuthorized(request, env);
  if (!auth.ok) {
    return jsonResponse({ success: false, error: auth.error }, auth.status);
  }

  if (!env.DB) {
    return jsonResponse({ success: false, error: "D1 database not configured." }, 500);
  }

  await ensureAdminUsersTable(env.DB, env);

  if (request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT id, email, name, is_active, created_at FROM admin_users ORDER BY created_at ASC"
    ).all();
    return jsonResponse({ success: true, users: results });
  }

  if (request.method === "POST") {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      name?: string;
    };
    const email = (body.email || "").trim().toLowerCase();
    const name = (body.name || "Admin").trim() || "Admin";

    if (!email || !email.includes("@")) {
      return jsonResponse({ success: false, error: "Valid email is required." }, 400);
    }

    const id = `adm_${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO admin_users (id, email, name, is_active, created_at)
       VALUES (?, ?, ?, 1, ?)
       ON CONFLICT(email) DO UPDATE SET name = excluded.name, is_active = 1`
    )
      .bind(id, email, name, createdAt)
      .run();

    return jsonResponse({
      success: true,
      user: { id, email, name, is_active: 1, created_at: createdAt },
    });
  }

  if (request.method === "DELETE") {
    const url = new URL(request.url);
    const email = (url.searchParams.get("email") || "").trim().toLowerCase();

    if (!email) {
      return jsonResponse({ success: false, error: "Email is required." }, 400);
    }
    if (email === auth.email) {
      return jsonResponse(
        { success: false, error: "You cannot remove your own active admin email." },
        400
      );
    }

    await env.DB.prepare("DELETE FROM admin_users WHERE email = ?").bind(email).run();
    return jsonResponse({ success: true, removedEmail: email });
  }

  return jsonResponse({ success: false, error: "Method Not Allowed" }, 405);
}
