function safeEncodePassword(rawPass: string): string {
  try {
    return encodeURIComponent(decodeURIComponent(rawPass));
  } catch {
    return encodeURIComponent(rawPass);
  }
}

/**
 * Normalizes DATABASE_URL and safely URL-encodes raw password characters
 * (such as @, #, /, ?, %, $) even when unencoded delimiters would confuse URL parsers.
 */
export function normalizeDatabaseUrl(rawEnv: string | undefined): string {
  let cleaned = (rawEnv ?? "").trim();
  if (cleaned.startsWith("psql ")) {
    cleaned = cleaned.slice(5).trim();
  }
  cleaned = cleaned.replace(/^["']+|["']+$/g, "").trim();
  if (!cleaned) return "";

  if (!cleaned.startsWith("postgres://") && !cleaned.startsWith("postgresql://")) {
    return cleaned;
  }

  const match = cleaned.match(
    /^(postgres(?:ql)?:\/\/)([^:@/\s]+):(.+)@([a-zA-Z0-9.-]+(?::\d+)?(?:\/[^@\s]*)?)$/
  );
  if (!match) return cleaned;

  const [, scheme, user, rawPass, hostAndPath] = match;
  const candidate = `${scheme}${user}:${safeEncodePassword(rawPass)}@${hostAndPath}`;

  try {
    new URL(candidate);
    return candidate;
  } catch {
    return cleaned;
  }
}

export function getDatabaseUrlHint(rawEnv: string | undefined): string | null {
  const url = normalizeDatabaseUrl(rawEnv);
  if (!url) {
    return "DATABASE_URL is missing in environment variables.";
  }
  if (!url.startsWith("postgres://") && !url.startsWith("postgresql://")) {
    return "DATABASE_URL must start with postgresql:// or postgres:// (no extra text or quotes).";
  }
  if (url.includes("[YOUR-PASSWORD]")) {
    return "Replace [YOUR-PASSWORD] placeholder in DATABASE_URL with your actual database password.";
  }
  if (url.includes("@db.") && url.includes(".supabase.co")) {
    return "Supabase Direct host (db.*.supabase.co) requires IPv6 and fails on Vercel IPv4; switch DATABASE_URL to Supabase Transaction or Session Pooler (pooler.supabase.com).";
  }
  try {
    new URL(url);
  } catch {
    return "DATABASE_URL format is invalid. Check Vercel Environment Variables for spaces, brackets, or invalid host/port characters.";
  }
  return null;
}
