import crypto from "crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminSessions, adminUsers } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";

export const SESSION_COOKIE_NAME = "admin_panel_session";
export const TEAM_COOKIE_NAME = "team_portal_session";

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  MARKETING_ADMIN: "marketing_admin",
  MARKETING_MEMBER: "marketing_member",
  SALES_ADMIN: "sales_admin",
  SALES_MEMBER: "sales_member"
};

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  marketing_admin: "Marketing Team Admin",
  marketing_member: "Marketing Member",
  sales_admin: "Sales Team Admin",
  sales_member: "Sales Member"
};

export const CREATABLE_ROLES = {
  super_admin: ["admin"],
  admin: ["marketing_admin", "sales_admin"],
  marketing_admin: ["marketing_member"],
  sales_admin: ["sales_member"],
  marketing_member: [],
  sales_member: []
};

export function deriveTeamForRole(role) {
  if (role === ROLES.MARKETING_ADMIN || role === ROLES.MARKETING_MEMBER) return "marketing";
  if (role === ROLES.SALES_ADMIN || role === ROLES.SALES_MEMBER) return "sales";
  return null;
}

export function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

export function verifyPassword(password, storedHash) {
  const hashStr = String(storedHash || "");
  if (!hashStr) return false;
  if (hashStr.includes(":")) {
    const [salt, keyHex] = hashStr.split(":");
    if (!salt || !keyHex) return false;
    try {
      const derived = crypto.scryptSync(String(password), salt, 64);
      const expected = Buffer.from(keyHex, "hex");
      return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }
  return hashStr === hashPassword(password);
}

export function canManageUserRole(actorRole, targetRole) {
  const allowed = CREATABLE_ROLES[actorRole] || [];
  return allowed.includes(targetRole);
}

export function getRedirectForRole(role) {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return "/super-admin";
    case ROLES.ADMIN:
      return "/admin-panel";
    case ROLES.MARKETING_ADMIN:
      return "/workspace/marketing/admin";
    case ROLES.MARKETING_MEMBER:
      return "/workspace/marketing/member";
    case ROLES.SALES_ADMIN:
      return "/workspace/sales/admin";
    case ROLES.SALES_MEMBER:
      return "/workspace/sales/member";
    default:
      return "/";
  }
}

export function isMarketingRole(role) {
  return role === ROLES.MARKETING_ADMIN || role === ROLES.MARKETING_MEMBER;
}

export function isSalesRole(role) {
  return role === ROLES.SALES_ADMIN || role === ROLES.SALES_MEMBER;
}

export function isTeamAdmin(role) {
  return role === ROLES.MARKETING_ADMIN || role === ROLES.SALES_ADMIN;
}

export function isMember(role) {
  return role === ROLES.MARKETING_MEMBER || role === ROLES.SALES_MEMBER;
}

export async function getSessionUser({ cookiePriority = "admin" } = {}) {
  try {
    await ensureDatabaseSeeded();
    const cookieStore = await cookies();
    const order =
      cookiePriority === "teamOnly"
        ? [TEAM_COOKIE_NAME]
        : cookiePriority === "team"
          ? [TEAM_COOKIE_NAME, SESSION_COOKIE_NAME]
          : [SESSION_COOKIE_NAME, TEAM_COOKIE_NAME];

    const tokens = order
      .map((name) => cookieStore.get(name)?.value)
      .filter(Boolean);
    if (tokens.length === 0) return null;

    const db = getDb();
    const now = new Date();
    for (const token of tokens) {
      const rows = await db
        .select({
          token: adminSessions.token,
          sessionRole: adminSessions.role,
          sessionTeam: adminSessions.team,
          id: adminUsers.id,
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

      if (rows.length > 0 && rows[0].isActive) {
        const row = rows[0];
        return {
          id: row.id,
          email: row.email,
          name: row.name,
          role: row.role || row.sessionRole || ROLES.ADMIN,
          team: row.team ?? row.sessionTeam ?? null,
          isActive: Boolean(row.isActive)
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function canAccessStageLead(user, lead) {
  if (!user) return true; // Preserves unauthenticated local/test scripts when no session cookie is used
  const role = user.role;
  const stage = String(lead?.stage || "");
  const isSalesLead = stage.startsWith("sales_") || stage === "deals_won";
  const isMarketingLead = !isSalesLead;

  if (role === ROLES.SUPER_ADMIN) return false; // Super Admin is read-only for day-to-day leads
  if (role === ROLES.ADMIN) return true;
  if (role === ROLES.MARKETING_ADMIN) {
    return lead.assignedTeam === "marketing" || isMarketingLead;
  }
  if (role === ROLES.SALES_ADMIN) {
    return lead.assignedTeam === "sales" || isSalesLead;
  }
  if (role === ROLES.MARKETING_MEMBER) {
    return isMarketingLead && lead.assignedTo === user.id;
  }
  if (role === ROLES.SALES_MEMBER) {
    return isSalesLead && lead.assignedTo === user.id;
  }
  return false;
}
