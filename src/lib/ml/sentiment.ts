export interface DetectedEmotion {
  name: string;
  score: number;
  color: string;
}

export interface JournalAnalysisResult {
  sentiment: {
    score: number; // -1 to +1
    position: number; // 0 to 100
    label: "Very Positive" | "Positive" | "Neutral" | "Negative" | "Very Negative";
  };
  emotions: DetectedEmotion[];
  themes: string[];
  insight: string;
  crisisDetected: boolean;
}

const POSITIVE_LEXICON: Record<string, number> = {
  calm: 0.65,
  calmer: 0.7,
  peaceful: 0.75,
  hopeful: 0.75,
  hope: 0.6,
  happy: 0.8,
  joy: 0.85,
  joyful: 0.85,
  grateful: 0.85,
  gratitude: 0.8,
  thankful: 0.75,
  relieved: 0.7,
  steady: 0.5,
  grounded: 0.65,
  proud: 0.75,
  confident: 0.7,
  better: 0.55,
  improving: 0.6,
  progress: 0.6,
  energized: 0.75,
  relaxed: 0.7,
  supportive: 0.65,
  supported: 0.65,
  love: 0.8,
  loved: 0.8,
  safe: 0.6,
  clear: 0.45,
  clarity: 0.6,
  rested: 0.65,
  refreshed: 0.7,
  smile: 0.6,
  smiled: 0.6,
  good: 0.55,
  great: 0.75,
  wonderful: 0.85,
  amazing: 0.85,
  balanced: 0.6,
  accomplished: 0.75,
  resilient: 0.7,
  kind: 0.55,
  connected: 0.6,
  enjoyed: 0.7,
  fresh: 0.45,
};

const NEGATIVE_LEXICON: Record<string, number> = {
  anxious: -0.75,
  anxiety: -0.75,
  stressed: -0.7,
  stress: -0.65,
  overwhelmed: -0.85,
  sad: -0.75,
  sadness: -0.75,
  depressed: -0.9,
  hopeless: -0.95,
  worthless: -0.95,
  lonely: -0.8,
  isolated: -0.75,
  tired: -0.5,
  exhausted: -0.8,
  drained: -0.75,
  burnout: -0.85,
  angry: -0.75,
  frustrated: -0.65,
  irritable: -0.6,
  afraid: -0.75,
  scared: -0.75,
  fear: -0.7,
  panic: -0.85,
  panicked: -0.85,
  worried: -0.65,
  worry: -0.6,
  guilt: -0.7,
  guilty: -0.7,
  ashamed: -0.8,
  shame: -0.8,
  numb: -0.7,
  empty: -0.75,
  stuck: -0.6,
  struggling: -0.65,
  hurt: -0.7,
  pain: -0.7,
  terrible: -0.85,
  awful: -0.85,
  bad: -0.55,
  worse: -0.65,
  worst: -0.9,
  cry: -0.7,
  crying: -0.75,
  insomnia: -0.7,
  restless: -0.6,
  tense: -0.6,
  nervous: -0.65,
  pressure: -0.45,
  fail: -0.7,
  failed: -0.75,
  failure: -0.8,
};

const NEGATIONS = new Set([
  "not",
  "no",
  "never",
  "dont",
  "don't",
  "didnt",
  "didn't",
  "cant",
  "can't",
  "wont",
  "won't",
  "isnt",
  "isn't",
  "wasnt",
  "wasn't",
  "hardly",
  "less",
  "without",
]);

const INTENSIFIERS: Record<string, number> = {
  very: 1.3,
  extremely: 1.5,
  really: 1.25,
  deeply: 1.35,
  super: 1.25,
  incredibly: 1.4,
  totally: 1.3,
  completely: 1.35,
  slightly: 0.6,
  somewhat: 0.7,
  bit: 0.65,
  little: 0.65,
};

const EMOTION_KEYWORDS: Array<{
  name: string;
  color: string;
  words: string[];
}> = [
  {
    name: "Joy & Gratitude",
    color: "#10b981",
    words: ["happy", "joy", "joyful", "grateful", "gratitude", "thankful", "proud", "wonderful", "enjoyed", "smile", "smiled", "great"],
  },
  {
    name: "Calm & Grounded",
    color: "#38bdf8",
    words: ["calm", "calmer", "peaceful", "relaxed", "steady", "grounded", "rested", "refreshed", "balanced", "safe", "breathe"],
  },
  {
    name: "Hope & Progress",
    color: "#6366f1",
    words: ["hope", "hopeful", "progress", "better", "improving", "resilient", "clarity", "clear", "forward", "goal"],
  },
  {
    name: "Anxiety & Stress",
    color: "#f59e0b",
    words: ["anxious", "anxiety", "stress", "stressed", "overwhelmed", "panic", "panicked", "worried", "worry", "nervous", "tense", "pressure", "deadline", "racing"],
  },
  {
    name: "Sadness & Loneliness",
    color: "#60a5fa",
    words: ["sad", "sadness", "depressed", "lonely", "isolated", "empty", "numb", "cry", "crying", "hopeless", "hurt"],
  },
  {
    name: "Fatigue & Burnout",
    color: "#a855f7",
    words: ["tired", "exhausted", "drained", "burnout", "insomnia", "sleep", "restless", "heavy", "fatigue"],
  },
  {
    name: "Frustration & Anger",
    color: "#ef4444",
    words: ["angry", "frustrated", "irritable", "mad", "annoyed", "unfair", "conflict"],
  },
];

