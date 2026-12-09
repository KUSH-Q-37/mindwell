import { count } from "drizzle-orm";
import { closeDb, db, ensureDatabaseReady } from "./index";
import {
  exercises,
  goals,
  goalSteps,
  journals,
  moodFactors,
  moods,
  postLikes,
  posts,
  comments,
  resources,
  users,
} from "./schema";
import { defaultExercises, defaultResources } from "./seedData";
import { hashPassword } from "../lib/auth";
import { analyzeJournalText } from "../lib/ml/sentiment";

let defaultSeedPromise: Promise<void> | null = null;

/**
 * Ensures reference resources and exercises exist when the database is fresh.
 * Runs at most once per server process when tables are empty.
 */
export async function ensureSeededCatalog(): Promise<void> {
  if (!defaultSeedPromise) {
    defaultSeedPromise = (async () => {
      await ensureDatabaseReady();
      const [{ value: resCount }] = await db.select({ value: count() }).from(resources);
      if (Number(resCount) === 0) {
        await db.insert(resources).values(defaultResources);
      }

      const [{ value: exCount }] = await db.select({ value: count() }).from(exercises);
      if (Number(exCount) === 0) {
        await db.insert(exercises).values(defaultExercises);
      }
    })();
  }
  await defaultSeedPromise;
}

