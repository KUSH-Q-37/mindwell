import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { resources } from "@/db/schema";
import { parseBody, requireAdmin, requireAuth } from "@/lib/apiHelpers";
import { resourceCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const list = await db
    .select()
    .from(resources)
    .orderBy(desc(resources.createdAt));

  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, resourceCreateSchema);
  if (parsed.error) return parsed.error;

  const [created] = await db
    .insert(resources)
    .values({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      contactPhone: parsed.data.contactPhone ?? null,
      contactEmail: parsed.data.contactEmail ?? null,
      contactWebsite: parsed.data.contactWebsite ?? null,
      contactAddress: parsed.data.contactAddress ?? null,
      isVerified: parsed.data.isVerified ?? false,
    })
    .returning();

  return NextResponse.json(created, { status: 201 });
}