const THEME_RULES: Array<{ theme: string; keywords: string[] }> = [
  { theme: "Sleep & Rest", keywords: ["sleep", "slept", "insomnia", "tired", "rest", "nap", "night", "bed", "woke", "morning"] },
  { theme: "Work & Career Pressure", keywords: ["work", "job", "deadline", "meeting", "boss", "project", "office", "career", "study", "exam"] },
  { theme: "Relationships & Connection", keywords: ["friend", "friends", "family", "partner", "talk", "social", "conversation", "lonely", "support"] },
  { theme: "Mindfulness & Self-Care", keywords: ["walk", "meditation", "breath", "breathing", "air", "outdoors", "exercise", "journal", "unwind", "self-care"] },
  { theme: "Emotional Regulation", keywords: ["calm", "anxious", "stress", "overwhelmed", "panic", "relief", "relieved", "steady", "hope", "hopeful"] },
  { theme: "Personal Growth", keywords: ["goal", "habit", "progress", "learn", "proud", "steps", "routine", "consistent"] },
];

const CRISIS_PATTERNS = [
  /\bsuicid(e|al)\b/i,
  /\bkill(ing)?\s*(my\s*)?self\b/i,
  /\bend(ing)?\s+(my\s+)?life\b/i,
  /\bharm(ing)?\s*(my\s*)?self\b/i,
  /\bself[\s-]*harm(ing)?\b/i,
  /\bwant\s+to\s+die\b/i,
  /\bdon'?t\s+want\s+to\s+live\b/i,
];

export function containsCrisisSignal(text: string): boolean {
  if (!text) return false;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

export function getSentimentLabel(
  score: number
): "Very Positive" | "Positive" | "Neutral" | "Negative" | "Very Negative" {
  if (score >= 0.45) return "Very Positive";
  if (score >= 0.15) return "Positive";
  if (score > -0.15) return "Neutral";
  if (score > -0.45) return "Negative";
  return "Very Negative";
}

export function analyzeJournalText(text: string): JournalAnalysisResult {
  const cleaned = text.trim();
  const crisisDetected = containsCrisisSignal(cleaned);

  if (!cleaned) {
    return {
      sentiment: { score: 0, position: 50, label: "Neutral" },
      emotions: [],
      themes: [],
      insight: "Add a few sentences to see sentiment and theme patterns.",
      crisisDetected: false,
    };
  }

  // Split by contrast conjunctions ("but", "however", "yet") so later clauses carry higher weight
  const clauses = cleaned.split(/\b(?:but|however|although|yet)\b/i);
  let weightedSum = 0;
  let totalMatches = 0;
  const tokenHits: string[] = [];

  clauses.forEach((clause, clauseIdx) => {
    const clauseWeight = clauses.length > 1 && clauseIdx === clauses.length - 1 ? 1.45 : 1.0;
    const words = clause
      .toLowerCase()
      .replace(/[^a-z0-9'\s-]/g, " ")
      .split(/\s+/)
      .filter(Boolean);

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      tokenHits.push(w);

      const baseVal = POSITIVE_LEXICON[w] ?? NEGATIVE_LEXICON[w];
      if (baseVal === undefined) continue;

      let modifier = 1.0;
      const prev1 = i > 0 ? words[i - 1] : "";
      const prev2 = i > 1 ? words[i - 2] : "";

      if (INTENSIFIERS[prev1]) {
        modifier *= INTENSIFIERS[prev1];
      }
      if (NEGATIONS.has(prev1) || NEGATIONS.has(prev2)) {
        modifier *= -0.75;
      }

      weightedSum += baseVal * modifier * clauseWeight;
      totalMatches += clauseWeight;
    }
  });

  // Smooth normalization so 1-2 words don't slam to +/-1.0 unrealistically
  const rawScore = totalMatches > 0 ? weightedSum / Math.max(2.2, totalMatches * 0.9) : 0;
  const score = Number(Math.max(-1, Math.min(1, rawScore)).toFixed(2));
  const position = Math.round(((score + 1) / 2) * 100);
  const label = getSentimentLabel(score);

  const wordSet = new Set(tokenHits);
  const emotions: DetectedEmotion[] = EMOTION_KEYWORDS.map((group) => {
    const hits = tokenHits.filter((t) => group.words.includes(t)).length;
    const intensity = Math.min(100, hits * 32);
    return { name: group.name, score: intensity, color: group.color };
  })
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const themes = THEME_RULES.filter((rule) =>
    rule.keywords.some((kw) => wordSet.has(kw))
  )
    .map((r) => r.theme)
    .slice(0, 4);

  if (themes.length === 0) {
    themes.push("Daily Reflection");
  }

  let insight = "Your reflection reads fairly balanced and observational.";
  if (crisisDetected) {
    insight =
      "Your writing carries signals of heavy distress. Please consider connecting immediately with a trusted person or calling/texting 988 for free, confidential 24/7 support.";
  } else if (score >= 0.35) {
    insight = `Strong restorative tone detected${themes[0] ? ` around ${themes[0].toLowerCase()}` : ""}. Noting what worked today makes those habits easier to repeat.`;
  } else if (score <= -0.3) {
    insight = `Elevated emotional strain shows up${themes[0] ? ` around ${themes[0].toLowerCase()}` : ""}. A short paced breathing reset or breaking stressors into one small next step may help.`;
  } else if (emotions.some((e) => e.name.includes("Anxiety")) && emotions.some((e) => e.name.includes("Hope") || e.name.includes("Calm"))) {
    insight = "Mixed tension and recovery appear in this entry—stress was present, alongside constructive coping.";
  }

  return {
    sentiment: { score, position, label },
    emotions,
    themes,
    insight,
    crisisDetected,
  };
}