export async function runFullSeed(options?: { reset?: boolean }): Promise<void> {
  await ensureDatabaseReady();

  if (options?.reset) {
    await db.delete(comments);
    await db.delete(postLikes);
    await db.delete(posts);
    await db.delete(goalSteps);
    await db.delete(goals);
    await db.delete(journals);
    await db.delete(moodFactors);
    await db.delete(moods);
    await db.delete(exercises);
    await db.delete(resources);
    await db.delete(users);
  }

  await ensureSeededCatalog();

  const [{ value: existingUsers }] = await db.select({ value: count() }).from(users);
  if (Number(existingUsers) > 0 && !options?.reset) {
    console.log("Database already contains users; skipping demo user creation (pass --reset to overwrite).");
    return;
  }

  const adminPass = await hashPassword("password123");
  const memberPass = await hashPassword("password123");

  const [adminUser] = await db
    .insert(users)
    .values({
      username: "admin",
      email: "admin@example.com",
      passwordHash: adminPass,
      firstName: "Elena",
      lastName: "Vance",
      bio: "Clinical wellness coordinator and MindWell platform moderator.",
      emailVerified: true,
      isAdmin: true,
      currentStreak: 7,
      longestStreak: 14,
      lastMoodDate: new Date().toISOString().slice(0, 10),
      badges: ["3-Day Streak", "7-Day Zen Master"],
    })
    .returning();

  const [memberUser] = await db
    .insert(users)
    .values({
      username: "alex",
      email: "alex@example.com",
      passwordHash: memberPass,
      firstName: "Alex",
      lastName: "Rivera",
      bio: "Building consistent sleep and mindfulness routines.",
      emailVerified: true,
      isAdmin: false,
      currentStreak: 4,
      longestStreak: 9,
      lastMoodDate: new Date().toISOString().slice(0, 10),
      badges: ["3-Day Streak"],
    })
    .returning();

  // Create 21 days of realistic correlated mood history for both demo accounts
  const now = new Date();
  const sampleActivitySets = [
    ["Exercise", "Meditation", "Reading"],
    ["Work", "Outdoors"],
    ["Family Time", "Cooking"],
    ["Study", "Gaming"],
    ["Exercise", "Social Event"],
  ];

  for (const targetUser of [adminUser, memberUser]) {
    for (let daysAgo = 20; daysAgo >= 0; daysAgo--) {
      const entryDate = new Date(now);
      entryDate.setUTCDate(now.getUTCDate() - daysAgo);
      entryDate.setUTCHours(10, 0, 0, 0);

      const sleep = Number((6.2 + ((20 - daysAgo) % 5) * 0.45).toFixed(1));
      const activity = daysAgo % 3 === 0 ? 15 : 40;
      const anxiety = Math.max(1, Math.min(8, Math.round(7 - (sleep - 5.5) * 1.4)));
      const social = Number((1.5 + ((daysAgo + 1) % 4) * 0.9).toFixed(1));
      const screen = Number((5.5 - activity * 0.04).toFixed(1));
      const moodScore = Math.max(
        3,
        Math.min(10, Math.round(4 + (sleep - 5.5) * 0.9 + activity * 0.04 - anxiety * 0.35))
      );

      const [insertedMood] = await db
        .insert(moods)
        .values({
          userId: targetUser.id,
          mood: moodScore,
          energy: Math.max(2, Math.min(10, moodScore - (anxiety > 5 ? 1 : 0))),
          anxiety,
          sleepHours: sleep,
          physicalActivity: activity,
          socialInteraction: social,
          screenTimeHours: screen,
          journalSentimentScore: moodScore >= 7 ? 0.45 : moodScore <= 4 ? -0.3 : 0.1,
          activities: sampleActivitySets[daysAgo % sampleActivitySets.length],
          notes:
            moodScore >= 7
              ? "Slept well and kept a steady morning routine."
              : "Felt busy today; taking ten minutes tonight to unwind.",
          date: entryDate,
        })
        .returning();

      await db.insert(moodFactors).values([
        { moodId: insertedMood.id, factor: sleep >= 7 ? "Good Sleep" : "Short Sleep", impact: sleep >= 7 ? 4 : 3 },
        { moodId: insertedMood.id, factor: activity >= 30 ? "Movement" : "Desk Work", impact: 3 },
      ]);
    }
  }

  // Sample journals with real deterministic NLP scores
  const sampleJournals = [
    {
      title: "Morning Walk & Reset",
      content:
        "I felt overwhelmed early this morning, but stepping outside for twenty minutes of fresh air made me calmer and much more hopeful about the week ahead.",
      tags: ["Mindfulness", "Self-care", "Progress"],
      mood: 8,
      isPrivate: true,
    },
    {
      title: "Unpacking Deadline Pressure",
      content:
        "Work deadlines made me anxious and tired today. Breaking the project into small steps helped reduce the stress before evening.",
      tags: ["Work", "Stress", "Anxiety"],
      mood: 5,
      isPrivate: true,
    },
  ];

  for (const j of sampleJournals) {
    const analysis = analyzeJournalText(j.content);
    await db.insert(journals).values({
      userId: adminUser.id,
      title: j.title,
      content: j.content,
      tags: j.tags,
      mood: j.mood,
      sentimentScore: analysis.sentiment.score,
      detectedEmotions: analysis.emotions,
      detectedThemes: analysis.themes,
      isPrivate: j.isPrivate,
    });
  }

  // Sample goal with steps
  const [goal] = await db
    .insert(goals)
    .values({
      userId: adminUser.id,
      title: "Consistent Sleep Wind-Down",
      description: "Protect 7.5+ hours of sleep by dimming screens 30 minutes before bed.",
      category: "Mental",
      progress: 50,
      isCompleted: false,
      targetDate: new Date(Date.now() + 14 * 86400000),
    })
    .returning();

  await db.insert(goalSteps).values([
    {
      goalId: goal.id,
      description: "Set a 10:15 PM wind-down reminder",
      position: 0,
      isCompleted: true,
      completedAt: new Date(),
    },
    {
      goalId: goal.id,
      description: "Practice 4-7-8 breathing for 4 minutes before sleep",
      position: 1,
      isCompleted: false,
    },
  ]);

  // Sample community posts
  const [post1] = await db
    .insert(posts)
    .values({
      userId: memberUser.id,
      title: "Small habit that helped my Sunday scaries",
      content:
        "Writing down three concrete priorities on Sunday afternoon stopped me from ruminating all evening. Keeping my phone out of the bedroom helped too.",
      tags: ["Anxiety", "Self-care", "Success Story"],
      isApproved: true,
      isReported: false,
    })
    .returning();

  await db.insert(postLikes).values({ postId: post1.id, userId: adminUser.id });
  await db.insert(comments).values({
    postId: post1.id,
    userId: adminUser.id,
    text: "Pairing a brain dump with screen-free evenings makes a huge difference. Thanks for sharing!",
  });

  console.log("Seed complete:");
  console.log("  Admin login:  admin@example.com / password123");
  console.log("  Member login: alex@example.com  / password123");
}

// Allow direct CLI execution via `npm run db:seed`
const isDirectRun =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes("seed");

if (isDirectRun) {
  const reset = process.argv.includes("--reset");
  runFullSeed({ reset })
    .then(async () => {
      await closeDb();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Seed failed:", err);
      await closeDb().catch(() => {});
      process.exit(1);
    });
}
