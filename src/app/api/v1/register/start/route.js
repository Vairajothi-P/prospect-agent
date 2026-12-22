import crypto from "crypto";
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { getDb } from "@/db/index";
import { adminUsers, emailVerificationOtps, registeredAccounts } from "@/db/schema";
import { ROLES, hashPassword as rbacHashPassword } from "@/lib/rbac";
import {
  ensureRegistrationTables,
  generateOtpCode,
  hashOtp,
  hashPassword,
  sanitizeAccount,
  sendOtpEmail
} from "@/lib/services/registrationService";

export async function POST(request) {
  try {
    await ensureRegistrationTables();
    const body = await request.json().catch(() => ({}));
    const fullName = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const terms = Boolean(body.terms);

    if (!fullName) {
      return NextResponse.json(
        { success: false, field: "name", error: "Full name is required." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, field: "email", error: "Enter a valid email, like you@company.com." },
        { status: 400 }
      );
    }
    if (!password || password.length < 8) {
      return NextResponse.json(
        { success: false, field: "password", error: "Use at least 8 characters." },
        { status: 400 }
      );
    }
    if (!terms) {
      return NextResponse.json(
        { success: false, field: "terms", error: "Please accept the Terms of Use and Privacy Policy." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existingRows = await db
      .select()
      .from(registeredAccounts)
      .where(eq(registeredAccounts.email, email))
      .limit(1);

    let account;
    const passwordHash = hashPassword(password);
    const now = new Date();

    if (existingRows.length > 0) {
      const existing = existingRows[0];
      if (existing.status === "active") {
        return NextResponse.json(
          {
            success: false,
            field: "email",
            error: "An account with this email already exists. Please sign in."
          },
          { status: 409 }
        );
      }

      const [updated] = await db
        .update(registeredAccounts)
        .set({
          fullName,
          passwordHash,
          termsAccepted: true,
          emailVerified: false,
          emailVerifiedAt: null,
          currentStep: 2,
          status: "pending_verification",
          updatedAt: now
        })
        .where(eq(registeredAccounts.id, existing.id))
        .returning();
      account = updated;
    } else {
      const id = `reg_${crypto.randomBytes(10).toString("hex")}`;
      const [inserted] = await db
        .insert(registeredAccounts)
        .values({
          id,
          fullName,
          email,
          passwordHash,
          termsAccepted: true,
          emailVerified: false,
          currentStep: 2,
          status: "pending_verification"
        })
        .returning();
      account = inserted;
    }

    // Prepare Super Admin account in admin_users (inactive until registration completes)
    try {
      const existingAdmin = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);
      if (existingAdmin.length === 0) {
        await db.insert(adminUsers).values({
          id: `usr_${account.id}`,
          email,
          passwordHash: rbacHashPassword(password),
          name: fullName,
          role: ROLES.SUPER_ADMIN,
          team: null,
          isActive: false
        });
      } else if (!existingAdmin[0].isActive) {
        await db
          .update(adminUsers)
          .set({
            name: fullName,
            passwordHash: rbacHashPassword(password),
            role: ROLES.SUPER_ADMIN,
            team: null,
            updatedAt: now
          })
          .where(eq(adminUsers.id, existingAdmin[0].id));
      }
    } catch (adminErr) {
      console.warn("Super Admin prep skipped:", adminErr?.message || adminErr);
    }

    // Invalidate any previous unused OTPs for this account
    await db
      .update(emailVerificationOtps)
      .set({ consumed: true })
      .where(
        and(
          eq(emailVerificationOtps.accountId, account.id),
          eq(emailVerificationOtps.consumed, false)
        )
      );

    // Generate & persist fresh hashed 6-digit OTP (10 min expiry)
    const otp = generateOtpCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await db.insert(emailVerificationOtps).values({
      accountId: account.id,
      email,
      otpHash: hashOtp(otp, email),
      attempts: 0,
      maxAttempts: 5,
      consumed: false,
      expiresAt
    });

    // Send OTP via SMTP
    await sendOtpEmail({ email, fullName, otp });

    return NextResponse.json({
      success: true,
      accountId: account.id,
      email: account.email,
      currentStep: 2,
      expiresInSeconds: 600,
      message: `A 6-digit verification code has been sent to ${email}.`,
      account: sanitizeAccount(account)
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to start registration and send verification code."
      },
      { status: 500 }
    );
  }
}
