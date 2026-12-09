import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { users } from "@/db/schema";
import { ensureSeededCatalog } from "@/db/seed";
import { hashPassword, setSessionCookie, signSessionToken, toSafeUser } from "@/lib/auth";
import { jsonError, parseBody } from "@/lib/apiHelpers";
import { verifyAndConsumeOtp } from "@/lib/otp";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  await ensureDatabaseReady();
  await ensureSeededCatalog();

  const parsed = await parseBody(req, registerSchema);
  if (parsed.error) return parsed.error;

  const { username, email, password, firstName, lastName, otp } = parsed.data;

  const existing = await db
    .select({ id: users.id, email: users.email, username: users.username })
    .from(users)
    .where(or(eq(users.email, email), eq(users.username, username)))
    .limit(1);

  if (existing.length > 0) {
    if (existing[0].email === email) {
      return jsonError("An account with this email already exists", 409);
    }
    return jsonError("Username is already taken", 409);
  }

  const otpCheck = await verifyAndConsumeOtp({
    email,
    purpose: "register",
    code: otp,
  });
  if (!otpCheck.ok) {
    return jsonError(otpCheck.error, 400);
  }

  const passwordHash = await hashPassword(password);
  const [created] = await db
    .insert(users)
    .values({
      username,
      email,
      passwordHash,
      firstName,
      lastName,
      emailVerified: true,
      isAdmin: false,
    })
    .returning();

  const token = await signSessionToken(created.id);
  await setSessionCookie(token);

  return NextResponse.json({ user: toSafeUser(created) }, { status: 201 });
}
