import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { requireAdmin } from "@/lib/apiHelpers";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [reportedPosts, reportedComments] = await Promise.all([
    db.query.posts.findMany({
      where: eq(posts.isReported, true),
      orderBy: [desc(posts.updatedAt)],
      with: {
        author: {
          columns: { id: true, username: true, firstName: true, lastName: true },
        },
      },
    }),
    db.query.comments.findMany({
      where: eq(comments.isReported, true),
      orderBy: [desc(comments.createdAt)],
      with: {
        author: {
          columns: { id: true, username: true, firstName: true, lastName: true },
        },
        post: {
          columns: { id: true, title: true },
        },
      },
    }),
  ]);

  return NextResponse.json({
    posts: reportedPosts,
    comments: reportedComments,
  });
}
