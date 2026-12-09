import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { users } from "@/db/schema";
import { jsonError, parseBody } from "@/lib/apiHelpers";
import { isGmailSmtpConfigured } from "@/lib/mailer";
import { issueAndSendOtp } from "@/lib/otp";
import { sendOtpSchema } from "@/lib/validators";

export async function POST(req: Request) {
  await ensureDatabaseReady();

  const parsed = await parseBody(req, sendOtpSchema);
  if (parsed.error) return parsed.error;

  const { email, purpose, username, firstName } = parsed.data;

  if (purpose === "register") {
    const existing = await db
      .select({ id: users.id, email: users.email, username: users.username })
      .from(users)
      .where(
        username
          ? or(eq(users.email, email), eq(users.username, username))
          : eq(users.email, email)
      )
      .limit(1);

    if (existing.length > 0) {
      if (existing[0].email === email) {
        return jsonError("An account with this email already exists", 409);
      }
      return jsonError("Username is already taken", 409);
    }

    const result = await issueAndSendOtp({ email, purpose, name: firstName });
    if (!result.ok) {
      return jsonError(result.error, result.status);
    }

    return NextResponse.json({
      sent: true,
      expiresInSeconds: result.expiresInSeconds,
      message: "6-digit verification code sent via Gmail SMTP.",
    });
  }

  // reset-password: do not disclose whether an email is registered
  const [account] = await db
    .select({ id: users.id, firstName: users.firstName })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!isGmailSmtpConfigured()) {
    return jsonError(
      "Gmail SMTP is not configured yet. Add GMAIL_USER and GMAIL_APP_PASSWORD to mindwell-next/.env and restart the server.",
      503
    );
  }

  if (!account) {
    return NextResponse.json({
      sent: true,
      expiresInSeconds: 600,
      message:
        "If an account matches this email, a 6-digit password reset code has been sent.",
    });
  }

  const result = await issueAndSendOtp({
    email,
    purpose,
    name: account.firstName,
  });
  if (!result.ok) {
    return jsonError(result.error, result.status);
  }

  return NextResponse.json({
    sent: true,
    expiresInSeconds: result.expiresInSeconds,
    message:
      "If an account matches this email, a 6-digit password reset code has been sent.",
  });
}
