import { describe, expect, it } from "vitest";
import { analyzeJournalText, containsCrisisSignal } from "../ml/sentiment";
import { buildGroundedFallbackReply, matchCbtGuidance } from "../ml/cbtCoach";
import { predictNextDayMood } from "../ml/moodPredictor";
import { forecastMoodTrends } from "../ml/forecaster";
import { computeWellnessSummary } from "../ml/insights";

describe("Journal NLP & Crisis Safety", () => {
  it("scores positive vs negative reflections accurately and handles negation", () => {
    const pos = analyzeJournalText("I feel calm, grateful, and hopeful after a refreshing walk.");
    const neg = analyzeJournalText("I feel overwhelmed, anxious, and exhausted.");
    const negated = analyzeJournalText("I am not happy and feel stressed today.");

    expect(pos.sentiment.score).toBeGreaterThan(0.25);
    expect(neg.sentiment.score).toBeLessThan(-0.25);
    expect(negated.sentiment.score).toBeLessThan(0);
    expect(pos.crisisDetected).toBe(false);
  });

  it("detects explicit self-harm signals reliably", () => {
    expect(containsCrisisSignal("Sometimes I think about ending my life")).toBe(true);
    expect(containsCrisisSignal("I had a busy meeting at work today")).toBe(false);
  });
});

describe("Adaptive Mood Prediction & Damped Forecasting", () => {
  it("preserves explicit zero values without replacing with defaults", () => {
    const predZeroAnxiety = predictNextDayMood([
      {
        mood: 8,
        anxiety: 0,
        sleepHours: 8,
        physicalActivity: 0,
        socialInteraction: 0,
        screenTimeHours: 2,
        journalSentimentScore: 0.4,
        date: "2026-12-01T10:00:00Z",
      },
    ]);
    const predHighAnxiety = predictNextDayMood([
      {
        mood: 8,
        anxiety: 9,
        sleepHours: 8,
        physicalActivity: 0,
        socialInteraction: 0,
        screenTimeHours: 2,
        journalSentimentScore: 0.4,
        date: "2026-12-01T10:00:00Z",
      },
    ]);

    expect(predZeroAnxiety.predicted_mood).toBeGreaterThan(predHighAnxiety.predicted_mood);
    expect(predZeroAnxiety.mode).toBe("baseline-calibrated");
  });

  it("switches to personalized Ridge regression when >= 5 entries exist", () => {
    const history = Array.from({ length: 10 }, (_, idx) => ({
      mood: 5 + (idx % 4),
      anxiety: 4 - (idx % 3),
      sleepHours: 6.5 + (idx % 3) * 0.5,
      physicalActivity: 20 + idx * 3,
      socialInteraction: 2,
      screenTimeHours: 4,
      journalSentimentScore: 0.2,
      date: new Date(Date.UTC(2026, 11, idx + 1)).toISOString(),
    }));

    const pred = predictNextDayMood(history);
    expect(pred.mode).toBe("hybrid-personalized");
    expect(pred.predicted_mood).toBeGreaterThanOrEqual(1);
    expect(pred.predicted_mood).toBeLessThanOrEqual(10);
    expect(pred.confidence_percent).toBeGreaterThanOrEqual(40);
  });

  it("refuses to pad insufficient data in forecaster and returns damped horizon with >= 3 logs", () => {
    const tooFew = forecastMoodTrends([
      { mood: 6, date: "2026-12-01T10:00:00Z" },
      { mood: 7, date: "2026-12-02T10:00:00Z" },
    ]);
    expect(tooFew.insufficientData).toBe(true);

    const valid = forecastMoodTrends([
      { mood: 5, date: "2026-12-01T10:00:00Z" },
      { mood: 6, date: "2026-12-02T10:00:00Z" },
      { mood: 7, date: "2026-12-03T10:00:00Z" },
      { mood: 8, date: "2026-12-04T10:00:00Z" },
    ]);
    expect(valid.insufficientData).toBe(false);
    expect(valid.next_day?.score).toBeGreaterThanOrEqual(1);
    expect(valid["7_days"]?.high).toBeGreaterThanOrEqual(valid["7_days"]?.low ?? 0);
  });
});

describe("Wellness & Correlation Analytics", () => {
  it("computes sleep/activity correlations preserving 0 values", () => {
    const summary = computeWellnessSummary({
      moods: [
        { mood: 3, anxiety: 8, sleepHours: 4, physicalActivity: 0, socialInteraction: 0, date: new Date().toISOString() },
        { mood: 5, anxiety: 5, sleepHours: 6, physicalActivity: 15, socialInteraction: 1, date: new Date(Date.now() - 86400000).toISOString() },
        { mood: 8, anxiety: 2, sleepHours: 8, physicalActivity: 45, socialInteraction: 3, date: new Date(Date.now() - 2 * 86400000).toISOString() },
      ],
      journals: [{ createdAt: new Date().toISOString() }],
      goals: [{ isCompleted: false, steps: [{ isCompleted: true }, { isCompleted: false }] }],
    });

    expect(summary.overall).toBeGreaterThan(0);
    const activityMetric = summary.correlations.find((c) => c.label === "Physical Movement");
    expect(activityMetric?.correlation).toBeGreaterThan(0.5);
  });

  it("tracks Screen Time correlations cleanly and prioritizes strongest patterns first", () => {
    const summary = computeWellnessSummary({
      moods: [
        {
          mood: 9,
          anxiety: 4,
          sleepHours: 7,
          physicalActivity: 20,
          socialInteraction: 2,
          screenTimeHours: 0,
          date: new Date().toISOString(),
        },
        {
          mood: 6,
          anxiety: 4,
          sleepHours: 7,
          physicalActivity: 20,
          socialInteraction: 2,
          screenTimeHours: 5,
          date: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          mood: 3,
          anxiety: 4,
          sleepHours: 7,
          physicalActivity: 20,
          socialInteraction: 2,
          screenTimeHours: 10,
          date: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
      ],
      journals: [],
      goals: [],
    });

    const screenMetric = summary.correlations.find((c) => c.label === "Screen Time");
    expect(screenMetric?.correlation).toBe(-1);
    expect(screenMetric?.strength).toBe("Strong Pattern");
    expect(summary.correlations[0]?.label).toBe("Screen Time");
  });
});

describe("Grounded CBT Coach", () => {
  it("routes work stress, anxiety, and follow-up turns into actionable prompts", () => {
    const workTopic = matchCbtGuidance("I feel behind on a big exam deadline");
    expect(workTopic.topic).toBe("work-stress");
    expect(workTopic.reframePrompt.length).toBeGreaterThan(15);

    const followUp = buildGroundedFallbackReply({
      message: "What next?",
      history: [{ role: "user", text: "I feel anxious and worried tonight" }],
      recentMoods: [{ mood: 4, anxiety: 7, sleepHours: 5.5 }],
      recentThemes: ["Sleep & Rest"],
      matchedResources: [],
      suggestedExercise: { title: "4-7-8 Breathing", duration: 5, category: "Breathing" },
    });

    expect(followUp.text).toContain("shorter rest recently");
    expect(followUp.text).toContain("4-7-8 Breathing");
    expect(followUp.followUpPrompts.length).toBeGreaterThan(0);
  });
});
