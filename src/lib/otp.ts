import { and, desc, eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { emailOtps } from "@/db/schema";
import { isGmailSmtpConfigured, sendOtpEmail, type OtpPurpose } from "@/lib/mailer";
import {
  generateSixDigitOtp,
  hashOtpCode,
  verifyOtpCodeHash,
} from "@/lib/otpCrypto";

export { generateSixDigitOtp, hashOtpCode, verifyOtpCodeHash } from "@/lib/otpCrypto";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 45 * 1000;
const MAX_ATTEMPTS = 5;

export type IssueOtpResult =
  | { ok: true; expiresInSeconds: number }
  | { ok: false; status: 429 | 502 | 503; error: string };

export async function issueAndSendOtp(params: {
  email: string;
  purpose: OtpPurpose;
  name?: string;
}): Promise<IssueOtpResult> {
  if (!isGmailSmtpConfigured()) {
    return {
      ok: false,
      status: 503,
      error:
        "Gmail SMTP is not configured yet. Add GMAIL_USER and GMAIL_APP_PASSWORD to mindwell-next/.env and restart the server.",
    };
  }

  await ensureDatabaseReady();
  const normalizedEmail = params.email.toLowerCase().trim();

  // Prevent rapid OTP resend spam
  const [recent] = await db
    .select()
    .from(emailOtps)
    .where(
      and(
        eq(emailOtps.email, normalizedEmail),
        eq(emailOtps.purpose, params.purpose)
      )
    )
    .orderBy(desc(emailOtps.createdAt))
    .limit(1);

  if (recent) {
    const elapsedMs = Date.now() - new Date(recent.createdAt).getTime();
    if (elapsedMs < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsedMs) / 1000);
      return {
        ok: false,
        status: 429,
        error: `Please wait ${waitSec}s before requesting another verification code.`,
      };
    }
  }

  const code = generateSixDigitOtp();
  const codeHash = hashOtpCode(normalizedEmail, params.purpose, code);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  // Replace older unused OTPs for this (email, purpose)
  await db
    .delete(emailOtps)
    .where(
      and(
        eq(emailOtps.email, normalizedEmail),
        eq(emailOtps.purpose, params.purpose)
      )
    );

  const [inserted] = await db
    .insert(emailOtps)
    .values({
      email: normalizedEmail,
      purpose: params.purpose,
      codeHash,
      expiresAt,
      attempts: 0,
    })
    .returning();

  try {
    await sendOtpEmail({
      to: normalizedEmail,
      code,
      purpose: params.purpose,
      name: params.name,
    });
  } catch (err) {
    // Clean up record so user can fix credentials or retry without waiting 45s
    await db.delete(emailOtps).where(eq(emailOtps.id, inserted.id));
    console.error("Gmail SMTP send error:", err);
    return {
      ok: false,
      status: 502,
      error:
        "Failed to send email via Gmail SMTP. Check GMAIL_USER and your 16-character GMAIL_APP_PASSWORD.",
    };
  }

  return { ok: true, expiresInSeconds: OTP_TTL_MS / 1000 };
}

export async function verifyAndConsumeOtp(params: {
  email: string;
  purpose: OtpPurpose;
  code: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  await ensureDatabaseReady();
  const normalizedEmail = params.email.toLowerCase().trim();

  const [record] = await db
    .select()
    .from(emailOtps)
    .where(
      and(
        eq(emailOtps.email, normalizedEmail),
        eq(emailOtps.purpose, params.purpose)
      )
    )
    .orderBy(desc(emailOtps.createdAt))
    .limit(1);

  if (!record) {
    return {
      ok: false,
      error: "No active verification code found. Please request a new OTP.",
    };
  }

  if (new Date(record.expiresAt).getTime() <= Date.now()) {
    await db.delete(emailOtps).where(eq(emailOtps.id, record.id));
    return {
      ok: false,
      error: "Verification code has expired. Please request a new OTP.",
    };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    await db.delete(emailOtps).where(eq(emailOtps.id, record.id));
    return {
      ok: false,
      error: "Too many incorrect attempts. Please request a new OTP.",
    };
  }

  const matched = verifyOtpCodeHash(
    normalizedEmail,
    params.purpose,
    params.code,
    record.codeHash
  );

  if (!matched) {
    const nextAttempts = record.attempts + 1;
    if (nextAttempts >= MAX_ATTEMPTS) {
      await db.delete(emailOtps).where(eq(emailOtps.id, record.id));
      return {
        ok: false,
        error: "Too many incorrect attempts. Please request a new OTP.",
      };
    }

    await db
      .update(emailOtps)
      .set({ attempts: nextAttempts })
      .where(eq(emailOtps.id, record.id));

    const remaining = MAX_ATTEMPTS - nextAttempts;
    return {
      ok: false,
      error: `Invalid verification code (${remaining} ${remaining === 1 ? "attempt" : "attempts"} left).`,
    };
  }

  await db
    .delete(emailOtps)
    .where(
      and(
        eq(emailOtps.email, normalizedEmail),
        eq(emailOtps.purpose, params.purpose)
      )
    );

  return { ok: true };
}
