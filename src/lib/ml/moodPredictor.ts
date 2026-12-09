export interface MoodFeatureRecord {
  mood: number;
  energy?: number | null;
  anxiety?: number | null;
  sleepHours?: number | null;
  physicalActivity?: number | null;
  socialInteraction?: number | null;
  screenTimeHours?: number | null;
  journalSentimentScore?: number | null;
  date: Date | string;
}

export interface MoodDriver {
  factor: string;
  impact: "positive" | "negative" | "neutral";
  detail: string;
}

export interface MoodPredictionOutput {
  predicted_mood: number;
  label: string;
  confidence_percent: number;
  confidence: "high" | "medium" | "low";
  mode: "baseline-calibrated" | "hybrid-personalized";
  sample_count: number;
  drivers: MoodDriver[];
}

export function getMoodLabel(score: number): string {
  if (score >= 8) return "Excellent";
  if (score >= 6.5) return "Good";
  if (score >= 4.5) return "Neutral";
  if (score >= 3) return "Poor";
  return "Terrible";
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function toVector(entry: MoodFeatureRecord): number[] {
  const sleep = entry.sleepHours ?? 7;
  const anxiety = entry.anxiety ?? 3;
  const activity = Math.min(90, entry.physicalActivity ?? 20) / 30; // scaled ~0..3
  const social = Math.min(8, entry.socialInteraction ?? 2) / 2; // scaled ~0..4
  const screen = Math.min(12, entry.screenTimeHours ?? 4);
  const sentiment = entry.journalSentimentScore ?? 0;
  const prevMood = entry.mood ?? 5;

  // Optimal sleep centered around 7.5 hours (penalizes deficits and oversleeping)
  const sleepQuality = 1 - Math.abs(sleep - 7.5) / 4;

  return [
    1, // bias
    sleepQuality,
    -anxiety / 10,
    activity,
    social,
    -Math.max(0, screen - 4) / 8,
    sentiment,
    prevMood / 10,
  ];
}

function baselinePredict(entry: MoodFeatureRecord): number {
  const sleep = entry.sleepHours ?? 7;
  const anxiety = entry.anxiety ?? 3;
  const activity = entry.physicalActivity ?? 20;
  const social = entry.socialInteraction ?? 2;
  const screen = entry.screenTimeHours ?? 4;
  const sentiment = entry.journalSentimentScore ?? 0;
  const prevMood = entry.mood ?? 5;

  // Calibrated baseline scoring on 1..10 scale
  const sleepEffect = sleep >= 7 && sleep <= 9 ? 0.75 : sleep >= 6 ? 0.15 : -0.85;
  const anxietyEffect = -0.24 * anxiety;
  const activityEffect = Math.min(0.85, (activity / 45) * 0.85);
  const socialEffect = Math.min(0.65, (social / 3) * 0.65);
  const screenEffect = screen > 5 ? -0.14 * (screen - 5) : 0;
  const sentimentEffect = sentiment * 0.85;

  const anchor = 0.55 * prevMood + 0.45 * 5.8;
  const raw =
    anchor +
    sleepEffect +
    anxietyEffect +
    activityEffect +
    socialEffect +
    screenEffect +
    sentimentEffect;

  return clamp(raw, 1, 10);
}

/**
 * Solves (X^T X + lambda * I) * w = X^T y via Gaussian elimination with partial pivoting.
 */
function solveRidgeRegression(X: number[][], y: number[], lambda = 3.0): number[] | null {
  const n = X.length;
  const d = X[0]?.length ?? 0;
  if (n < 4 || d === 0) return null;

  const A: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  const b: number[] = Array(d).fill(0);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < d; j++) {
      b[j] += X[i][j] * y[i];
      for (let k = 0; k < d; k++) {
        A[j][k] += X[i][j] * X[i][k];
      }
    }
  }

  // Regularize feature weights (don't shrink bias term A[0][0])
  for (let j = 1; j < d; j++) {
    A[j][j] += lambda;
  }
  A[0][0] += 0.01;

  // Augmented matrix [A | b]
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < d; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < d; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivotRow][col])) {
        pivotRow = row;
      }
    }
    if (Math.abs(M[pivotRow][col]) < 1e-8) return null;

    [M[col], M[pivotRow]] = [M[pivotRow], M[col]];

    const pivot = M[col][col];
    for (let k = col; k <= d; k++) M[col][k] /= pivot;

    for (let row = 0; row < d; row++) {
      if (row === col) continue;
      const factor = M[row][col];
      for (let k = col; k <= d; k++) {
        M[row][k] -= factor * M[col][k];
      }
    }
  }

  return M.map((row) => row[d]);
}

