import {
  createSessionToken,
  ensureAdminUsersTable,
  isAdminAuthorized,
  type AdminAuthEnv,
  type AdminRole,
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
  if (!auth.ok || !auth.email) {
    return jsonResponse({ success: false, error: auth.error }, auth.status);
  }

  if (!env.DB) {
    return jsonResponse({ success: false, error: "D1 database not configured." }, 500);
  }

  await ensureAdminUsersTable(env.DB, env);

  const currentRole: AdminRole = auth.role || "admin";
  const isSuperAdmin = currentRole === "super_admin";

  if (request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT id, email, name, COALESCE(role, 'admin') as role, is_active, created_at FROM admin_users ORDER BY CASE WHEN role = 'super_admin' THEN 0 ELSE 1 END, created_at ASC"
    ).all();
    return jsonResponse({
      success: true,
      currentUser: {
        email: auth.email,
        name: auth.name || "Admin",
        role: currentRole,
      },
      users: results,
    });
  }

  if (request.method === "POST") {
    if (!isSuperAdmin) {
      return jsonResponse(
        { success: false, error: "Only Super Admins can add team members." },
        403
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      name?: string;
      role?: string;
    };
    const email = (body.email || "").trim().toLowerCase();
    const name = (body.name || "Admin").trim() || "Admin";
    const role: AdminRole = body.role === "super_admin" ? "super_admin" : "admin";

    if (!email || !email.includes("@")) {
      return jsonResponse({ success: false, error: "Valid email is required." }, 400);
    }

    const id = `adm_${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO admin_users (id, email, name, role, is_active, created_at)
       VALUES (?, ?, ?, ?, 1, ?)
       ON CONFLICT(email) DO UPDATE SET name = excluded.name, role = excluded.role, is_active = 1`
    )
      .bind(id, email, name, role, createdAt)
      .run();

    return jsonResponse({
      success: true,
      user: { id, email, name, role, is_active: 1, created_at: createdAt },
    });
  }

  if (request.method === "PATCH") {
    const body = (await request.json().catch(() => ({}))) as {
      id?: string;
      targetEmail?: string;
      name?: string;
      email?: string;
      role?: string;
      is_active?: number;
    };

    const targetEmail = (body.targetEmail || auth.email).trim().toLowerCase();
    const targetId = (body.id || "").trim();

    // Find target user
    const { results: found } = targetId
      ? await env.DB.prepare(
          "SELECT id, email, name, COALESCE(role, 'admin') as role, is_active FROM admin_users WHERE id = ? LIMIT 1"
        )
          .bind(targetId)
          .all<{ id: string; email: string; name: string; role: string; is_active: number }>()
      : await env.DB.prepare(
          "SELECT id, email, name, COALESCE(role, 'admin') as role, is_active FROM admin_users WHERE email = ? LIMIT 1"
        )
          .bind(targetEmail)
          .all<{ id: string; email: string; name: string; role: string; is_active: number }>();

    const existing = found[0];
    if (!existing) {
      return jsonResponse({ success: false, error: "Admin user not found." }, 404);
    }

    const isSelf = existing.email.toLowerCase() === auth.email.toLowerCase();

    // Regular admins can ONLY update their own name
    if (!isSuperAdmin) {
      if (!isSelf) {
        return jsonResponse(
          { success: false, error: "Only Super Admins can edit other users." },
          403
        );
      }
      if (
        (body.email && body.email.trim().toLowerCase() !== existing.email) ||
        (body.role && body.role !== existing.role) ||
        body.is_active !== undefined
      ) {
        return jsonResponse(
          { success: false, error: "Only Super Admins can change emails, roles, or status." },
          403
        );
      }

      const nextName = (body.name || "").trim();
      if (!nextName) {
        return jsonResponse({ success: false, error: "Name cannot be empty." }, 400);
      }

      await env.DB.prepare("UPDATE admin_users SET name = ? WHERE id = ?")
        .bind(nextName, existing.id)
        .run();

      return jsonResponse({
        success: true,
        user: { ...existing, name: nextName },
      });
    }

    // Super Admin can edit name, email, role, and is_active for any user
    const nextName = (body.name ?? existing.name).trim() || existing.name;
    const nextEmail = (body.email ?? existing.email).trim().toLowerCase();
    const nextRole: AdminRole =
      body.role === "super_admin"
        ? "super_admin"
        : body.role === "admin"
          ? "admin"
          : existing.role === "super_admin"
            ? "super_admin"
            : "admin";
    const nextActive =
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active;

    if (!nextEmail || !nextEmail.includes("@")) {
      return jsonResponse({ success: false, error: "Valid email is required." }, 400);
    }

    // Prevent removing the last active super_admin
    if (
      existing.role === "super_admin" &&
      (nextRole !== "super_admin" || nextActive === 0)
    ) {
      const { results: superCountRows } = await env.DB.prepare(
        "SELECT COUNT(*) as cnt FROM admin_users WHERE role = 'super_admin' AND is_active = 1"
      ).all<{ cnt: number }>();
      if (Number(superCountRows[0]?.cnt ?? 0) <= 1) {
        return jsonResponse(
          { success: false, error: "At least one active Super Admin is required." },
          400
        );
      }
    }

    await env.DB.prepare(
      "UPDATE admin_users SET name = ?, email = ?, role = ?, is_active = ? WHERE id = ?"
    )
      .bind(nextName, nextEmail, nextRole, nextActive, existing.id)
      .run();

    // If super admin updated their own email, issue a fresh session token for the new email
    let newToken: string | undefined;
    if (isSelf && nextEmail !== existing.email) {
      newToken = await createSessionToken(nextEmail, env);
    }

    return jsonResponse({
      success: true,
      newToken,
      user: {
        id: existing.id,
        email: nextEmail,
        name: nextName,
        role: nextRole,
        is_active: nextActive,
      },
    });
  }

  if (request.method === "DELETE") {
    if (!isSuperAdmin) {
      return jsonResponse(
        { success: false, error: "Only Super Admins can delete team members." },
        403
      );
    }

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
