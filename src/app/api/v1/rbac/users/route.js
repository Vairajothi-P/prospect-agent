import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminUsers } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import {
  CREATABLE_ROLES,
  ROLES,
  canManageUserRole,
  deriveTeamForRole,
  getSessionUser,
  hashPassword
} from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

function sanitizeUser(u) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    team: u.team,
    createdBy: u.createdBy,
    isActive: Boolean(u.isActive),
    createdAt: u.createdAt,
    updatedAt: u.updatedAt
  };
}

export async function GET(request) {
  try {
    await ensureDatabaseSeeded();
    const scope = request?.nextUrl?.searchParams?.get("scope");
    const currentUser = await getSessionUser({
      cookiePriority: scope === "team" ? "teamOnly" : "admin"
    });
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (
      currentUser.role === ROLES.MARKETING_MEMBER ||
      currentUser.role === ROLES.SALES_MEMBER
    ) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const db = getDb();
    const allUsers = await db.select().from(adminUsers).orderBy(desc(adminUsers.createdAt));

    let visibleUsers = [];
    if (currentUser.role === ROLES.SUPER_ADMIN) {
      visibleUsers = allUsers.filter((u) => u.role !== ROLES.SUPER_ADMIN);
    } else if (currentUser.role === ROLES.ADMIN) {
      visibleUsers = allUsers.filter((u) =>
        [
          ROLES.MARKETING_ADMIN,
          ROLES.SALES_ADMIN,
          ROLES.MARKETING_MEMBER,
          ROLES.SALES_MEMBER
        ].includes(u.role)
      );
    } else if (currentUser.role === ROLES.MARKETING_ADMIN) {
      visibleUsers = allUsers.filter((u) => u.role === ROLES.MARKETING_MEMBER);
    } else if (currentUser.role === ROLES.SALES_ADMIN) {
      visibleUsers = allUsers.filter((u) => u.role === ROLES.SALES_MEMBER);
    }

    return NextResponse.json({
      success: true,
      currentUser,
      creatableRoles: CREATABLE_ROLES[currentUser.role] || [],
      users: visibleUsers.map(sanitizeUser)
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load users" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const password = String(body.password || "");
    const targetRole = String(body.role || "").trim();

    if (!email || !name || !password || !targetRole) {
      return NextResponse.json(
        { success: false, error: "Name, email, password, and role are required." },
        { status: 400 }
      );
    }

    if (!canManageUserRole(currentUser.role, targetRole)) {
      return NextResponse.json(
        {
          success: false,
          error: `Role '${currentUser.role}' is not allowed to create '${targetRole}'.`
        },
        { status: 403 }
      );
    }

    const db = getDb();
    const existing = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const id = `usr_${crypto.randomBytes(6).toString("hex")}`;
    const team = deriveTeamForRole(targetRole);
    const newUser = {
      id,
      email,
      passwordHash: hashPassword(password),
      name,
      role: targetRole,
      team,
      createdBy: currentUser.id,
      isActive: true
    };

    await db.insert(adminUsers).values(newUser);

    await logAuditEvent({
      user: currentUser,
      action: "user_create",
      entity: "user",
      entityId: id,
      newValue: { email, name, role: targetRole, team },
      request
    });

    return NextResponse.json({
      success: true,
      user: sanitizeUser({
        ...newUser,
        createdAt: new Date(),
        updatedAt: new Date()
      })
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create user" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    await ensureDatabaseSeeded();
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const userId = String(body.userId || "").trim();
    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required." }, { status: 400 });
    }

    const db = getDb();
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
    if (rows.length === 0) {
      return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
    }

    const targetUser = rows[0];
    if (!canManageUserRole(currentUser.role, targetUser.role)) {
      return NextResponse.json(
        {
          success: false,
          error: `Role '${currentUser.role}' cannot modify '${targetUser.role}'.`
        },
        { status: 403 }
      );
    }

    const updates = { updatedAt: new Date() };
    if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
    if (typeof body.name === "string" && body.name.trim()) updates.name = body.name.trim();
    if (typeof body.password === "string" && body.password.length >= 4) {
      updates.passwordHash = hashPassword(body.password);
    }

    const [updated] = await db
      .update(adminUsers)
      .set(updates)
      .where(eq(adminUsers.id, userId))
      .returning();

    await logAuditEvent({
      user: currentUser,
      action: typeof body.isActive === "boolean" ? "user_toggle" : "user_update",
      entity: "user",
      entityId: userId,
      oldValue: { isActive: targetUser.isActive, name: targetUser.name },
      newValue: { isActive: updated.isActive, name: updated.name },
      request
    });

    return NextResponse.json({ success: true, user: sanitizeUser(updated) });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await ensureDatabaseSeeded();
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = String(searchParams.get("userId") || "").trim();
    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required." }, { status: 400 });
    }

    const db = getDb();
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
    if (rows.length === 0) {
      return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
    }

    const targetUser = rows[0];
    const adminRemovingTeamMember =
      currentUser.role === ROLES.ADMIN &&
      [ROLES.MARKETING_MEMBER, ROLES.SALES_MEMBER].includes(targetUser.role);

    if (!canManageUserRole(currentUser.role, targetUser.role) && !adminRemovingTeamMember) {
      return NextResponse.json(
        {
          success: false,
          error: `Role '${currentUser.role}' cannot remove '${targetUser.role}'.`
        },
        { status: 403 }
      );
    }

    await db.delete(adminUsers).where(eq(adminUsers.id, userId));

    await logAuditEvent({
      user: currentUser,
      action: "user_delete",
      entity: "user",
      entityId: userId,
      oldValue: { email: targetUser.email, name: targetUser.name, role: targetUser.role },
      request
    });

    return NextResponse.json({ success: true, deletedId: userId });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to remove user" },
      { status: 500 }
    );
  }
}
