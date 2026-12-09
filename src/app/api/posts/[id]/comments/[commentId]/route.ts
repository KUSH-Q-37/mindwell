import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAdmin, requireAuth } from "@/lib/apiHelpers";
import { moderationActionSchema } from "@/lib/validators";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id, commentId } = await context.params;
  if (!isUuid(id) || !isUuid(commentId)) return jsonError("Comment not found", 404);

  const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!post) return jsonError("Post not found", 404);

  const [comment] = await db
    .select()
    .from(comments)
    .where(and(eq(comments.id, commentId), eq(comments.postId, id)))
    .limit(1);
  if (!comment) return jsonError("Comment not found", 404);

  if (
    comment.userId !== auth.user.id &&
    post.userId !== auth.user.id &&
    !auth.user.isAdmin
  ) {
    return jsonError("Not authorized", 403);
  }

  await db.delete(comments).where(eq(comments.id, commentId));

  const remaining = await db.query.comments.findMany({
    where: and(eq(comments.postId, id), eq(comments.isHidden, false)),
    orderBy: [desc(comments.createdAt)],
    with: {
      author: {
        columns: { id: true, username: true, firstName: true, lastName: true },
      },
    },
  });

  return NextResponse.json({
    comments: remaining.map((c) => ({
      id: c.id,
      userId: c.userId,
      text: c.text,
      isReported: c.isReported,
      createdAt: c.createdAt,
      author: c.author,
    })),
  });
}

// Report comment
export async function PUT(
  _req: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id, commentId } = await context.params;
  if (!isUuid(id) || !isUuid(commentId)) return jsonError("Comment not found", 404);

  const [updated] = await db
    .update(comments)
    .set({ isReported: true })
    .where(and(eq(comments.id, commentId), eq(comments.postId, id)))
    .returning();

  if (!updated) return jsonError("Comment not found", 404);
  return NextResponse.json({ msg: "Comment reported for moderation review" });
}

// Moderate reported comment (Admin only)
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id, commentId } = await context.params;
  if (!isUuid(id) || !isUuid(commentId)) return jsonError("Comment not found", 404);

  const parsed = await parseBody(req, moderationActionSchema);
  if (parsed.error) return parsed.error;

  const [updated] = await db
    .update(comments)
    .set({
      isHidden: !parsed.data.isApproved,
      isReported: false,
    })
    .where(and(eq(comments.id, commentId), eq(comments.postId, id)))
    .returning();

  if (!updated) return jsonError("Comment not found", 404);
  return NextResponse.json({
    msg: parsed.data.isApproved ? "Comment approved" : "Comment hidden",
  });
}
