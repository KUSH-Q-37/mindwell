import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { exerciseCompletions, exercises } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { exerciseCompleteSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Exercise not found", 404);

  const parsed = await parseBody(req, exerciseCompleteSchema);
  if (parsed.error) return parsed.error;

  const [exercise] = await db
    .select()
    .from(exercises)
    .where(eq(exercises.id, id))
    .limit(1);
  if (!exercise) return jsonError("Exercise not found", 404);

  const [completion] = await db
    .insert(exerciseCompletions)
    .values({
      userId: auth.user.id,
      exerciseId: exercise.id,
      durationMinutes: parsed.data.durationMinutes ?? exercise.duration,
    })
    .returning();

  return NextResponse.json(completion, { status: 201 });
}
