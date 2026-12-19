import { NextResponse } from "next/server";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminUsers, auditLogs } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { ROLES, getSessionUser } from "@/lib/rbac";

export async function GET(request) {
  try {
    await ensureDatabaseSeeded();
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (
      currentUser.role !== ROLES.SUPER_ADMIN &&
      currentUser.role !== ROLES.ADMIN
    ) {
      return NextResponse.json(
        { success: false, error: "Only Super Admin and Admin can view audit logs." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const filterUserId = searchParams.get("userId") || "";
    const filterAction = searchParams.get("action") || "";
    const filterEntity = searchParams.get("entity") || "";
    const fromDate = searchParams.get("fromDate") || "";
    const toDate = searchParams.get("toDate") || "";
    const suspiciousOnly = searchParams.get("suspiciousOnly") === "true";

    const conditions = [];
    if (currentUser.role === ROLES.ADMIN) {
      conditions.push(eq(auditLogs.userId, currentUser.id));
    } else if (filterUserId) {
      conditions.push(eq(auditLogs.userId, filterUserId));
    }

    if (filterAction) conditions.push(eq(auditLogs.action, filterAction));
    if (filterEntity) conditions.push(eq(auditLogs.entity, filterEntity));
    if (suspiciousOnly) conditions.push(eq(auditLogs.isSuspicious, true));
    if (fromDate) {
      const d = new Date(fromDate);
      if (!Number.isNaN(d.getTime())) conditions.push(gte(auditLogs.createdAt, d));
    }
    if (toDate) {
      const d = new Date(toDate);
      if (!Number.isNaN(d.getTime())) {
        d.setHours(23, 59, 59, 999);
        conditions.push(lte(auditLogs.createdAt, d));
      }
    }

    const db = getDb();
    const logs = await db
      .select()
      .from(auditLogs)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(auditLogs.createdAt))
      .limit(200);

    let usersList = [];
    if (currentUser.role === ROLES.SUPER_ADMIN) {
      usersList = await db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          email: adminUsers.email,
          role: adminUsers.role
        })
        .from(adminUsers);
    }

    const suspiciousCount = logs.filter((l) => l.isSuspicious).length;

    return NextResponse.json({
      success: true,
      logs,
      users: usersList,
      suspiciousCount
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load audit logs" },
      { status: 500 }
    );
  }
}
