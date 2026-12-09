import { getMoodLabel } from "./moodPredictor";

export interface ForecastHorizon {
  score: number;
  label: string;
  low: number;
  high: number;
}

export interface MoodForecastResult {
  insufficientData: boolean;
  requiredEntries: number;
  currentEntries: number;
  confidence_percent: number;
  next_day?: ForecastHorizon;
  "3_days"?: ForecastHorizon;
  "7_days"?: ForecastHorizon;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Damped Holt's Linear Exponential Smoothing over chronological mood entries.
 * Never fabricates synthetic neutral days when history is sparse.
 */
export function forecastMoodTrends(
  entries: Array<{ mood: number; date: Date | string }>
): MoodForecastResult {
  const ordered = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  if (ordered.length < 3) {
    return {
      insufficientData: true,
      requiredEntries: 3,
      currentEntries: ordered.length,
      confidence_percent: 0,
    };
  }

  const series = ordered.map((e) => e.mood);
  const alpha = 0.45; // Level smoothing
  const beta = 0.22; // Trend smoothing
  const phi = 0.85; // Trend damping factor for multi-day stability

  let level = series[0];
  let trend = (series[1] - series[0]) * 0.5;
  const oneStepErrors: number[] = [];

  for (let i = 1; i < series.length; i++) {
    const forecast = level + phi * trend;
    oneStepErrors.push(Math.abs(series[i] - forecast));

    const prevLevel = level;
    level = alpha * series[i] + (1 - alpha) * (level + phi * trend);
    trend = beta * (level - prevLevel) + (1 - beta) * phi * trend;
  }

  const mae =
    oneStepErrors.length > 0
      ? oneStepErrors.reduce((a, b) => a + b, 0) / oneStepErrors.length
      : 1.2;

  const project = (stepsAhead: number): ForecastHorizon => {
    let dampedSum = 0;
    for (let h = 1; h <= stepsAhead; h++) {
      dampedSum += phi ** h;
    }
    const raw = clamp(level + trend * dampedSum, 1, 10);
    const spread = Math.max(0.5, mae * Math.sqrt(stepsAhead) * 0.85);

    const score = Number(raw.toFixed(1));
    return {
      score,
      label: getMoodLabel(score),
      low: Number(clamp(raw - spread, 1, 10).toFixed(1)),
      high: Number(clamp(raw + spread, 1, 10).toFixed(1)),
    };
  };

  const confidencePercent = Math.round(
    clamp(50 + Math.min(30, ordered.length * 1.5) - mae * 8, 42, 92)
  );

  return {
    insufficientData: false,
    requiredEntries: 3,
    currentEntries: ordered.length,
    confidence_percent: confidencePercent,
    next_day: project(1),
    "3_days": project(3),
    "7_days": project(7),
  };
}
