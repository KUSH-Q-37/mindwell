import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { users } from "@/db/schema";

export const SESSION_COOKIE_NAME = "mindwell_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET?.trim() ||
    (process.env.NODE_ENV !== "production"
      ? "mindwell-local-dev-secret-change-in-production-32bytes"
      : "");

  if (!secret) {
    throw new Error("JWT_SECRET environment variable must be configured in production.");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  const hdrs = await headers();
  const isHttps =
    hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https";

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export interface SafeUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  bio: string;
  profilePicture: string;
  emailVerified: boolean;
  isAdmin: boolean;
  currentStreak: number;
  longestStreak: number;
  lastMoodDate: string | null;
  badges: string[];
  lastLogin: Date;
  createdAt: Date;
}

export function toSafeUser(user: typeof users.$inferSelect): SafeUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    bio: user.bio,
    profilePicture: user.profilePicture,
    emailVerified: Boolean(user.emailVerified),
    isAdmin: user.isAdmin,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    lastMoodDate: user.lastMoodDate,
    badges: user.badges ?? [],
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
  };
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const userId = await verifySessionToken(token);
  if (!userId) return null;

  await ensureDatabaseReady();
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return null;

  return toSafeUser(user);
}
