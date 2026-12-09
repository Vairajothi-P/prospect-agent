import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminSettings } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const rows = await db.select().from(adminSettings).limit(1);
    const settings = rows[0] || {
      adminName: "Admin Kumar",
      email: "admin@company.com",
      defaultStage: "marketing",
      notifyOnNewLead: true
    };
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load admin settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json().catch(() => ({}));
    const adminName = String(body.adminName || "").trim() || "Admin Kumar";
    const email = String(body.email || "").trim() || "admin@company.com";
    const defaultStage = ["marketing", "sales", "deal"].includes(body.defaultStage)
      ? body.defaultStage
      : "marketing";
    const notifyOnNewLead = Boolean(body.notifyOnNewLead);

    const db = getDb();
    const rows = await db.select().from(adminSettings).limit(1);

    let saved;
    if (rows.length === 0) {
      [saved] = await db
        .insert(adminSettings)
        .values({ adminName, email, defaultStage, notifyOnNewLead })
        .returning();
    } else {
      [saved] = await db
        .update(adminSettings)
        .set({
          adminName,
          email,
          defaultStage,
          notifyOnNewLead,
          updatedAt: new Date()
        })
        .where(eq(adminSettings.id, rows[0].id))
        .returning();
    }

    return NextResponse.json({ success: true, settings: saved });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to save admin settings" },
      { status: 500 }
    );
  }
}
