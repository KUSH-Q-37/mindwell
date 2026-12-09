import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { exercises, journals, moods, resources } from "@/db/schema";
import {
  type AssistantProvider,
  type ChatHistoryTurn,
  buildGroundedFallbackReply,
  matchCbtGuidance,
} from "@/lib/ml/cbtCoach";
import { containsCrisisSignal } from "@/lib/ml/sentiment";

export type { AssistantProvider, ChatHistoryTurn } from "@/lib/ml/cbtCoach";

export interface AssistantReply {
  message: string;
  crisisAlert: boolean;
  provider: AssistantProvider;
  reframePrompt?: string | null;
  followUpPrompts?: string[];
  matchedResources: Array<{ id: string; title: string; category: string; phone?: string | null }>;
  suggestedExercise?: { id: string; title: string; duration: number; category: string } | null;
  timestamp: string;
}

const STOPWORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "have", "what", "when",
  "where", "about", "just", "like", "feel", "feeling", "really", "been", "some",
  "very", "much", "more", "into", "than", "then", "they", "them", "your", "you",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function rankByOverlap<T extends { title: string; description: string; category: string }>(
  queryTokens: string[],
  items: T[],
  limit = 2
): T[] {
  if (items.length === 0) return [];
  const scored = items.map((item) => {
    const haystack = `${item.title} ${item.category} ${item.description}`.toLowerCase();
    let score = 0;
    for (const token of queryTokens) {
      if (item.category.toLowerCase().includes(token)) score += 3;
      if (item.title.toLowerCase().includes(token)) score += 2.5;
      if (haystack.includes(token)) score += 1;
    }
    return { item, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.item);
}

interface ProviderRequest {
  systemPrompt: string;
  history: ChatHistoryTurn[];
  userMessage: string;
}

async function callGeminiFree({
  systemPrompt,
  history,
  userMessage,
}: ProviderRequest): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const contents = [
      ...history.slice(-6).map((t) => ({
        role: t.role === "assistant" ? "model" : "user",
        parts: [{ text: t.text }],
      })),
      { role: "user", parts: [{ text: userMessage }] },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { maxOutputTokens: 320, temperature: 0.7 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return reply || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiCompatibleChat(params: {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
  timeoutMs: number;
  extract: (json: Record<string, unknown>) => string | undefined;
}): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);
  try {
    const res = await fetch(params.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...params.headers },
      signal: controller.signal,
      body: JSON.stringify(params.body),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return params.extract(data)?.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callGroqFree({
  systemPrompt,
  history,
  userMessage,
}: ProviderRequest): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GROQ_MODEL?.trim() || "llama-3.1-8b-instant";

  return callOpenAiCompatibleChat({
    url: "https://api.groq.com/openai/v1/chat/completions",
    headers: { Authorization: `Bearer ${apiKey}` },
    timeoutMs: 12000,
    body: {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-6).map((t) => ({ role: t.role, content: t.text })),
        { role: "user", content: userMessage },
      ],
      max_tokens: 320,
      temperature: 0.7,
    },
    extract: (data) => {
      const choices = data.choices as Array<{ message?: { content?: string } }> | undefined;
      return choices?.[0]?.message?.content;
    },
  });
}

async function callOllamaLocal({
  systemPrompt,
  history,
  userMessage,
}: ProviderRequest): Promise<string | null> {
  const baseUrl = process.env.OLLAMA_BASE_URL?.trim();
  const model = process.env.OLLAMA_MODEL?.trim();
  if (!baseUrl && !model) return null;

  const resolvedUrl = (baseUrl || "http://127.0.0.1:11434").replace(/\/$/, "");
  const resolvedModel = model || "llama3.2";

  return callOpenAiCompatibleChat({
    url: `${resolvedUrl}/api/chat`,
    headers: {},
    timeoutMs: 15000,
    body: {
      model: resolvedModel,
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-6).map((t) => ({ role: t.role, content: t.text })),
        { role: "user", content: userMessage },
      ],
      stream: false,
    },
    extract: (data) => (data.message as { content?: string } | undefined)?.content,
  });
}

function formatAssistantReply(params: {
  message: string;
  crisisAlert: boolean;
  provider: AssistantProvider;
  reframePrompt?: string | null;
  followUpPrompts?: string[];
  matchedResources: Array<{ id: string; title: string; category: string; contactPhone: string | null }>;
  suggestedExercise: { id: string; title: string; duration: number; category: string } | null;
}): AssistantReply {
  return {
    message: params.message,
    crisisAlert: params.crisisAlert,
    provider: params.provider,
    reframePrompt: params.reframePrompt ?? null,
    followUpPrompts: params.followUpPrompts ?? [],
    matchedResources: params.matchedResources.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      phone: r.contactPhone,
    })),
    suggestedExercise: params.suggestedExercise
      ? {
          id: params.suggestedExercise.id,
          title: params.suggestedExercise.title,
          duration: params.suggestedExercise.duration,
          category: params.suggestedExercise.category,
        }
      : null,
    timestamp: new Date().toISOString(),
  };
}

