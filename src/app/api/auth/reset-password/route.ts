import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { jsonError, parseBody } from "@/lib/apiHelpers";
import { verifyAndConsumeOtp } from "@/lib/otp";
import { resetPasswordSchema } from "@/lib/validators";

export async function POST(req: Request) {
  await ensureDatabaseReady();

  const parsed = await parseBody(req, resetPasswordSchema);
  if (parsed.error) return parsed.error;

  const { email, otp, newPassword } = parsed.data;

  const otpCheck = await verifyAndConsumeOtp({
    email,
    purpose: "reset-password",
    code: otp,
  });
  if (!otpCheck.ok) {
    return jsonError(otpCheck.error, 400);
  }

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!existing) {
    return jsonError("Account not found for this email", 404);
  }

  const passwordHash = await hashPassword(newPassword);
  await db
    .update(users)
    .set({ passwordHash, emailVerified: true })
    .where(eq(users.id, existing.id));

  return NextResponse.json({ reset: true });
}
