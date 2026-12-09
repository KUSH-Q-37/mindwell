import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { goals, goalSteps } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { goalStepToggleSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Goal not found", 404);

  const parsed = await parseBody(req, goalStepToggleSchema);
  if (parsed.error) return parsed.error;

  const goal = await db.query.goals.findFirst({
    where: and(eq(goals.id, id), eq(goals.userId, auth.user.id)),
    with: { steps: { orderBy: [asc(goalSteps.position)] } },
  });
  if (!goal) return jsonError("Goal not found", 404);

  const targetStep = goal.steps.find((s) => s.id === parsed.data.stepId);
  if (!targetStep) return jsonError("Step not found", 404);

  await db
    .update(goalSteps)
    .set({
      isCompleted: parsed.data.isCompleted,
      completedAt: parsed.data.isCompleted ? new Date() : null,
    })
    .where(eq(goalSteps.id, parsed.data.stepId));

  const updatedSteps = await db
    .select()
    .from(goalSteps)
    .where(eq(goalSteps.goalId, id))
    .orderBy(asc(goalSteps.position));

  const completedCount = updatedSteps.filter((s) => s.isCompleted).length;
  const progress =
    updatedSteps.length > 0 ? Math.round((completedCount / updatedSteps.length) * 100) : 0;
  const isCompleted = progress === 100;

  await db
    .update(goals)
    .set({
      progress,
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(goals.id, id));

  const fullGoal = await db.query.goals.findFirst({
    where: eq(goals.id, id),
    with: { steps: { orderBy: [asc(goalSteps.position)] } },
  });

  return NextResponse.json(fullGoal);
}