export async function generateSupportReply(
  userId: string,
  userMessage: string,
  history: ChatHistoryTurn[] = []
): Promise<AssistantReply> {
  const tokens = tokenize(userMessage);
  const [allResources, allExercises, recentMoods, recentJournals] = await Promise.all([
    db.select().from(resources),
    db.select().from(exercises),
    db
      .select()
      .from(moods)
      .where(eq(moods.userId, userId))
      .orderBy(desc(moods.date))
      .limit(3),
    db
      .select({
        detectedThemes: journals.detectedThemes,
        sentimentScore: journals.sentimentScore,
      })
      .from(journals)
      .where(eq(journals.userId, userId))
      .orderBy(desc(journals.createdAt))
      .limit(2),
  ]);

  const recentThemes = Array.from(
    new Set(
      recentJournals
        .flatMap((j) => (Array.isArray(j.detectedThemes) ? j.detectedThemes : []))
        .filter(Boolean)
    )
  ).slice(0, 3);

  // 1. Deterministic Crisis Safety Check FIRST (never returns HTTP 400 or hides support)
  if (containsCrisisSignal(userMessage)) {
    const hotlines = allResources
      .filter((r) => r.category === "Hotline")
      .slice(0, 2);

    return formatAssistantReply({
      crisisAlert: true,
      provider: "grounded-cbt",
      message:
        "I'm really glad you reached out. If you're thinking about hurting yourself or feel unsafe right now, please connect with human crisis support immediately — you don't have to carry this alone.\n\n" +
        "• Call or text 988 (Suicide & Crisis Lifeline — free, confidential, 24/7 in the US/Canada)\n" +
        "• Text HOME to 741741 (Crisis Text Line)\n" +
        "• Outside North America: visit findahelpline.com or contact your local emergency services.",
      matchedResources: hotlines,
      suggestedExercise: null,
      followUpPrompts: ["Connect me with crisis hotlines", "I want quiet grounding right now"],
    });
  }

  // 2. Keyword retrieval grounded in catalog resources & exercises
  const matchedResources = rankByOverlap(tokens, allResources, 2);
  const matchedExercises = rankByOverlap(
    tokens.length > 0 ? tokens : ["breathing", "calm"],
    allExercises,
    1
  );
  const suggestedExercise = matchedExercises[0] ?? allExercises[0] ?? null;
  const guided = matchCbtGuidance(userMessage);

  const contextSections: string[] = [];
  if (recentMoods.length > 0) {
    const anonymizedSummary = recentMoods
      .map(
        (m, idx) =>
          `Day-${idx + 1}: mood ${m.mood}/10, anxiety ${m.anxiety}/10, sleep ${m.sleepHours}h, activity ${m.physicalActivity}m`
      )
      .join(" | ");
    contextSections.push(
      `Anonymized recent wellness state (use empathetically without saying "I read your database"): ${anonymizedSummary}`
    );
  }
  if (recentThemes.length > 0) {
    contextSections.push(
      `Recent general reflection themes (do not mention reading journals): ${recentThemes.join(", ")}`
    );
  }
  if (matchedResources.length > 0) {
    contextSections.push(
      "Verified resources you may naturally mention if helpful:\n" +
        matchedResources
          .map(
            (r) =>
              `- ${r.title} (${r.category})${r.contactPhone ? ` [Phone: ${r.contactPhone}]` : ""}: ${r.description}`
          )
          .join("\n")
    );
  }
  if (suggestedExercise) {
    contextSections.push(
      `Relevant exercise in app library: ${suggestedExercise.title} (${suggestedExercise.duration} min, ${suggestedExercise.category}).`
    );
  }

  const systemPrompt = [
    "You are MindTrack, a compassionate, evidence-informed mental wellness support assistant.",
    "Provide warm, practical, easy-to-understand responses (under 180 words).",
    "Never diagnose medical conditions or prescribe medication. Encourage professional help when appropriate.",
    ...contextSections,
  ].join("\n\n");

  const providerReq: ProviderRequest = { systemPrompt, history, userMessage };

  // 3. Try configured FREE providers (Gemini Free -> Groq Free -> Free Local Ollama), fallback to local Grounded CBT engine
  const providerChain: Array<{
    provider: AssistantProvider;
    run: () => Promise<string | null>;
  }> = [
    { provider: "gemini-free", run: () => callGeminiFree(providerReq) },
    { provider: "groq-free", run: () => callGroqFree(providerReq) },
    { provider: "ollama-local", run: () => callOllamaLocal(providerReq) },
  ];

  for (const candidate of providerChain) {
    const text = await candidate.run();
    if (text) {
      return formatAssistantReply({
        message: text,
        crisisAlert: false,
        provider: candidate.provider,
        reframePrompt: guided.reframePrompt,
        followUpPrompts: guided.followUpPrompts,
        matchedResources,
        suggestedExercise,
      });
    }
  }

  const fallback = buildGroundedFallbackReply({
    message: userMessage,
    history,
    recentMoods,
    recentThemes,
    matchedResources,
    suggestedExercise,
  });

  return formatAssistantReply({
    message: fallback.text,
    crisisAlert: false,
    provider: "grounded-cbt",
    reframePrompt: fallback.reframePrompt,
    followUpPrompts: fallback.followUpPrompts,
    matchedResources,
    suggestedExercise,
  });
}
