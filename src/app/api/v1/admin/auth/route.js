import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq, gt, and } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminSessions, adminUsers } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { logAuditEvent } from "@/lib/audit";

const COOKIE_NAME = "admin_panel_session";

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    const db = getDb();
    const now = new Date();
    const rows = await db
      .select({
        token: adminSessions.token,
        userId: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        team: adminUsers.team,
        isActive: adminUsers.isActive
      })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
      .where(and(eq(adminSessions.token, token), gt(adminSessions.expiresAt, now)))
      .limit(1);

    if (
      rows.length === 0 ||
      !rows[0].isActive ||
      !["admin", "super_admin"].includes(rows[0].role || "admin")
    ) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: rows[0].userId,
        email: rows[0].email,
        name: rows[0].name,
        role: rows[0].role || "admin",
        team: rows[0].team ?? null
      }
    });
  } catch (err) {
    return NextResponse.json(
      { authenticated: false, error: err.message || "Auth check failed" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const db = getDb();
    const users = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    const passwordHash = hashPassword(password);
    if (users.length === 0 || users[0].passwordHash !== passwordHash) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = users[0];
    if (!user.isActive) {
      return NextResponse.json(
        { success: false, error: "This account has been disabled." },
        { status: 403 }
      );
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db.insert(adminSessions).values({
      token,
      adminUserId: user.id,
      role: user.role || "admin",
      team: user.team ?? null,
      expiresAt
    });

    await logAuditEvent({
      user,
      action: "login",
      entity: "auth",
      entityId: user.id,
      newValue: { role: user.role || "admin", team: user.team ?? null },
      request
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role || "admin",
        team: user.team ?? null
      }
    });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      expires: expiresAt
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Login failed" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const db = getDb();
      await db.delete(adminSessions).where(eq(adminSessions.token, token));
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set(COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Logout failed" },
      { status: 500 }
    );
  }
}
