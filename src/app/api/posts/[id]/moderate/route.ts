import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAdmin } from "@/lib/apiHelpers";
import { moderationActionSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const parsed = await parseBody(req, moderationActionSchema);
  if (parsed.error) return parsed.error;

  const [updated] = await db
    .update(posts)
    .set({
      isApproved: parsed.data.isApproved,
      isReported: false,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id))
    .returning({ id: posts.id });

  if (!updated) return jsonError("Post not found", 404);
  return NextResponse.json({
    msg: parsed.data.isApproved ? "Post approved" : "Post rejected",
  });
}
