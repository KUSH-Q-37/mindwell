import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { journals } from "@/db/schema";
import { parseBody, requireAuth } from "@/lib/apiHelpers";
import { journalCreateSchema } from "@/lib/validators";
import { analyzeJournalText } from "@/lib/ml/sentiment";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const list = await db
    .select()
    .from(journals)
    .where(eq(journals.userId, auth.user.id))
    .orderBy(desc(journals.createdAt));

  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, journalCreateSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const analysis = analyzeJournalText(data.content);

  const [created] = await db
    .insert(journals)
    .values({
      userId: auth.user.id,
      title: data.title,
      content: data.content,
      tags: data.tags,
      mood: data.mood ?? null,
      sentimentScore: data.saveAnalysis ? analysis.sentiment.score : null,
      detectedEmotions: data.saveAnalysis
        ? analysis.emotions.map((e) => ({ name: e.name, score: e.score }))
        : null,
      detectedThemes: data.saveAnalysis ? analysis.themes : null,
      isPrivate: data.isPrivate,
    })
    .returning();

  return NextResponse.json(
    { entry: created, analysis },
    { status: 201 }
  );
}
