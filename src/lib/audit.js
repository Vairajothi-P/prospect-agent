import { getDb } from "@/db/index";
import { auditLogs } from "@/db/schema";

export function extractClientIp(request) {
  if (!request) return "";
  const forwarded = request.headers?.get?.("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers?.get?.("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export async function logAuditEvent({
  user,
  action,
  entity = "lead",
  entityId = "",
  oldValue = null,
  newValue = null,
  request = null,
  isSuspicious = false
}) {
  try {
    if (!user?.id) return;
    const db = getDb();
    await db.insert(auditLogs).values({
      userId: String(user.id),
      userEmail: String(user.email || ""),
      userName: String(user.name || ""),
      role: String(user.role || "admin"),
      action: String(action),
      entity: String(entity),
      entityId: String(entityId || ""),
      oldValue: oldValue ?? null,
      newValue: newValue ?? null,
      ip: extractClientIp(request),
      isSuspicious: Boolean(isSuspicious)
    });
  } catch (err) {
    console.error("Failed to log audit event:", err?.message || err);
  }
}
