import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { exerciseCompletions } from "@/db/schema";
import { requireAuth } from "@/lib/apiHelpers";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const rows = await db.query.exerciseCompletions.findMany({
    where: eq(exerciseCompletions.userId, auth.user.id),
    orderBy: [desc(exerciseCompletions.completedAt)],
    with: {
      exercise: {
        columns: { id: true, title: true, category: true, duration: true },
      },
    },
  });

  const totalMinutes = rows.reduce((sum, r) => sum + r.durationMinutes, 0);

  return NextResponse.json({
    completedCount: rows.length,
    totalMinutes,
    lastCompletedAt: rows[0]?.completedAt ?? null,
    history: rows.slice(0, 15).map((r) => ({
      id: r.id,
      exerciseId: r.exerciseId,
      title: r.exercise.title,
      category: r.exercise.category,
      durationMinutes: r.durationMinutes,
      completedAt: r.completedAt,
    })),
  });
}
