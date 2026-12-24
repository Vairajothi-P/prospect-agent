import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { companyProfiles, registeredAccounts } from "@/db/schema";
import {
  detectCardBrand,
  ensureRegistrationTables,
  sanitizeAccount
} from "@/lib/services/registrationService";

export async function POST(request) {
  try {
    await ensureRegistrationTables();
    const body = await request.json().catch(() => ({}));
    const accountId = String(body.accountId || "").trim();
    const cardName = String(body.cardName || "").trim();
    const cleanCard = String(body.cardNumber || "").replace(/\D/g, "");
    const expiry = String(body.expiry || "").trim();
    const cvv = String(body.cvv || "").replace(/\D/g, "");
    const gst = String(body.gst || "").trim();
    const lawfulUse = Boolean(body.lawfulUse);

    if (!accountId) {
      return NextResponse.json(
        { success: false, error: "Registration session missing. Please restart from Step 1." },
        { status: 400 }
      );
    }
    if (!cardName) {
      return NextResponse.json(
        { success: false, field: "cardName", error: "Name on card is required." },
        { status: 400 }
      );
    }
    if (!/^\d{13,19}$/.test(cleanCard)) {
      return NextResponse.json(
        { success: false, field: "cardNumber", error: "Enter the full card number." },
        { status: 400 }
      );
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      return NextResponse.json(
        { success: false, field: "expiry", error: "Use the format MM/YY." },
        { status: 400 }
      );
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      return NextResponse.json(
        { success: false, field: "cvv", error: "Enter the 3 or 4 digit code." },
        { status: 400 }
      );
    }
    if (!lawfulUse) {
      return NextResponse.json(
        { success: false, field: "lawfulUse", error: "Please confirm lawful data usage to continue." },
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
        { success: false, error: "Registration account not found." },
        { status: 404 }
      );
    }

    const account = rows[0];
    if (!account.emailVerified) {
      return NextResponse.json(
        { success: false, error: "Please verify your email before launching." },
        { status: 403 }
      );
    }

    const now = new Date();
    const cardLast4 = cleanCard.slice(-4);
    const cardBrand = detectCardBrand(cleanCard);

    const [updated] = await db
      .update(registeredAccounts)
      .set({
        cardHolderName: cardName,
        cardLast4,
        cardBrand,
        cardExpiry: expiry,
        gstNumber: gst,
        lawfulUseAccepted: true,
        status: "active",
        currentStep: 7,
        launchedAt: now,
        updatedAt: now
      })
      .where(eq(registeredAccounts.id, account.id))
      .returning();

    // Sync newly launched business into company_profiles (best-effort)
    try {
      if (updated.businessName) {
        const industries = updated.targetIndustry
          ? updated.targetIndustry.split(",").map((s) => s.trim()).filter(Boolean)
          : updated.industry
            ? [updated.industry]
            : [];
        const locations = updated.targetLocation
          ? updated.targetLocation.split(",").map((s) => s.trim()).filter(Boolean)
          : updated.country
            ? [updated.country]
            : [];
        const customerTypes = updated.targetTitles
          ? updated.targetTitles.split(",").map((s) => s.trim()).filter(Boolean)
          : [];

        await db.insert(companyProfiles).values({
          name: updated.businessName,
          description: updated.sellDescription || `${updated.businessName} (${updated.industry})`,
          website: updated.website || "",
          targetIndustries: industries,
          targetLocations: locations,
          targetCustomerTypes: customerTypes
        });
      }
    } catch (syncErr) {
      console.warn("Company profile sync skipped:", syncErr?.message || syncErr);
    }

    return NextResponse.json({
      success: true,
      message: "Account launched successfully.",
      account: sanitizeAccount(updated)
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to launch account." },
      { status: 500 }
    );
  }
}
