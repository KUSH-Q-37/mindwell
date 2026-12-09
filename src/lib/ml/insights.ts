export interface MoodInsightMetric {
  label: string;
  correlation: number;
  strength: "Strong Pattern" | "Moderate Pattern" | "Mild Pattern";
  summary: string;
}

export interface WellnessFactor {
  name: string;
  value: number;
  color: string;
}

export interface WellnessSummary {
  overall: number;
  factors: WellnessFactor[];
  tip: string;
  momentumPercent: number;
  recentAverageMood: number | null;
  correlations: MoodInsightMetric[];
}

function average(nums: number[]): number {
  return nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

export function pearsonCorrelation(x: number[], y: number[]): number | null {
  if (x.length < 3 || x.length !== y.length) return null;
  const xMean = average(x);
  const yMean = average(y);

  let cov = 0;
  let xVar = 0;
  let yVar = 0;

  for (let i = 0; i < x.length; i++) {
    const dx = x[i] - xMean;
    const dy = y[i] - yMean;
    cov += dx * dy;
    xVar += dx * dx;
    yVar += dy * dy;
  }

  const denom = Math.sqrt(xVar) * Math.sqrt(yVar);
  if (denom < 1e-8) return null;
  return Number((cov / denom).toFixed(2));
}

export function computeWellnessSummary(params: {
  moods: Array<{
    mood: number;
    anxiety: number | null;
    sleepHours: number | null;
    physicalActivity: number | null;
    socialInteraction: number | null;
    screenTimeHours?: number | null;
    date: Date | string;
  }>;
  journals: Array<{ createdAt: Date | string }>;
  goals: Array<{
    isCompleted: boolean;
    steps?: Array<{ isCompleted: boolean }>;
  }>;
}): WellnessSummary {
  const { moods, journals, goals } = params;

  const sortedMoods = [...moods].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // 1. Mood component (recent 7 entries)
  const recentMoods = sortedMoods.slice(0, 7);
  const moodScore =
    recentMoods.length > 0 ? (average(recentMoods.map((m) => m.mood)) / 10) * 100 : 0;

  // 2. Journaling consistency (entries in last 7 days)
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentJournals = journals.filter(
    (j) => new Date(j.createdAt).getTime() >= sevenDaysAgo
  );
  const journalScore = Math.min(100, (recentJournals.length / 7) * 100);

  // 3. Goals & steps progress
  let goalsScore = 0;
  if (goals.length > 0) {
    const completedGoals = goals.filter((g) => g.isCompleted).length;
    const inProgress = goals.filter((g) => !g.isCompleted);
    let stepCompletion = 0;
    if (inProgress.length > 0) {
      for (const goal of inProgress) {
        if (goal.steps && goal.steps.length > 0) {
          stepCompletion +=
            goal.steps.filter((s) => s.isCompleted).length / goal.steps.length;
        }
      }
      stepCompletion /= inProgress.length;
    }
    goalsScore = ((completedGoals / goals.length) * 0.7 + stepCompletion * 0.3) * 100;
  }

  // 4. Sleep quality (preserving 0 as valid recorded sleep)
  const sleepEntries = sortedMoods.filter(
    (m) => m.sleepHours !== null && m.sleepHours !== undefined
  );
  let sleepScore = 0;
  if (sleepEntries.length > 0) {
    const avgSleep = average(sleepEntries.slice(0, 7).map((m) => Number(m.sleepHours)));
    if (avgSleep >= 7 && avgSleep <= 9) sleepScore = 100;
    else if ((avgSleep >= 6 && avgSleep < 7) || (avgSleep > 9 && avgSleep <= 10))
      sleepScore = 80;
    else if ((avgSleep >= 5 && avgSleep < 6) || avgSleep > 10) sleepScore = 60;
    else sleepScore = 40;
  }

  const overall = Math.round(
    moodScore * 0.3 + journalScore * 0.2 + goalsScore * 0.3 + sleepScore * 0.2
  );

  // Weekly trend comparison: last 7 days vs prior 7 days
  const fourteenDaysAgo = Date.now() - 14 * 86400000;
  const currentWeek = sortedMoods.filter((m) => new Date(m.date).getTime() >= sevenDaysAgo);
  const priorWeek = sortedMoods.filter((m) => {
    const ts = new Date(m.date).getTime();
    return ts >= fourteenDaysAgo && ts < sevenDaysAgo;
  });

  const curAvg = currentWeek.length > 0 ? average(currentWeek.map((m) => m.mood)) : null;
  const prevAvg = priorWeek.length > 0 ? average(priorWeek.map((m) => m.mood)) : null;
  const momentumPercent =
    curAvg !== null && prevAvg !== null && prevAvg > 0
      ? Math.round(((curAvg - prevAvg) / prevAvg) * 100)
      : 0;

  // Plain-English insights matched accurately to correlation strength
  const correlations: MoodInsightMetric[] = [];
  const candidates: Array<{
    label: string;
    extract: (m: (typeof sortedMoods)[number]) => number | null | undefined;
    describe: (r: number) => string;
  }> = [
    {
      label: "Sleep",
      extract: (m) => m.sleepHours,
      describe: (r) =>
        r >= 0.5
          ? "More sleep strongly connects with happier mood days for you."
          : r >= 0.25
          ? "Getting enough sleep gently lifts your mood."
          : r >= 0
          ? "Sleep shows a light link with your recent mood."
          : "Even on busier nights, mood didn't track closely with sleep hours.",
    },
    {
      label: "Physical Movement",
      extract: (m) => m.physicalActivity,
      describe: (r) =>
        r >= 0.5
          ? "Staying active clearly boosts your mood scores."
          : r >= 0.25
          ? "Days with movement tend to leave you feeling a bit brighter."
          : "Activity hasn't shown a big effect on your mood yet.",
    },
    {
      label: "Social Time",
      extract: (m) => m.socialInteraction,
      describe: (r) =>
        r >= 0.5
          ? "Time with people you care about strongly improves your day."
          : r >= 0.25
          ? "Connecting with others tends to support a steadier mood."
          : "Social time shows only a mild effect in recent check-ins.",
    },
    {
      label: "Stress & Anxiety",
      extract: (m) => m.anxiety,
      describe: (r) =>
        r <= -0.5
          ? "Lower stress levels go hand-in-hand with your best mood days."
          : r <= -0.25
          ? "Calmer, lower-anxiety days tend to raise your mood."
          : "Your mood and stress levels have been shifting independently lately.",
    },
    {
      label: "Screen Time",
      extract: (m) => m.screenTimeHours,
      describe: (r) =>
        r <= -0.5
          ? "Shorter screen time strongly connects with brighter, calmer moods."
          : r <= -0.25
          ? "Stepping away from screens earlier tends to support steadier mood."
          : r >= 0.25
          ? "Screen hours shifted alongside social or work days—taking breaks still helps."
          : "Screen time has shown only a light connection to your mood lately.",
    },
  ];

  for (const c of candidates) {
    const valid = sortedMoods.filter(
      (m) => c.extract(m) !== null && c.extract(m) !== undefined
    );
    const r = pearsonCorrelation(
      valid.map((m) => Number(c.extract(m))),
      valid.map((m) => m.mood)
    );
    if (r !== null) {
      const absR = Math.abs(r);
      correlations.push({
        label: c.label,
        correlation: r,
        strength:
          absR >= 0.5 ? "Strong Pattern" : absR >= 0.25 ? "Moderate Pattern" : "Mild Pattern",
        summary: c.describe(r),
      });
    }
  }

  // Surface the strongest personal habit patterns first
  correlations.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));

  const factorPairs: Array<{ key: string; val: number; tip: string }> = [
    {
      key: "mood",
      val: moodScore,
      tip: "Try a 5-minute breathing or calming exercise today to help your mind reset.",
    },
    {
      key: "journal",
      val: journalScore,
      tip: "Writing just 3 quick sentences in your journal each day helps make sense of how you feel.",
    },
    {
      key: "goals",
      val: goalsScore,
      tip: "Break one goal into a tiny 10-minute step today—small wins build real confidence.",
    },
    {
      key: "sleep",
      val: sleepScore,
      tip: "Aiming for 7 to 9 hours of rest with a quiet wind-down routine is one of the easiest ways to feel steadier.",
    },
  ];
  factorPairs.sort((a, b) => a.val - b.val);

  return {
    overall,
    factors: [
      { name: "Mood", value: Math.round(moodScore), color: "#5ac8fa" },
      { name: "Journaling", value: Math.round(journalScore), color: "#ff9500" },
      { name: "Goals", value: Math.round(goalsScore), color: "#4cd964" },
      { name: "Sleep", value: Math.round(sleepScore), color: "#5856d6" },
    ],
    tip: factorPairs[0].tip,
    momentumPercent,
    recentAverageMood:
      recentMoods.length > 0
        ? Number(average(recentMoods.map((m) => m.mood)).toFixed(1))
        : null,
    correlations,
  };
}
