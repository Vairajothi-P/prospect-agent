import crypto from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminSessions, adminUsers, companyProfiles, registeredAccounts } from "@/db/schema";
import { ROLES, SESSION_COOKIE_NAME } from "@/lib/rbac";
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

    // Ensure registered user exists in admin_users with super_admin role & active session
    let sessionToken = null;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    try {
      const existingUsers = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, updated.email))
        .limit(1);

      let superAdminUser = existingUsers[0];
      if (!superAdminUser) {
        const [inserted] = await db
          .insert(adminUsers)
          .values({
            id: `reg_${updated.id}`,
            email: updated.email,
            name: updated.fullName || updated.businessName || "Super Admin",
            passwordHash: updated.passwordHash,
            role: ROLES.SUPER_ADMIN,
            team: null,
            isActive: true
          })
          .onConflictDoNothing()
          .returning();
        superAdminUser = inserted;
      }

      if (superAdminUser) {
        sessionToken = crypto.randomBytes(32).toString("hex");
        await db.insert(adminSessions).values({
          token: sessionToken,
          adminUserId: superAdminUser.id,
          role: superAdminUser.role,
          team: null,
          expiresAt
        });
      }
    } catch (userSyncErr) {
      console.warn("Super admin account sync skipped:", userSyncErr?.message || userSyncErr);
    }

    const res = NextResponse.json({
      success: true,
      message: "Account launched successfully.",
      redirectTo: "/super-admin",
      account: sanitizeAccount(updated)
    });

    if (sessionToken) {
      res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        expires: expiresAt
      });
    }

    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to launch account." },
      { status: 500 }
    );
  }
}
