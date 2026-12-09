import {
  pgTable,
  uuid,
  text,
  integer,
  real,
  boolean,
  timestamp,
  jsonb,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export interface EmotionScore {
  name: string;
  score: number;
}

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    username: text("username").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    firstName: text("first_name").notNull().default(""),
    lastName: text("last_name").notNull().default(""),
    bio: text("bio").notNull().default(""),
    profilePicture: text("profile_picture").notNull().default(""),
    emailVerified: boolean("email_verified").notNull().default(false),
    isAdmin: boolean("is_admin").notNull().default(false),
    currentStreak: integer("current_streak").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    lastMoodDate: text("last_mood_date"),
    badges: jsonb("badges").$type<string[]>().notNull().default([]),
    lastLogin: timestamp("last_login", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("users_username_idx").on(table.username),
    uniqueIndex("users_email_idx").on(table.email),
  ]
);

export const moods = pgTable(
  "moods",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mood: integer("mood").notNull(),
    energy: integer("energy").notNull().default(5),
    anxiety: integer("anxiety").notNull().default(0),
    sleepHours: real("sleep_hours").notNull().default(7),
    physicalActivity: integer("physical_activity").notNull().default(0),
    socialInteraction: real("social_interaction").notNull().default(0),
    screenTimeHours: real("screen_time_hours").notNull().default(4),
    journalSentimentScore: real("journal_sentiment_score").notNull().default(0),
    activities: jsonb("activities").$type<string[]>().notNull().default([]),
    notes: text("notes").notNull().default(""),
    date: timestamp("date", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("moods_user_date_idx").on(table.userId, table.date)]
);

export const moodFactors = pgTable(
  "mood_factors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    moodId: uuid("mood_id")
      .notNull()
      .references(() => moods.id, { onDelete: "cascade" }),
    factor: text("factor").notNull(),
    impact: integer("impact").notNull().default(3),
  },
  (table) => [index("mood_factors_mood_idx").on(table.moodId)]
);

export const journals = pgTable(
  "journals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    mood: integer("mood"),
    sentimentScore: real("sentiment_score"),
    detectedEmotions: jsonb("detected_emotions").$type<EmotionScore[] | null>(),
    detectedThemes: jsonb("detected_themes").$type<string[] | null>(),
    isPrivate: boolean("is_private").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("journals_user_created_idx").on(table.userId, table.createdAt)]
);

export const goals = pgTable(
  "goals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    targetDate: timestamp("target_date", { withTimezone: true }),
    isCompleted: boolean("is_completed").notNull().default(false),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    progress: integer("progress").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("goals_user_created_idx").on(table.userId, table.createdAt)]
);

export const goalSteps = pgTable(
  "goal_steps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    goalId: uuid("goal_id")
      .notNull()
      .references(() => goals.id, { onDelete: "cascade" }),
    description: text("description").notNull(),
    position: integer("position").notNull().default(0),
    isCompleted: boolean("is_completed").notNull().default(false),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [index("goal_steps_goal_idx").on(table.goalId)]
);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    isReported: boolean("is_reported").notNull().default(false),
    isApproved: boolean("is_approved").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("posts_created_idx").on(table.createdAt),
    index("posts_user_idx").on(table.userId),
  ]
);

export const postLikes = pgTable(
  "post_likes",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.postId, table.userId] })]
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    isReported: boolean("is_reported").notNull().default(false),
    isHidden: boolean("is_hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("comments_post_idx").on(table.postId)]
);

export const exercises = pgTable("exercises", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  duration: integer("duration").notNull(),
  steps: jsonb("steps").$type<string[]>().notNull().default([]),
  benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const exerciseCompletions = pgTable(
  "exercise_completions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    durationMinutes: integer("duration_minutes").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("exercise_completions_user_idx").on(table.userId, table.completedAt)]
);

export const resources = pgTable(
  "resources",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    contactPhone: text("contact_phone"),
    contactEmail: text("contact_email"),
    contactWebsite: text("contact_website"),
    contactAddress: text("contact_address"),
    isVerified: boolean("is_verified").notNull().default(false),
    averageRating: real("average_rating").notNull().default(0),
    city: text("city"),
    state: text("state"),
    country: text("country"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("resources_category_idx").on(table.category)]
);

export const resourceRatings = pgTable(
  "resource_ratings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    review: text("review").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("resource_ratings_unique_idx").on(table.resourceId, table.userId)]
);

export const aiUsageLogs = pgTable(
  "ai_usage_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("ai_usage_user_created_idx").on(table.userId, table.createdAt)]
);

export const emailOtps = pgTable(
  "email_otps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    purpose: text("purpose").notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("email_otps_lookup_idx").on(table.email, table.purpose, table.createdAt)]
);

// Drizzle Relations
export const usersRelations = relations(users, ({ many }) => ({
  moods: many(moods),
  journals: many(journals),
  goals: many(goals),
  posts: many(posts),
  comments: many(comments),
  exerciseCompletions: many(exerciseCompletions),
}));

export const moodsRelations = relations(moods, ({ one, many }) => ({
  user: one(users, { fields: [moods.userId], references: [users.id] }),
  factors: many(moodFactors),
}));

export const moodFactorsRelations = relations(moodFactors, ({ one }) => ({
  mood: one(moods, { fields: [moodFactors.moodId], references: [moods.id] }),
}));

export const goalsRelations = relations(goals, ({ one, many }) => ({
  user: one(users, { fields: [goals.userId], references: [users.id] }),
  steps: many(goalSteps),
}));

export const goalStepsRelations = relations(goalSteps, ({ one }) => ({
  goal: one(goals, { fields: [goalSteps.goalId], references: [goals.id] }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.userId], references: [users.id] }),
  likes: many(postLikes),
  comments: many(comments),
}));

export const postLikesRelations = relations(postLikes, ({ one }) => ({
  post: one(posts, { fields: [postLikes.postId], references: [posts.id] }),
  user: one(users, { fields: [postLikes.userId], references: [users.id] }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  author: one(users, { fields: [comments.userId], references: [users.id] }),
}));

export const exerciseCompletionsRelations = relations(exerciseCompletions, ({ one }) => ({
  user: one(users, { fields: [exerciseCompletions.userId], references: [users.id] }),
  exercise: one(exercises, { fields: [exerciseCompletions.exerciseId], references: [exercises.id] }),
}));

export const resourcesRelations = relations(resources, ({ many }) => ({
  ratings: many(resourceRatings),
}));

export const resourceRatingsRelations = relations(resourceRatings, ({ one }) => ({
  resource: one(resources, { fields: [resourceRatings.resourceId], references: [resources.id] }),
  user: one(users, { fields: [resourceRatings.userId], references: [users.id] }),
}));
