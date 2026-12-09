import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { passwordChangeSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, passwordChangeSchema);
  if (parsed.error) return parsed.error;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.user.id))
    .limit(1);

  if (!user) return jsonError("User not found", 404);

  const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return jsonError("Current password is incorrect", 400);
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.update(users).set({ passwordHash }).where(eq(users.id, auth.user.id));

  return NextResponse.json({ updated: true });
}
