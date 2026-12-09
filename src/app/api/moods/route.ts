import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { journals, moodFactors, moods, users } from "@/db/schema";
import { calendarDayDiff, isoDateUTC, parseBody, requireAuth } from "@/lib/apiHelpers";
import { moodCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const entries = await db.query.moods.findMany({
    where: eq(moods.userId, auth.user.id),
    orderBy: [desc(moods.date)],
    with: { factors: true },
  });

  return NextResponse.json(entries);
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, moodCreateSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const entryDate = data.date ? new Date(data.date) : new Date();

  // Pull real sentiment score from user's recent journal entry (within 48 hours)
  const [recentJournal] = await db
    .select({ sentimentScore: journals.sentimentScore, createdAt: journals.createdAt })
    .from(journals)
    .where(eq(journals.userId, auth.user.id))
    .orderBy(desc(journals.createdAt))
    .limit(1);

  const journalSentimentScore =
    recentJournal &&
    recentJournal.sentimentScore !== null &&
    Date.now() - new Date(recentJournal.createdAt).getTime() <= 48 * 3600 * 1000
      ? recentJournal.sentimentScore
      : 0;

  const [created] = await db
    .insert(moods)
    .values({
      userId: auth.user.id,
      mood: data.mood,
      energy: data.energy,
      anxiety: data.anxiety,
      sleepHours: data.sleepHours,
      physicalActivity: data.physicalActivity,
      socialInteraction: data.socialInteraction,
      screenTimeHours: data.screenTimeHours,
      journalSentimentScore,
      activities: data.activities,
      notes: data.notes,
      date: entryDate,
    })
    .returning();

  if (data.factors.length > 0) {
    await db.insert(moodFactors).values(
      data.factors.map((f) => ({
        moodId: created.id,
        factor: f.factor,
        impact: f.impact,
      }))
    );
  }

  // DST-safe calendar date streak calculation
  const todayIso = isoDateUTC(entryDate);
  const [userRow] = await db.select().from(users).where(eq(users.id, auth.user.id)).limit(1);

  if (userRow) {
    let nextStreak = userRow.currentStreak;
    let shouldUpdateUser = false;

    if (!userRow.lastMoodDate) {
      nextStreak = 1;
      shouldUpdateUser = true;
    } else {
      const diff = calendarDayDiff(userRow.lastMoodDate, todayIso);
      if (diff === 1) {
        nextStreak = userRow.currentStreak + 1;
        shouldUpdateUser = true;
      } else if (diff > 1) {
        nextStreak = 1;
        shouldUpdateUser = true;
      }
    }

    if (shouldUpdateUser) {
      const nextLongest = Math.max(userRow.longestStreak, nextStreak);
      const badgeSet = new Set(userRow.badges ?? []);
      if (nextStreak >= 3) badgeSet.add("3-Day Streak");
      if (nextStreak >= 7) badgeSet.add("7-Day Zen Master");
      if (nextStreak >= 14) badgeSet.add("14-Day Mindful Leader");

      await db
        .update(users)
        .set({
          currentStreak: nextStreak,
          longestStreak: nextLongest,
          lastMoodDate: todayIso,
          badges: Array.from(badgeSet),
        })
        .where(eq(users.id, userRow.id));
    }
  }

  const fullEntry = await db.query.moods.findFirst({
    where: eq(moods.id, created.id),
    with: { factors: true },
  });

  return NextResponse.json(fullEntry, { status: 201 });
}
