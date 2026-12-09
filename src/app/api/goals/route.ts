import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { goals, goalSteps } from "@/db/schema";
import { parseBody, requireAuth } from "@/lib/apiHelpers";
import { goalCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const list = await db.query.goals.findMany({
    where: eq(goals.userId, auth.user.id),
    orderBy: [desc(goals.createdAt)],
    with: {
      steps: {
        orderBy: [asc(goalSteps.position)],
      },
    },
  });

  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, goalCreateSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const completedCount = data.steps.filter((s) => s.isCompleted).length;
  const progress = Math.round((completedCount / data.steps.length) * 100);
  const isCompleted = progress === 100;

  const [created] = await db
    .insert(goals)
    .values({
      userId: auth.user.id,
      title: data.title,
      description: data.description,
      category: data.category,
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
      progress,
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    })
    .returning();

  await db.insert(goalSteps).values(
    data.steps.map((s, idx) => ({
      goalId: created.id,
      description: s.description,
      position: idx,
      isCompleted: s.isCompleted,
      completedAt: s.isCompleted ? new Date() : null,
    }))
  );

  const fullGoal = await db.query.goals.findFirst({
    where: eq(goals.id, created.id),
    with: { steps: { orderBy: [asc(goalSteps.position)] } },
  });

  return NextResponse.json(fullGoal, { status: 201 });
}
