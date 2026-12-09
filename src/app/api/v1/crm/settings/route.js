import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { crmIntegrationSettings } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();
    const rows = await db.select().from(crmIntegrationSettings).limit(1);
    const settings = rows[0] || {
      webhookUrl: "",
      apiKey: "pk_live_pibi_98a2f4b1d7c0",
      odooConfig: {
        url: "",
        db: "",
        username: "",
        apiKey: "",
        enabled: false
      }
    };
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load CRM settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json().catch(() => ({}));
    const webhookUrl = String(body.webhookUrl || "").trim();
    const apiKey = String(body.apiKey || "").trim() || "pk_live_pibi_98a2f4b1d7c0";
    const odoo = body.odoo || body.odooConfig || {};
    const odooConfig = {
      url: String(odoo.url || "").trim(),
      db: String(odoo.db || "").trim(),
      username: String(odoo.username || "").trim(),
      apiKey: String(odoo.apiKey || "").trim(),
      enabled: Boolean(odoo.enabled)
    };

    const db = getDb();
    const rows = await db.select().from(crmIntegrationSettings).limit(1);

    let saved;
    if (rows.length === 0) {
      [saved] = await db
        .insert(crmIntegrationSettings)
        .values({ webhookUrl, apiKey, odooConfig })
        .returning();
    } else {
      [saved] = await db
        .update(crmIntegrationSettings)
        .set({
          webhookUrl,
          apiKey,
          odooConfig,
          updatedAt: new Date()
        })
        .where(eq(crmIntegrationSettings.id, rows[0].id))
        .returning();
    }

    return NextResponse.json({ success: true, settings: saved });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to save CRM settings" },
      { status: 500 }
    );
  }
}
