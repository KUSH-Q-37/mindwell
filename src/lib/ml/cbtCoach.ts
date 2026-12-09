export type AssistantProvider =
  | "gemini-free"
  | "groq-free"
  | "ollama-local"
  | "grounded-cbt";

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

export interface CbtTopicMatch {
  topic: string;
  opener: string;
  copingStep: string;
  reframePrompt: string;
  followUpPrompts: string[];
}

export function matchCbtGuidance(message: string): CbtTopicMatch {
  const lower = message.toLowerCase();

  if (/\b(anxious|anxiety|panic|worried|worry|overwhelmed|stress|stressed|nervous)\b/.test(lower)) {
    return {
      topic: "anxiety",
      opener:
        "It sounds like your nervous system is carrying heavy tension right now, and feeling unsettled makes complete sense.",
      copingStep:
        "Slow your exhale first: breathe in for 4 seconds, pause briefly, and exhale smoothly for 6–8 seconds, or name 5 things you can see and 4 you can touch.",
      reframePrompt:
        "What outcome am I treating as certain right now, and what is one gentler, realistic possibility?",
      followUpPrompts: [
        "Walk me through 5-4-3-2-1 grounding",
        "Help me challenge an anxious thought",
      ],
    };
  }

  if (/\b(sleep|tired|exhausted|insomnia|burnout|drained|fatigue|restless)\b/.test(lower)) {
    return {
      topic: "sleep",
      opener:
        "Running on low energy makes every responsibility feel twice as heavy. Be kind to your pace today.",
      copingStep:
        "Step away from bright screens 30 minutes before bed, drop your shoulders away from your ears, and try a short body-scan relaxation.",
      reframePrompt:
        "What can wait until tomorrow so I can protect an extra 30 minutes of real rest tonight?",
      followUpPrompts: [
        "Suggest a wind-down routine",
        "Why am I still racing mentally at night?",
      ],
    };
  }

  if (/\b(work|job|deadline|study|exam|school|focus|procrastinat|behind)\b/.test(lower)) {
    return {
      topic: "work-stress",
      opener:
        "Pressure around deadlines and workload often turns into paralysis when everything looks equally urgent.",
      copingStep:
        "Pick just one tiny 10-minute step — open the file, write two rough bullet points, or clear a single message — and set down the rest until that timer ends.",
      reframePrompt:
        "If a close friend had this exact task list, what single first step would I tell them is enough for today?",
      followUpPrompts: [
        "Help me break down a big task",
        "How do I stop procrastinating when stressed?",
      ],
    };
  }

  if (/\b(friend|family|partner|relationship|argue|conflict|lonely|isolated|alone|rejected)\b/.test(lower)) {
    return {
      topic: "connection",
      opener:
        "Feeling disconnected or navigating tension with people who matter can leave an aching weight.",
      copingStep:
        "You don't need a big conversation today — even sending a brief, low-pressure message or sharing an encouraging check-in helps restore connection.",
      reframePrompt:
        "What story am I telling myself about what others think, and is there missing context I haven't heard?",
      followUpPrompts: [
        "Help me draft an honest boundary",
        "Ways to feel less lonely tonight",
      ],
    };
  }

  if (/\b(sad|down|empty|hopeless|low|guilt|guilty|failure|ashamed|stuck)\b/.test(lower)) {
    return {
      topic: "low-mood",
      opener:
        "Carrying heaviness or self-criticism is exhausting. Checking in with yourself here is already a meaningful act of care.",
      copingStep:
        "Choose one gentle anchor: drink a glass of cool water, step outside for three minutes of daylight, or jot three unfiltered lines in your journal.",
      reframePrompt:
        "Am I judging myself with a harsh standard I would never apply to someone I care about?",
      followUpPrompts: [
        "Help me soften my inner critic",
        "Suggest one gentle mood-lifting goal",
      ],
    };
  }

  if (/\b(happy|good|great|grateful|proud|win|better|calm|peaceful|relieved)\b/.test(lower)) {
    return {
      topic: "positive",
      opener:
        "It's wonderful to hear there's brightness in your day — noticing moments that work well strengthens emotional resilience too.",
      copingStep:
        "Take 20 seconds to name specifically what helped today (sleep, movement, connection, boundaries) so you can return to it when busier weeks arrive.",
      reframePrompt:
        "What small habit or choice made today feel steadier, and how can I repeat it once this week?",
      followUpPrompts: [
        "Turn this into a weekly wellness goal",
        "Write a gratitude note in my journal",
      ],
    };
  }

  return {
    topic: "general",
    opener:
      "Thank you for sharing what's on your mind. You don't have to untangle everything all at once.",
    copingStep:
      "Name one small, concrete thing in your control for the next 15 minutes — hydration, stepping outdoors briefly, or writing three honest sentences in your journal.",
    reframePrompt:
      "What feels heaviest right now, and what is one tiny thing I can let go of for the next hour?",
    followUpPrompts: [
      "I feel stressed and overwhelmed",
      "Help me reframe a recurring worry",
      "Recommend a 5-minute reset",
    ],
  };
}

export function buildGroundedFallbackReply(params: {
  message: string;
  history?: ChatHistoryTurn[];
  recentMoods: Array<{ mood: number; anxiety: number; sleepHours: number }>;
  recentThemes?: string[];
  matchedResources: Array<{ title: string; category: string; contactPhone: string | null }>;
  suggestedExercise: { title: string; duration: number; category: string } | null;
}): {
  text: string;
  reframePrompt: string;
  followUpPrompts: string[];
} {
  const latest = params.recentMoods[0];
  const contextObservations: string[] = [];

  if (latest) {
    if (latest.sleepHours < 6.5) {
      contextObservations.push(
        `shorter rest recently (${latest.sleepHours}h) can amplify emotional sensitivity`
      );
    }
    if (latest.anxiety >= 6) {
      contextObservations.push(
        `elevated tension (${latest.anxiety}/10 anxiety) often makes problems feel urgent`
      );
    }
  }

  if (params.recentThemes && params.recentThemes.length > 0) {
    contextObservations.push(
      `recent journal themes around ${params.recentThemes.slice(0, 2).join(" and ")} may also be sitting in the background`
    );
  }

  const combinedText =
    params.history && params.history.length > 0 && params.message.split(/\s+/).length <= 7
      ? `${params.history[params.history.length - 1]?.text ?? ""} ${params.message}`
      : params.message;

  const guided = matchCbtGuidance(combinedText);

  const parts = [guided.opener];
  if (contextObservations.length > 0) {
    parts.push(`Notice too that ${contextObservations.join(" and ")}.`);
  }
  parts.push(guided.copingStep);

  if (params.suggestedExercise) {
    parts.push(
      `Helpful exercise right now: "${params.suggestedExercise.title}" (${params.suggestedExercise.duration} min · ${params.suggestedExercise.category}).`
    );
  }
  if (params.matchedResources.length > 0) {
    const names = params.matchedResources
      .map((r) => `${r.title}${r.contactPhone ? ` (${r.contactPhone})` : ""}`)
      .join("; ");
    parts.push(`Verified support options: ${names}.`);
  }

  return {
    text: parts.join(" "),
    reframePrompt: guided.reframePrompt,
    followUpPrompts: guided.followUpPrompts,
  };
}
