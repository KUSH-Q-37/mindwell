import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { exerciseCompletions, goals, journals, moods } from "@/db/schema";
import { requireAuth } from "@/lib/apiHelpers";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const userId = auth.user.id;
  const [userMoods, userJournals, userGoals, userCompletions] = await Promise.all([
    db.select().from(moods).where(eq(moods.userId, userId)).orderBy(desc(moods.date)),
    db.select().from(journals).where(eq(journals.userId, userId)).orderBy(desc(journals.createdAt)),
    db.query.goals.findMany({
      where: eq(goals.userId, userId),
      with: { steps: true },
    }),
    db
      .select()
      .from(exerciseCompletions)
      .where(eq(exerciseCompletions.userId, userId))
      .orderBy(desc(exerciseCompletions.completedAt)),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    user: auth.user,
    moods: userMoods,
    journals: userJournals,
    goals: userGoals,
    exerciseCompletions: userCompletions,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mindwell-export-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
