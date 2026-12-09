import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { goals, journals, moods } from "@/db/schema";
import { requireAuth } from "@/lib/apiHelpers";
import { predictNextDayMood } from "@/lib/ml/moodPredictor";
import { forecastMoodTrends } from "@/lib/ml/forecaster";
import { computeWellnessSummary } from "@/lib/ml/insights";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const userId = auth.user.id;
  const [userMoods, userJournals, userGoals] = await Promise.all([
    db.select().from(moods).where(eq(moods.userId, userId)).orderBy(asc(moods.date)),
    db.select().from(journals).where(eq(journals.userId, userId)),
    db.query.goals.findMany({
      where: eq(goals.userId, userId),
      with: { steps: true },
    }),
  ]);

  const prediction = predictNextDayMood(userMoods);
  const forecast = forecastMoodTrends(userMoods);
  const wellness = computeWellnessSummary({
    moods: userMoods,
    journals: userJournals,
    goals: userGoals,
  });

  return NextResponse.json({
    prediction,
    forecast,
    wellness,
  });
}
