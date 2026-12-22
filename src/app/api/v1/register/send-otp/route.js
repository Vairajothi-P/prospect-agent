import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { emailVerificationOtps, registeredAccounts } from "@/db/schema";
import {
  ensureRegistrationTables,
  generateOtpCode,
  hashOtp,
  sendOtpEmail
} from "@/lib/services/registrationService";

const RESEND_COOLDOWN_MS = 30 * 1000;

export async function POST(request) {
  try {
    await ensureRegistrationTables();
    const body = await request.json().catch(() => ({}));
    const accountId = String(body.accountId || "").trim();
    const email = String(body.email || "").trim().toLowerCase();

    if (!accountId && !email) {
      return NextResponse.json(
        { success: false, error: "Account ID or email is required." },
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
      return NextResponse.json(
        { success: true, alreadyVerified: true, message: "Email is already verified." }
      );
    }

    // Check resend cooldown
    const recentOtps = await db
      .select()
      .from(emailVerificationOtps)
      .where(eq(emailVerificationOtps.accountId, account.id))
      .orderBy(desc(emailVerificationOtps.createdAt))
      .limit(1);

    if (recentOtps.length > 0) {
      const elapsedMs = Date.now() - new Date(recentOtps[0].createdAt).getTime();
      if (elapsedMs < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsedMs) / 1000);
        return NextResponse.json(
          {
            success: false,
            error: `Please wait ${waitSec}s before requesting another code.`,
            retryAfterSeconds: waitSec
          },
          { status: 429 }
        );
      }
    }

    // Invalidate previous unconsumed OTPs
    await db
      .update(emailVerificationOtps)
      .set({ consumed: true })
      .where(
        and(
          eq(emailVerificationOtps.accountId, account.id),
          eq(emailVerificationOtps.consumed, false)
        )
      );

    // Issue and email new OTP
    const otp = generateOtpCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await db.insert(emailVerificationOtps).values({
      accountId: account.id,
      email: account.email,
      otpHash: hashOtp(otp, account.email),
      attempts: 0,
      maxAttempts: 5,
      consumed: false,
      expiresAt
    });

    await sendOtpEmail({
      email: account.email,
      fullName: account.fullName,
      otp
    });

    return NextResponse.json({
      success: true,
      expiresInSeconds: 600,
      message: `A new 6-digit verification code has been sent to ${account.email}.`
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to resend verification code." },
      { status: 500 }
    );
  }
}
