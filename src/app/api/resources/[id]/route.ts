import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { resources } from "@/db/schema";
import { isUuid, jsonError, parseBody, requireAdmin, requireAuth } from "@/lib/apiHelpers";
import { resourceCreateSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Resource not found", 404);

  const [resource] = await db
    .select()
    .from(resources)
    .where(eq(resources.id, id))
    .limit(1);

  if (!resource) return jsonError("Resource not found", 404);
  return NextResponse.json(resource);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Resource not found", 404);

  const parsed = await parseBody(req, resourceCreateSchema.partial());
  if (parsed.error) return parsed.error;

  const [existing] = await db
    .select()
    .from(resources)
    .where(eq(resources.id, id))
    .limit(1);
  if (!existing) return jsonError("Resource not found", 404);

  const data = parsed.data;
  const [updated] = await db
    .update(resources)
    .set({
      title: data.title ?? existing.title,
      description: data.description ?? existing.description,
      category: data.category ?? existing.category,
      contactPhone:
        data.contactPhone !== undefined ? data.contactPhone : existing.contactPhone,
      contactEmail:
        data.contactEmail !== undefined ? data.contactEmail : existing.contactEmail,
      contactWebsite:
        data.contactWebsite !== undefined ? data.contactWebsite : existing.contactWebsite,
      contactAddress:
        data.contactAddress !== undefined ? data.contactAddress : existing.contactAddress,
      isVerified: data.isVerified !== undefined ? data.isVerified : existing.isVerified,
      updatedAt: new Date(),
    })
    .where(eq(resources.id, id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Resource not found", 404);

  const [deleted] = await db
    .delete(resources)
    .where(eq(resources.id, id))
    .returning({ id: resources.id });

  if (!deleted) return jsonError("Resource not found", 404);
  return NextResponse.json({ deleted: true });
}
