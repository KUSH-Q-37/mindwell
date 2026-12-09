import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { exercises } from "@/db/schema";
import { parseBody, requireAdmin, requireAuth } from "@/lib/apiHelpers";
import { exerciseCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const list = await db
    .select()
    .from(exercises)
    .orderBy(desc(exercises.createdAt));

  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, exerciseCreateSchema);
  if (parsed.error) return parsed.error;

  const [created] = await db
    .insert(exercises)
    .values(parsed.data)
    .returning();

  return NextResponse.json(created, { status: 201 });
}
