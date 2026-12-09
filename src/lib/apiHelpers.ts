import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, SafeUser } from "@/lib/auth";
import { ensureSeededCatalog } from "@/db/seed";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function parseBody<T>(
  req: Request,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
): Promise<{ data: T; error: null } | { data: null; error: NextResponse }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { data: null, error: jsonError("Invalid JSON request body", 400) };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const msg = firstIssue
      ? `${firstIssue.path.join(".") ? `${firstIssue.path.join(".")}: ` : ""}${firstIssue.message}`
      : "Validation failed";
    return { data: null, error: jsonError(msg, 400) };
  }

  return { data: parsed.data, error: null };
}

export async function requireAuth(): Promise<
  { user: SafeUser; error: null } | { user: null; error: NextResponse }
> {
  await ensureSeededCatalog();
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, error: jsonError("Authentication required", 401) };
  }
  return { user, error: null };
}

export async function requireAdmin(): Promise<
  { user: SafeUser; error: null } | { user: null; error: NextResponse }
> {
  const auth = await requireAuth();
  if (auth.error) return auth;
  if (!auth.user.isAdmin) {
    return { user: null, error: jsonError("Admin access denied", 403) };
  }
  return auth;
}

export function isoDateUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function calendarDayDiff(prevIso: string, nextIso: string): number {
  const prevMs = Date.parse(`${prevIso}T00:00:00Z`);
  const nextMs = Date.parse(`${nextIso}T00:00:00Z`);
  return Math.round((nextMs - prevMs) / 86400000);
}
