import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { emailVerificationOtps, registeredAccounts } from "@/db/schema";
import {
  ensureRegistrationTables,
  hashOtp,
  sanitizeAccount,
  timingSafeEqualHex
} from "@/lib/services/registrationService";

export async function POST(request) {
  try {
    await ensureRegistrationTables();
    const body = await request.json().catch(() => ({}));
    const accountId = String(body.accountId || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const otp = String(body.otp || "").replace(/\D/g, "");

    if (!accountId && !email) {
      return NextResponse.json(
        { success: false, error: "Registration session missing. Please restart from Step 1." },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { success: false, field: "otp", error: "Enter all 6 digits." },
        { status: 400 }
      );
    }

    const db = getDb();
    const accounts = await db
      .select()
      .from(registeredAccounts)
      .where(
        accountId
          ? eq(registeredAccounts.id, accountId)
          : eq(registeredAccounts.email, email)
      )
      .limit(1);

    if (accounts.length === 0) {
      return NextResponse.json(
        { success: false, error: "Registration account not found. Please start from Step 1." },
        { status: 404 }
      );
    }

    const account = accounts[0];
    if (account.emailVerified) {
      return NextResponse.json({
        success: true,
        alreadyVerified: true,
        account: sanitizeAccount(account)
      });
    }

    const otps = await db
      .select()
      .from(emailVerificationOtps)
      .where(
        and(
          eq(emailVerificationOtps.accountId, account.id),
          eq(emailVerificationOtps.consumed, false)
        )
      )
      .orderBy(desc(emailVerificationOtps.createdAt))
      .limit(1);

    if (otps.length === 0) {
      return NextResponse.json(
        {
          success: false,
          field: "otp",
          error: "No active verification code found. Please click resend the code."
        },
        { status: 400 }
      );
    }

    const otpRow = otps[0];
    if (new Date(otpRow.expiresAt).getTime() < Date.now()) {
      await db
        .update(emailVerificationOtps)
        .set({ consumed: true })
        .where(eq(emailVerificationOtps.id, otpRow.id));
      return NextResponse.json(
        {
          success: false,
          field: "otp",
          error: "This verification code has expired. Please resend the code."
        },
        { status: 400 }
      );
    }

    if (otpRow.attempts >= otpRow.maxAttempts) {
      await db
        .update(emailVerificationOtps)
        .set({ consumed: true })
        .where(eq(emailVerificationOtps.id, otpRow.id));
      return NextResponse.json(
        {
          success: false,
          field: "otp",
          error: "Too many incorrect attempts. Please request a new code."
        },
        { status: 429 }
      );
    }

    const expectedHash = hashOtp(otp, account.email);
    const isValid = timingSafeEqualHex(otpRow.otpHash, expectedHash);

    if (!isValid) {
      const nextAttempts = otpRow.attempts + 1;
      const remaining = Math.max(0, otpRow.maxAttempts - nextAttempts);
      await db
        .update(emailVerificationOtps)
        .set({
          attempts: nextAttempts,
          consumed: remaining === 0
        })
        .where(eq(emailVerificationOtps.id, otpRow.id));

      return NextResponse.json(
        {
          success: false,
          field: "otp",
          error:
            remaining > 0
              ? `Invalid verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
              : "Too many incorrect attempts. Please resend the code."
        },
        { status: 400 }
      );
    }

    const now = new Date();
    await db
      .update(emailVerificationOtps)
      .set({ consumed: true })
      .where(eq(emailVerificationOtps.id, otpRow.id));

    const [updated] = await db
      .update(registeredAccounts)
      .set({
        emailVerified: true,
        emailVerifiedAt: now,
        status: "onboarding",
        currentStep: Math.max(Number(account.currentStep || 2), 3),
        updatedAt: now
      })
      .where(eq(registeredAccounts.id, account.id))
      .returning();

    return NextResponse.json({
      success: true,
      message: "Email verified successfully.",
      account: sanitizeAccount(updated)
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "OTP verification failed." },
      { status: 500 }
    );
  }
}
