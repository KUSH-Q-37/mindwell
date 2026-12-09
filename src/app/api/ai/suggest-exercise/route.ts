import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { exercises } from "@/db/schema";
import { parseBody, requireAuth } from "@/lib/apiHelpers";

const suggestSchema = z.object({
  mood: z.coerce.number().min(1).max(10),
  energy: z.coerce.number().min(1).max(10),
  anxiety: z.coerce.number().min(0).max(10),
});

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const parsed = await parseBody(req, suggestSchema);
  if (parsed.error) return parsed.error;

  const { mood, energy, anxiety } = parsed.data;
  const all = await db.select().from(exercises);

  let targetCategory: string = "Mindfulness";
  let rationale = "Gentle mindful awareness keeps your baseline steady.";

  if (anxiety >= 6) {
    targetCategory = "Breathing";
    rationale = `With anxiety at ${anxiety}/10, paced breathing helps calm the autonomic nervous system fastest.`;
  } else if (mood <= 4) {
    targetCategory = "Cognitive";
    rationale = `When mood is low (${mood}/10), gentle cognitive reframing or loving-kindness eases self-critical loops.`;
  } else if (energy <= 4) {
    targetCategory = "Meditation";
    rationale = `With energy at ${energy}/10, a restorative low-effort body scan restores balance without draining effort.`;
  } else if (energy >= 7) {
    targetCategory = "Physical";
    rationale = `With strong energy (${energy}/10), progressive muscle relaxation channels physical tension effectively.`;
  }

  const chosen =
    all.find((e) => e.category === targetCategory) ?? all[0] ?? null;

  return NextResponse.json({
    exercise: chosen,
    rationale,
    timestamp: new Date().toISOString(),
  });
}
