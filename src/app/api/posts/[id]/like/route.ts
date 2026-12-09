import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { postLikes, posts } from "@/db/schema";
import { isUuid, jsonError, requireAuth } from "@/lib/apiHelpers";

export async function PUT(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const [post] = await db
    .select({ id: posts.id, isApproved: posts.isApproved })
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);
  if (!post) return jsonError("Post not found", 404);
  if (!post.isApproved) {
    return jsonError("This post is hidden by moderation and cannot receive likes", 403);
  }

  const existing = await db
    .select()
    .from(postLikes)
    .where(and(eq(postLikes.postId, id), eq(postLikes.userId, auth.user.id)))
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(postLikes)
      .where(and(eq(postLikes.postId, id), eq(postLikes.userId, auth.user.id)));
  } else {
    await db.insert(postLikes).values({ postId: id, userId: auth.user.id });
  }

  const allLikes = await db
    .select({ userId: postLikes.userId })
    .from(postLikes)
    .where(eq(postLikes.postId, id));

  return NextResponse.json({ likes: allLikes.map((l) => l.userId) });
}
