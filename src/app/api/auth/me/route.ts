import { NextResponse } from "next/server";
import { and, eq, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { exerciseCompletions, goals, journals, moods, users } from "@/db/schema";
import { clearSessionCookie, toSafeUser } from "@/lib/auth";
import { jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { profileUpdateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const userId = auth.user.id;
  const [userMoods, userJournals, userGoals, userExercises] = await Promise.all([
    db.select().from(moods).where(eq(moods.userId, userId)),
    db.select({ id: journals.id }).from(journals).where(eq(journals.userId, userId)),
    db.select({ id: goals.id, isCompleted: goals.isCompleted }).from(goals).where(eq(goals.userId, userId)),
    db.select({ id: exerciseCompletions.id, durationMinutes: exerciseCompletions.durationMinutes }).from(exerciseCompletions).where(eq(exerciseCompletions.userId, userId)),
  ]);

  const uniqueDays = new Set(userMoods.map((m) => new Date(m.date).toISOString().slice(0, 10)));
  const avgMood =
    userMoods.length > 0
      ? Number((userMoods.reduce((s, m) => s + m.mood, 0) / userMoods.length).toFixed(1))
      : 0;

  return NextResponse.json({
    user: auth.user,
    stats: {
      moodEntries: userMoods.length,
      averageMood: avgMood,
      exercisesCompleted: userExercises.length,
      exerciseMinutes: userExercises.reduce((s, e) => s + e.durationMinutes, 0),
      daysTracked: uniqueDays.size,
      journalsCount: userJournals.length,
      goalsTotal: userGoals.length,
      goalsCompleted: userGoals.filter((g) => g.isCompleted).length,
    },
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, profileUpdateSchema);
  if (parsed.error) return parsed.error;

  const { firstName, lastName, username, email, bio } = parsed.data;

  const conflict = await db
    .select({ id: users.id, email: users.email, username: users.username })
    .from(users)
    .where(
      and(
        ne(users.id, auth.user.id),
        or(eq(users.email, email), eq(users.username, username))
      )
    )
    .limit(1);

  if (conflict.length > 0) {
    if (conflict[0].email === email) {
      return jsonError("Email is already registered to another account", 409);
    }
    return jsonError("Username is already taken", 409);
  }

  const [updated] = await db
    .update(users)
    .set({
      firstName,
      lastName,
      username,
      email,
      bio,
      emailVerified:
        email === auth.user.email ? auth.user.emailVerified : false,
    })
    .where(eq(users.id, auth.user.id))
    .returning();

  return NextResponse.json({ user: toSafeUser(updated) });
}

export async function DELETE() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  await db.delete(users).where(eq(users.id, auth.user.id));
  await clearSessionCookie();

  return NextResponse.json({ deleted: true });
}
