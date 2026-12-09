import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts, users } from "@/db/schema";
import { isUuid, jsonError, requireAuth } from "@/lib/apiHelpers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("User not found", 404);

  const [member] = await db
    .select({
      id: users.id,
      username: users.username,
      firstName: users.firstName,
      lastName: users.lastName,
      bio: users.bio,
      badges: users.badges,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!member) return jsonError("User not found", 404);

  const userPosts = await db.query.posts.findMany({
    where: and(eq(posts.userId, id), eq(posts.isApproved, true)),
    orderBy: [desc(posts.createdAt)],
    with: {
      likes: true,
      comments: {
        where: eq(comments.isHidden, false),
      },
    },
  });

  return NextResponse.json({
    user: member,
    posts: userPosts.map((p) => ({
      id: p.id,
      title: p.title,
      content: p.content,
      tags: p.tags,
      createdAt: p.createdAt,
      likesCount: p.likes.length,
      commentsCount: p.comments.length,
    })),
  });
}
