import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { moodFactors, moods } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { moodUpdateSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Mood entry not found", 404);

  const entry = await db.query.moods.findFirst({
    where: and(eq(moods.id, id), eq(moods.userId, auth.user.id)),
    with: { factors: true },
  });

  if (!entry) return jsonError("Mood entry not found", 404);
  return NextResponse.json(entry);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Mood entry not found", 404);

  const parsed = await parseBody(req, moodUpdateSchema);
  if (parsed.error) return parsed.error;

  const existing = await db.query.moods.findFirst({
    where: and(eq(moods.id, id), eq(moods.userId, auth.user.id)),
  });
  if (!existing) return jsonError("Mood entry not found", 404);

  const data = parsed.data;
  const updatePayload: Partial<typeof moods.$inferInsert> = {};
  if (data.mood !== undefined) updatePayload.mood = data.mood;
  if (data.energy !== undefined) updatePayload.energy = data.energy;
  if (data.anxiety !== undefined) updatePayload.anxiety = data.anxiety;
  if (data.sleepHours !== undefined) updatePayload.sleepHours = data.sleepHours;
  if (data.physicalActivity !== undefined) updatePayload.physicalActivity = data.physicalActivity;
  if (data.socialInteraction !== undefined) updatePayload.socialInteraction = data.socialInteraction;
  if (data.screenTimeHours !== undefined) updatePayload.screenTimeHours = data.screenTimeHours;
  if (data.activities !== undefined) updatePayload.activities = data.activities;
  if (data.notes !== undefined) updatePayload.notes = data.notes;

  if (Object.keys(updatePayload).length > 0) {
    await db
      .update(moods)
      .set(updatePayload)
      .where(and(eq(moods.id, id), eq(moods.userId, auth.user.id)));
  }

  if (data.factors !== undefined) {
    await db.delete(moodFactors).where(eq(moodFactors.moodId, id));
    if (data.factors.length > 0) {
      await db.insert(moodFactors).values(
        data.factors.map((f) => ({
          moodId: id,
          factor: f.factor,
          impact: f.impact,
        }))
      );
    }
  }

  const updated = await db.query.moods.findFirst({
    where: eq(moods.id, id),
    with: { factors: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Mood entry not found", 404);

  const [deleted] = await db
    .delete(moods)
    .where(and(eq(moods.id, id), eq(moods.userId, auth.user.id)))
    .returning({ id: moods.id });

  if (!deleted) return jsonError("Mood entry not found", 404);
  return NextResponse.json({ deleted: true });
}
