import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { isUuid, jsonError, requireAuth } from "@/lib/apiHelpers";

export async function PUT(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const [updated] = await db
    .update(posts)
    .set({ isReported: true })
    .where(eq(posts.id, id))
    .returning({ id: posts.id });

  if (!updated) return jsonError("Post not found", 404);
  return NextResponse.json({ msg: "Post reported for moderation review" });
}
