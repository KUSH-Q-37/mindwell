import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { exercises } from "@/db/schema";
import {
  isUuid,
  jsonError,
  parseBody,
  requireAdmin,
  requireAuth,
} from "@/lib/apiHelpers";
import { exerciseUpdateSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Exercise not found", 404);

  const [exercise] = await db
    .select()
    .from(exercises)
    .where(eq(exercises.id, id))
    .limit(1);

  if (!exercise) return jsonError("Exercise not found", 404);
  return NextResponse.json(exercise);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Exercise not found", 404);

  const parsed = await parseBody(req, exerciseUpdateSchema);
  if (parsed.error) return parsed.error;

  const [existing] = await db
    .select()
    .from(exercises)
    .where(eq(exercises.id, id))
    .limit(1);
  if (!existing) return jsonError("Exercise not found", 404);

  const d = parsed.data;
  const [updated] = await db
    .update(exercises)
    .set({
      title: d.title ?? existing.title,
      description: d.description ?? existing.description,
      category: d.category ?? existing.category,
      duration: d.duration ?? existing.duration,
      steps: d.steps ?? existing.steps,
      benefits: d.benefits ?? existing.benefits,
    })
    .where(eq(exercises.id, id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Exercise not found", 404);

  const [deleted] = await db
    .delete(exercises)
    .where(eq(exercises.id, id))
    .returning({ id: exercises.id });

  if (!deleted) return jsonError("Exercise not found", 404);
  return NextResponse.json({ deleted: true });
}
