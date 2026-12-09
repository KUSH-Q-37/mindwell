import { NextResponse } from "next/server";
import { and, count, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { aiUsageLogs } from "@/db/schema";
import { jsonError, parseBody, requireAuth } from "@/lib/apiHelpers";
import { aiChatSchema } from "@/lib/validators";
import { generateSupportReply } from "@/lib/ai";

const MAX_MESSAGES_PER_HOUR = 40;

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, aiChatSchema);
  if (parsed.error) return parsed.error;

  // Database-persisted rate limit (survives serverless cold starts)
  const oneHourAgo = new Date(Date.now() - 3600 * 1000);
  const [{ value: recentCount }] = await db
    .select({ value: count() })
    .from(aiUsageLogs)
    .where(
      and(
        eq(aiUsageLogs.userId, auth.user.id),
        gte(aiUsageLogs.createdAt, oneHourAgo)
      )
    );

  if (Number(recentCount) >= MAX_MESSAGES_PER_HOUR) {
    return jsonError(
      "Rate limit reached (40 assistant messages per hour). Take a short break or explore guided exercises.",
      429
    );
  }

  await db.insert(aiUsageLogs).values({
    userId: auth.user.id,
    endpoint: "chat",
  });

  const reply = await generateSupportReply(
    auth.user.id,
    parsed.data.message,
    parsed.data.history
  );
  return NextResponse.json(reply);
}
