import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { postUpdateSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const post = await db.query.posts.findFirst({
    where: eq(posts.id, id),
    with: {
      author: {
        columns: { id: true, username: true, firstName: true, lastName: true },
      },
      likes: { columns: { userId: true } },
      comments: {
        where: eq(comments.isHidden, false),
        with: {
          author: {
            columns: { id: true, username: true, firstName: true, lastName: true },
          },
        },
      },
    },
  });

  if (!post) return jsonError("Post not found", 404);

  if (!post.isApproved && post.userId !== auth.user.id && !auth.user.isAdmin) {
    return jsonError("This post is under moderation review", 403);
  }

  return NextResponse.json({
    id: post.id,
    userId: post.userId,
    title: post.title,
    content: post.content,
    tags: post.tags,
    isReported: post.isReported,
    isApproved: post.isApproved,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.author,
    likes: post.likes.map((l) => l.userId),
    comments: post.comments
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((c) => ({
        id: c.id,
        userId: c.userId,
        text: c.text,
        isReported: c.isReported,
        createdAt: c.createdAt,
        author: c.author,
      })),
  });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const parsed = await parseBody(req, postUpdateSchema);
  if (parsed.error) return parsed.error;

  const [existing] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!existing) return jsonError("Post not found", 404);
  if (existing.userId !== auth.user.id) return jsonError("Not authorized", 403);

  const [updated] = await db
    .update(posts)
    .set({
      title: parsed.data.title ?? existing.title,
      content: parsed.data.content ?? existing.content,
      tags: parsed.data.tags ?? existing.tags,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Post not found", 404);

  const [existing] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!existing) return jsonError("Post not found", 404);

  if (existing.userId !== auth.user.id && !auth.user.isAdmin) {
    return jsonError("Not authorized", 403);
  }

  await db.delete(posts).where(eq(posts.id, id));
  return NextResponse.json({ deleted: true });
}