function dot(a: number[], b: number[]): number {
  return a.reduce((sum, val, idx) => sum + val * b[idx], 0);
}

function extractDrivers(latest: MoodFeatureRecord): MoodDriver[] {
  const drivers: MoodDriver[] = [];
  const sleep = latest.sleepHours ?? 7;
  const anxiety = latest.anxiety ?? 0;
  const activity = latest.physicalActivity ?? 0;
  const social = latest.socialInteraction ?? 0;
  const sentiment = latest.journalSentimentScore ?? 0;

  if (sleep >= 7 && sleep <= 9) {
    drivers.push({ factor: "Sleep", impact: "positive", detail: `${sleep}h restful sleep supports recovery` });
  } else if (sleep < 6) {
    drivers.push({ factor: "Sleep", impact: "negative", detail: `${sleep}h short sleep lowers baseline resilience` });
  }

  if (activity >= 30) {
    drivers.push({ factor: "Movement", impact: "positive", detail: `${activity} min activity boosts mood regulation` });
  } else if (activity === 0) {
    drivers.push({ factor: "Movement", impact: "neutral", detail: "Light movement today could raise tomorrow's score" });
  }

  if (anxiety >= 6) {
    drivers.push({ factor: "Stress / Anxiety", impact: "negative", detail: `Anxiety at ${anxiety}/10 adds load` });
  } else if (anxiety <= 2) {
    drivers.push({ factor: "Low Anxiety", impact: "positive", detail: `Calm baseline (${anxiety}/10 anxiety)` });
  }

  if (social >= 2) {
    drivers.push({ factor: "Social Connection", impact: "positive", detail: `${social}h connection adds stability` });
  }

  if (sentiment >= 0.25) {
    drivers.push({ factor: "Journal Tone", impact: "positive", detail: "Recent reflection shows constructive outlook" });
  } else if (sentiment <= -0.25) {
    drivers.push({ factor: "Journal Tone", impact: "negative", detail: "Recent journal reflects emotional strain" });
  }

  return drivers.slice(0, 3);
}

/**
 * Chronological entries expected (oldest -> newest), or sorted inside defensively.
 */
export function predictNextDayMood(entries: MoodFeatureRecord[]): MoodPredictionOutput {
  if (entries.length === 0) {
    return {
      predicted_mood: 6.0,
      label: "Neutral",
      confidence_percent: 35,
      confidence: "low",
      mode: "baseline-calibrated",
      sample_count: 0,
      drivers: [
        {
          factor: "Getting Started",
          impact: "neutral",
          detail: "Log your first mood entry to calibrate predictions",
        },
      ],
    };
  }

  const ordered = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const latest = ordered[ordered.length - 1];
  const basePred = baselinePredict(latest);

  // Train personalized Ridge Regression on consecutive day transitions if enough history exists
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < ordered.length - 1; i++) {
    X.push(toVector(ordered[i]));
    y.push(ordered[i + 1].mood);
  }

  let finalPred = basePred;
  let mode: "baseline-calibrated" | "hybrid-personalized" = "baseline-calibrated";
  let rmse = 1.6;

  if (X.length >= 4) {
    const weights = solveRidgeRegression(X, y, 3.5);
    if (weights) {
      const ridgePred = clamp(dot(toVector(latest), weights), 1, 10);
      const personalWeight = clamp((X.length - 3) / 22, 0.2, 0.85);
      finalPred = clamp(personalWeight * ridgePred + (1 - personalWeight) * basePred, 1, 10);
      mode = "hybrid-personalized";

      // Compute residual RMSE over training transitions for honest confidence calculation
      const sqErr = X.reduce((sum, row, idx) => {
        const p = clamp(
          personalWeight * clamp(dot(row, weights), 1, 10) +
            (1 - personalWeight) * baselinePredict(ordered[idx]),
          1,
          10
        );
        return sum + (p - y[idx]) ** 2;
      }, 0);
      rmse = Math.sqrt(sqErr / X.length);
    }
  }

  const rounded = Number(finalPred.toFixed(1));
  const dataBonus = Math.min(28, ordered.length * 1.4);
  const accuracyScore = clamp(65 + dataBonus - rmse * 10, 40, 94);
  const confidencePercent = Math.round(accuracyScore);
  const confidence: "high" | "medium" | "low" =
    confidencePercent >= 75 ? "high" : confidencePercent >= 55 ? "medium" : "low";

  return {
    predicted_mood: rounded,
    label: getMoodLabel(rounded),
    confidence_percent: confidencePercent,
    confidence,
    mode,
    sample_count: ordered.length,
    drivers: extractDrivers(latest),
  };
}
