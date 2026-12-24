import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminSessions, adminUsers, registeredAccounts } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import {
  ROLES,
  SESSION_COOKIE_NAME,
  TEAM_COOKIE_NAME,
  getRedirectForRole,
  getSessionUser,
  isMarketingRole,
  isSalesRole,
  verifyPassword
} from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

function roleMatchesPortal(role, portal) {
  if (!portal) return true;
  if (portal === "super_admin") return role === ROLES.SUPER_ADMIN;
  if (portal === "admin") return role === ROLES.ADMIN;
  if (portal === "marketing") return isMarketingRole(role);
  if (portal === "sales") return isSalesRole(role);
  return false;
}

export async function GET(request) {
  const scope = request?.nextUrl?.searchParams?.get("scope");
  const user = await getSessionUser({
    cookiePriority: scope === "team" ? "teamOnly" : "team"
  });
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({
    authenticated: true,
    user,
    redirectTo: getRedirectForRole(user.role)
  });
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json().catch(() => ({}));
    const requestedTeam = String(body.team || "").trim().toLowerCase();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const db = getDb();
    const dbUsers = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (dbUsers.length === 0) {
      const regRows = await db
        .select()
        .from(registeredAccounts)
        .where(eq(registeredAccounts.email, email))
        .limit(1);

      if (regRows.length > 0 && verifyPassword(password, regRows[0].passwordHash)) {
        const reg = regRows[0];
        if (reg.status !== "active") {
          return NextResponse.json(
            { success: false, error: "Please complete registration before signing in." },
            { status: 403 }
          );
        }
        const [createdSuperAdmin] = await db
          .insert(adminUsers)
          .values({
            id: `reg_${reg.id}`,
            email: reg.email,
            name: reg.fullName || reg.businessName || "Super Admin",
            passwordHash: reg.passwordHash,
            role: ROLES.SUPER_ADMIN,
            team: null,
            isActive: true
          })
          .onConflictDoNothing()
          .returning();

        if (createdSuperAdmin) {
          dbUsers.push(createdSuperAdmin);
        } else {
          const fallbackRows = await db
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.email, email))
            .limit(1);
          dbUsers.push(...fallbackRows);
        }
      }
    }

    if (dbUsers.length > 0) {
      const user = dbUsers[0];
      if (!verifyPassword(password, user.passwordHash)) {
        return NextResponse.json(
          { success: false, error: "Invalid email or password." },
          { status: 401 }
        );
      }
      if (!user.isActive) {
        return NextResponse.json(
          { success: false, error: "Your account is disabled. Contact your admin." },
          { status: 403 }
        );
      }
      if (!roleMatchesPortal(user.role, requestedTeam)) {
        return NextResponse.json(
          {
            success: false,
            error: `This account (${user.role.replace("_", " ")}) cannot sign in from the ${requestedTeam} portal.`
          },
          { status: 403 }
        );
      }

      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await db.insert(adminSessions).values({
        token,
        adminUserId: user.id,
        role: user.role,
        team: user.team ?? null,
        expiresAt
      });

      await logAuditEvent({
        user,
        action: "login",
        entity: "auth",
        entityId: user.id,
        newValue: { role: user.role, team: user.team ?? null, portal: requestedTeam || "direct" },
        request
      });

      const redirectTo = getRedirectForRole(user.role);
      const res = NextResponse.json({
        success: true,
        team: user.team || (user.role === ROLES.SUPER_ADMIN ? "super_admin" : "admin"),
        redirectTo,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          team: user.team ?? null
        }
      });

      const cookieToSet =
        isMarketingRole(user.role) || isSalesRole(user.role)
          ? TEAM_COOKIE_NAME
          : SESSION_COOKIE_NAME;

      res.cookies.set(cookieToSet, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        expires: expiresAt
      });
      return res;
    }

    // Legacy .env fallback (preserves existing .env logins if configured)
    const adminEmail = String(process.env.ADMIN_LOGIN_EMAIL || "").trim().toLowerCase();
    const adminPassword = String(process.env.ADMIN_LOGIN_PASSWORD || "");
    const marketingEmail = String(process.env.MARKETING_TEAM_EMAIL || "").trim().toLowerCase();
    const marketingPassword = String(process.env.MARKETING_TEAM_PASSWORD || "");
    const salesEmail = String(process.env.SALES_TEAM_EMAIL || "").trim().toLowerCase();
    const salesPassword = String(process.env.SALES_TEAM_PASSWORD || "");

    if (
      (!requestedTeam || requestedTeam === "admin") &&
      adminEmail &&
      email === adminEmail &&
      password === adminPassword
    ) {
      return NextResponse.json({ success: true, team: "admin", redirectTo: "/admin-panel" });
    }

    if (
      (!requestedTeam || requestedTeam === "marketing") &&
      marketingEmail &&
      email === marketingEmail &&
      password === marketingPassword
    ) {
      return NextResponse.json({ success: true, team: "marketing", redirectTo: "/workspace/marketing" });
    }

    if (
      (!requestedTeam || requestedTeam === "sales") &&
      salesEmail &&
      email === salesEmail &&
      password === salesPassword
    ) {
      return NextResponse.json({ success: true, team: "sales", redirectTo: "/workspace/sales" });
    }

    return NextResponse.json(
      { success: false, error: "Invalid email or password." },
      { status: 401 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Team login failed." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const adminToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const teamToken = cookieStore.get(TEAM_COOKIE_NAME)?.value;
    const db = getDb();
    if (teamToken) {
      await db.delete(adminSessions).where(eq(adminSessions.token, teamToken));
    }
    const res = NextResponse.json({ success: true });
    if (teamToken) {
      res.cookies.delete(TEAM_COOKIE_NAME);
    } else if (adminToken) {
      await db.delete(adminSessions).where(eq(adminSessions.token, adminToken));
      res.cookies.delete(SESSION_COOKIE_NAME);
    }
    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Logout failed." },
      { status: 500 }
    );
  }
}
