import fs from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type AppDb = PostgresJsDatabase<typeof schema>;

type GlobalDbState = typeof globalThis & {
  __mindwellDb?: AppDb;
  __mindwellPgClient?: postgres.Sql;
  __mindwellPglite?: PGlite;
  __mindwellBootstrapPromise?: Promise<void>;
};

const globalState = globalThis as GlobalDbState;

const BOOTSTRAP_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  profile_picture TEXT NOT NULL DEFAULT '',
  email_verified BOOLEAN NOT NULL DEFAULT false,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_mood_date TEXT,
  badges JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_login TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS moods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mood INTEGER NOT NULL,
  energy INTEGER NOT NULL DEFAULT 5,
  anxiety INTEGER NOT NULL DEFAULT 0,
  sleep_hours REAL NOT NULL DEFAULT 7,
  physical_activity INTEGER NOT NULL DEFAULT 0,
  social_interaction REAL NOT NULL DEFAULT 0,
  screen_time_hours REAL NOT NULL DEFAULT 4,
  journal_sentiment_score REAL NOT NULL DEFAULT 0,
  activities JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  date TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS moods_user_date_idx ON moods (user_id, date);

CREATE TABLE IF NOT EXISTS mood_factors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mood_id UUID NOT NULL REFERENCES moods(id) ON DELETE CASCADE,
  factor TEXT NOT NULL,
  impact INTEGER NOT NULL DEFAULT 3
);
CREATE INDEX IF NOT EXISTS mood_factors_mood_idx ON mood_factors (mood_id);

CREATE TABLE IF NOT EXISTS journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  mood INTEGER,
  sentiment_score REAL,
  detected_emotions JSONB,
  detected_themes JSONB,
  is_private BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS journals_user_created_idx ON journals (user_id, created_at);

CREATE TABLE IF NOT EXISTS goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  target_date TIMESTAMPTZ,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  progress INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS goals_user_created_idx ON goals (user_id, created_at);

CREATE TABLE IF NOT EXISTS goal_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS goal_steps_goal_idx ON goal_steps (goal_id);

CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_reported BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS posts_created_idx ON posts (created_at);
CREATE INDEX IF NOT EXISTS posts_user_idx ON posts (user_id);

CREATE TABLE IF NOT EXISTS post_likes (
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  is_reported BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS comments_post_idx ON comments (post_id);

CREATE TABLE IF NOT EXISTS exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  duration INTEGER NOT NULL,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS exercise_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  duration_minutes INTEGER NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exercise_completions_user_idx ON exercise_completions (user_id, completed_at);

CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  contact_website TEXT,
  contact_address TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  average_rating REAL NOT NULL DEFAULT 0,
  city TEXT,
  state TEXT,
  country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS resources_category_idx ON resources (category);

CREATE TABLE IF NOT EXISTS resource_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL,
  review TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS resource_ratings_unique_idx ON resource_ratings (resource_id, user_id);

CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_usage_user_created_idx ON ai_usage_logs (user_id, created_at);

ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS email_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  purpose TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS email_otps_lookup_idx ON email_otps (email, purpose, created_at);
`;

function getCleanDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim() ?? "";
  return raw.replace(/^["']+|["']+$/g, "").trim();
}

export function getDatabaseDiagnosticHint(): string | null {
  const url = getCleanDatabaseUrl();
  if (!url) {
    return "DATABASE_URL is missing in environment variables.";
  }
  if (!url.startsWith("postgres://") && !url.startsWith("postgresql://")) {
    return "DATABASE_URL must start with postgresql:// or postgres:// (no extra psql prefix or quotes).";
  }
  if (url.includes("[YOUR-PASSWORD]")) {
    return "Replace [YOUR-PASSWORD] placeholder in DATABASE_URL with your actual database password.";
  }
  if (url.includes("@db.") && url.includes(".supabase.co")) {
    return "Supabase Direct host (db.*.supabase.co) requires IPv6 and fails on Vercel IPv4; switch DATABASE_URL to Supabase Transaction or Session Pooler (pooler.supabase.com).";
  }
  return null;
}

function getDb(): AppDb {
  if (globalState.__mindwellDb) {
    return globalState.__mindwellDb;
  }

  const databaseUrl = getCleanDatabaseUrl();

  if (databaseUrl && (databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://"))) {
    const isSupabase =
      databaseUrl.includes("supabase.co") || databaseUrl.includes("supabase.com");
    const client = postgres(databaseUrl, {
      prepare: false, // Required for Supabase Transaction Pooler (PgBouncer)
      ssl: isSupabase ? "require" : undefined,
      max: 3,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    globalState.__mindwellPgClient = client;
    globalState.__mindwellDb = drizzlePostgres(client, { schema });
    return globalState.__mindwellDb;
  }

  // Zero-setup local embedded PostgreSQL via PGlite when DATABASE_URL is unset
  const dataDir = path.join(process.cwd(), ".pgdata");
  // Clean up stale single-process WASM lock files left by hard-terminated dev runs
  for (const staleLock of ["postmaster.pid", ".s.PGSQL.5432.lock.out"]) {
    const lockPath = path.join(dataDir, staleLock);
    if (fs.existsSync(lockPath)) {
      try {
        fs.unlinkSync(lockPath);
      } catch {
        // Ignore if actively held
      }
    }
  }
  const pglite = new PGlite(dataDir);
  globalState.__mindwellPglite = pglite;
  globalState.__mindwellDb = drizzlePglite(pglite, { schema }) as unknown as AppDb;
  return globalState.__mindwellDb;
}

// Lazy proxy prevents PGlite WASM from locking .pgdata/ at module import time during `next build`
export const db: AppDb = new Proxy({} as AppDb, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance as unknown as object, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export function isUsingRemotePostgres(): boolean {
  const url = getCleanDatabaseUrl();
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export async function ensureDatabaseReady(): Promise<AppDb> {
  const instance = getDb();
  if (!globalState.__mindwellBootstrapPromise) {
    globalState.__mindwellBootstrapPromise = (async () => {
      try {
        if (globalState.__mindwellPglite) {
          await globalState.__mindwellPglite.exec(BOOTSTRAP_SQL);
        } else if (globalState.__mindwellPgClient) {
          await globalState.__mindwellPgClient.unsafe(BOOTSTRAP_SQL);
        }
      } catch (err) {
        globalState.__mindwellBootstrapPromise = undefined;
        throw err;
      }
    })();
  }
  await globalState.__mindwellBootstrapPromise;
  return instance;
}

export async function closeDb(): Promise<void> {
  if (globalState.__mindwellPgClient) {
    await globalState.__mindwellPgClient.end();
    globalState.__mindwellPgClient = undefined;
  }
  if (globalState.__mindwellPglite) {
    await globalState.__mindwellPglite.close();
    globalState.__mindwellPglite = undefined;
  }
  globalState.__mindwellDb = undefined;
  globalState.__mindwellBootstrapPromise = undefined;
}
