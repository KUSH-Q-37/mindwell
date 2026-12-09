import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { users } from "@/db/schema";
import { ensureSeededCatalog } from "@/db/seed";
import { setSessionCookie, signSessionToken, toSafeUser, verifyPassword } from "@/lib/auth";
import { jsonError, parseBody } from "@/lib/apiHelpers";
import { loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  await ensureDatabaseReady();
  await ensureSeededCatalog();

  const parsed = await parseBody(req, loginSchema);
  if (parsed.error) return parsed.error;

  const { email, password } = parsed.data;

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    return jsonError("Invalid email or password", 401);
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return jsonError("Invalid email or password", 401);
  }

  const [updated] = await db
    .update(users)
    .set({ lastLogin: new Date() })
    .where(eq(users.id, user.id))
    .returning();

  const token = await signSessionToken(user.id);
  await setSessionCookie(token);

  return NextResponse.json({ user: toSafeUser(updated ?? user) });
}
