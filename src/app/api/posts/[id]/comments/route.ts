import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { commentCreateSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const parsed = await parseBody(req, commentCreateSchema);
  if (parsed.error) return parsed.error;

  const [post] = await db
    .select({ id: posts.id, isApproved: posts.isApproved })
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);
  if (!post) return jsonError("Post not found", 404);
  if (!post.isApproved) {
    return jsonError("This post is hidden by moderation and cannot receive comments", 403);
  }

  await db.insert(comments).values({
    postId: id,
    userId: auth.user.id,
    text: parsed.data.text,
  });

  const updatedComments = await db.query.comments.findMany({
    where: and(eq(comments.postId, id), eq(comments.isHidden, false)),
    orderBy: [desc(comments.createdAt)],
    with: {
      author: {
        columns: { id: true, username: true, firstName: true, lastName: true },
      },
    },
  });

  return NextResponse.json(
    {
      comments: updatedComments.map((c) => ({
        id: c.id,
        userId: c.userId,
        text: c.text,
        isReported: c.isReported,
        createdAt: c.createdAt,
        author: c.author,
      })),
    },
    { status: 201 }
  );
}
