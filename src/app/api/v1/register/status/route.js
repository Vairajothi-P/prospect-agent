import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { registeredAccounts } from "@/db/schema";
import {
  ensureRegistrationTables,
  sanitizeAccount
} from "@/lib/services/registrationService";

export async function GET(request) {
  try {
    await ensureRegistrationTables();
    const { searchParams } = new URL(request.url);
    const accountId = String(searchParams.get("accountId") || "").trim();

    if (!accountId) {
      return NextResponse.json(
        { success: false, error: "accountId query param is required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(registeredAccounts)
      .where(eq(registeredAccounts.id, accountId))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Registration session not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      account: sanitizeAccount(rows[0])
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load registration status." },
      { status: 500 }
    );
  }
}
