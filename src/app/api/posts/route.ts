import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { parseBody, requireAuth } from "@/lib/apiHelpers";
import { postCreateSchema } from "@/lib/validators";

function formatPost(post: {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  isReported: boolean;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
  };
  likes: Array<{ userId: string }>;
  comments: Array<{
    id: string;
    userId: string;
    text: string;
    isReported: boolean;
    isHidden: boolean;
    createdAt: Date;
    author: {
      id: string;
      username: string;
      firstName: string;
      lastName: string;
    };
  }>;
}) {
  return {
    id: post.id,
    userId: post.userId,
    title: post.title,
    content: post.content,
    tags: post.tags,
    isReported: post.isReported,
    isApproved: post.isApproved,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: {
      id: post.author.id,
      username: post.author.username,
      firstName: post.author.firstName,
      lastName: post.author.lastName,
    },
    likes: post.likes.map((l) => l.userId),
    comments: post.comments
      .filter((c) => !c.isHidden)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((c) => ({
        id: c.id,
        userId: c.userId,
        text: c.text,
        isReported: c.isReported,
        createdAt: c.createdAt,
        author: {
          id: c.author.id,
          username: c.author.username,
          firstName: c.author.firstName,
          lastName: c.author.lastName,
        },
      })),
  };
}

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const list = await db.query.posts.findMany({
    where: eq(posts.isApproved, true),
    orderBy: [desc(posts.createdAt)],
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

  return NextResponse.json(list.map(formatPost));
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, postCreateSchema);
  if (parsed.error) return parsed.error;

  const [created] = await db
    .insert(posts)
    .values({
      userId: auth.user.id,
      title: parsed.data.title,
      content: parsed.data.content,
      tags: parsed.data.tags,
      isApproved: true,
      isReported: false,
    })
    .returning();

  const fullPost = await db.query.posts.findFirst({
    where: eq(posts.id, created.id),
    with: {
      author: {
        columns: { id: true, username: true, firstName: true, lastName: true },
      },
      likes: { columns: { userId: true } },
      comments: {
        with: {
          author: {
            columns: { id: true, username: true, firstName: true, lastName: true },
          },
        },
      },
    },
  });

  return NextResponse.json(fullPost ? formatPost(fullPost) : created, { status: 201 });
}
