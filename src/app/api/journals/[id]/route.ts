import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { journals } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { journalUpdateSchema } from "@/lib/validators";
import { analyzeJournalText } from "@/lib/ml/sentiment";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Journal entry not found", 404);

  const [entry] = await db
    .select()
    .from(journals)
    .where(and(eq(journals.id, id), eq(journals.userId, auth.user.id)))
    .limit(1);

  if (!entry) return jsonError("Journal entry not found", 404);
  return NextResponse.json(entry);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Journal entry not found", 404);

  const parsed = await parseBody(req, journalUpdateSchema);
  if (parsed.error) return parsed.error;

  const [existing] = await db
    .select()
    .from(journals)
    .where(and(eq(journals.id, id), eq(journals.userId, auth.user.id)))
    .limit(1);

  if (!existing) return jsonError("Journal entry not found", 404);

  const data = parsed.data;
  const nextContent = data.content ?? existing.content;
  const analysis = analyzeJournalText(nextContent);

  const [updated] = await db
    .update(journals)
    .set({
      title: data.title ?? existing.title,
      content: nextContent,
      tags: data.tags ?? existing.tags,
      mood: data.mood !== undefined ? data.mood : existing.mood,
      isPrivate: data.isPrivate !== undefined ? data.isPrivate : existing.isPrivate,
      sentimentScore:
        data.saveAnalysis === false ? null : analysis.sentiment.score,
      detectedEmotions:
        data.saveAnalysis === false
          ? null
          : analysis.emotions.map((e) => ({ name: e.name, score: e.score })),
      detectedThemes: data.saveAnalysis === false ? null : analysis.themes,
      updatedAt: new Date(),
    })
    .where(and(eq(journals.id, id), eq(journals.userId, auth.user.id)))
    .returning();

  return NextResponse.json({ entry: updated, analysis });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Journal entry not found", 404);

  const [deleted] = await db
    .delete(journals)
    .where(and(eq(journals.id, id), eq(journals.userId, auth.user.id)))
    .returning({ id: journals.id });

  if (!deleted) return jsonError("Journal entry not found", 404);
  return NextResponse.json({ deleted: true });
}
