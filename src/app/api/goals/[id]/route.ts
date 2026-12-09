import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { goals, goalSteps } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { goalUpdateSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Goal not found", 404);

  const goal = await db.query.goals.findFirst({
    where: and(eq(goals.id, id), eq(goals.userId, auth.user.id)),
    with: { steps: { orderBy: [asc(goalSteps.position)] } },
  });

  if (!goal) return jsonError("Goal not found", 404);
  return NextResponse.json(goal);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Goal not found", 404);

  const parsed = await parseBody(req, goalUpdateSchema);
  if (parsed.error) return parsed.error;

  const existing = await db.query.goals.findFirst({
    where: and(eq(goals.id, id), eq(goals.userId, auth.user.id)),
    with: { steps: { orderBy: [asc(goalSteps.position)] } },
  });
  if (!existing) return jsonError("Goal not found", 404);

  const data = parsed.data;
  let nextProgress = existing.progress;
  let nextCompleted = existing.isCompleted;
  let nextCompletedAt = existing.completedAt;

  if (data.steps) {
    await db.delete(goalSteps).where(eq(goalSteps.goalId, id));
    await db.insert(goalSteps).values(
      data.steps.map((s, idx) => ({
        goalId: id,
        description: s.description,
        position: idx,
        isCompleted: s.isCompleted,
        completedAt: s.isCompleted ? new Date() : null,
      }))
    );

    const completedCount = data.steps.filter((s) => s.isCompleted).length;
    nextProgress = Math.round((completedCount / data.steps.length) * 100);
    nextCompleted = nextProgress === 100;
    nextCompletedAt = nextCompleted ? new Date() : null;
  }

  if (data.isCompleted !== undefined) {
    nextCompleted = data.isCompleted;
    nextCompletedAt = data.isCompleted ? new Date() : null;
    if (data.isCompleted) nextProgress = 100;
  }

  await db
    .update(goals)
    .set({
      title: data.title ?? existing.title,
      description: data.description ?? existing.description,
      category: data.category ?? existing.category,
      targetDate:
        data.targetDate !== undefined
          ? data.targetDate
            ? new Date(data.targetDate)
            : null
          : existing.targetDate,
      progress: nextProgress,
      isCompleted: nextCompleted,
      completedAt: nextCompletedAt,
      updatedAt: new Date(),
    })
    .where(and(eq(goals.id, id), eq(goals.userId, auth.user.id)));

  const updated = await db.query.goals.findFirst({
    where: eq(goals.id, id),
    with: { steps: { orderBy: [asc(goalSteps.position)] } },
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
  if (!isUuid(id)) return jsonError("Goal not found", 404);

  const [deleted] = await db
    .delete(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, auth.user.id)))
    .returning({ id: goals.id });

  if (!deleted) return jsonError("Goal not found", 404);
  return NextResponse.json({ deleted: true });
}
