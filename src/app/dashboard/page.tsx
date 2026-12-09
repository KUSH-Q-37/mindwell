"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Flame,
  Lightbulb,
  Monitor,
  Moon,
  PlusCircle,
  Smile,
  Sparkles,
  Sprout,
  TrendingDown,
  TrendingUp,
  Users,
  Wind,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";
import { MoodTrendChart } from "@/components/charts/MoodTrendChart";
import { MoodCalendarHeatmap } from "@/components/charts/MoodCalendarHeatmap";
import { BreathingModal } from "@/components/exercises/BreathingModal";
import {
  FeatureJournalIcon,
  HeroWellnessArtwork,
  MetricGoalsIcon,
  MetricMoodIcon,
  MetricStreakIcon,
} from "@/components/icons/WellnessIllustrations";
import type { MoodPredictionOutput } from "@/lib/ml/moodPredictor";
import type { MoodForecastResult } from "@/lib/ml/forecaster";
import type { WellnessSummary } from "@/lib/ml/insights";

interface MoodRow {
  id: string;
  mood: number;
  date: string;
  notes: string;
}

interface CatalogItem {
  id: string;
  title: string;
  category: string;
  duration?: number;
}

const FACTOR_COLORS: Record<string, string> = {
  Mood: "#2563eb",
  Journaling: "#d97706",
  Goals: "#0d9488",
  Sleep: "#4f46e5",
};

const QUICK_MOODS = [
  { mood: 2, label: "Low", emoji: "🌧️", cls: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100" },
  { mood: 4, label: "Tough", emoji: "⛅", cls: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100" },
  { mood: 6, label: "Okay", emoji: "🌤️", cls: "border-[#bfdbfe] bg-[#eef4ff] text-[#1d4ed8] hover:bg-[#dbeafe]" },
  { mood: 8, label: "Good", emoji: "☀️", cls: "border-[#99f6e4] bg-[#f0fdfa] text-[#0f766e] hover:bg-[#ccfbf1]" },
  { mood: 9, label: "Great", emoji: "✨", cls: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" },
] as const;

export default function DashboardPage() {
  const { user, stats, refreshUser } = useAuth();
  const [moods, setMoods] = useState<MoodRow[]>([]);
  const [prediction, setPrediction] = useState<MoodPredictionOutput | null>(null);
  const [forecast, setForecast] = useState<MoodForecastResult | null>(null);
  const [wellness, setWellness] = useState<WellnessSummary | null>(null);
  const [exercises, setExercises] = useState<CatalogItem[]>([]);
  const [resources, setResources] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickSavingMood, setQuickSavingMood] = useState<number | null>(null);
  const [quickSavedLabel, setQuickSavedLabel] = useState<string | null>(null);
  const [showBreathing, setShowBreathing] = useState(false);

  const loadDashboard = async (checkActive?: () => boolean) => {
    try {
      const [moodsRes, insightsRes, exRes, resRes] = await Promise.all([
        fetch("/api/moods"),
        fetch("/api/moods/insights"),
        fetch("/api/exercises"),
        fetch("/api/resources"),
      ]);

      if (checkActive && !checkActive()) return;

      if (moodsRes.ok) setMoods(await moodsRes.json());
      if (insightsRes.ok) {
        const ins = await insightsRes.json();
        setPrediction(ins.prediction);
        setForecast(ins.forecast);
        setWellness(ins.wellness);
      }
      if (exRes.ok) setExercises(await exRes.json());
      if (resRes.ok) setResources(await resRes.json());
    } finally {
      if (!checkActive || checkActive()) setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    loadDashboard(() => active);
    return () => {
      active = false;
    };
  }, []);

  const handleQuickCheckIn = async (moodValue: number, label: string) => {
    if (quickSavingMood !== null) return;
    setQuickSavingMood(moodValue);
    setQuickSavedLabel(null);
    try {
      const res = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: moodValue,
          energy: moodValue,
          anxiety: moodValue <= 4 ? 6 : 2,
          sleepHours: 7,
          physicalActivity: 15,
          socialInteraction: 1,
          screenTimeHours: 4,
          notes: `Quick check-in (${label}) from dashboard`,
        }),
      });
      if (res.ok) {
        setQuickSavedLabel(label);
        await Promise.all([refreshUser(), loadDashboard()]);
      }
    } finally {
      setQuickSavingMood(null);
    }
  };

  const latestMood = moods[0]?.mood ?? null;
  const avgMood =
    moods.length > 0
      ? (moods.reduce((s, m) => s + m.mood, 0) / moods.length).toFixed(1)
      : "N/A";
  const trendText =
    moods.length < 2
      ? "N/A"
      : moods[0].mood > moods[1].mood
      ? "Improving ↑"
      : moods[0].mood < moods[1].mood
      ? "Declining ↓"
      : "Steady →";

  const recentSevenMoods = moods.slice(0, 7);

  const getFactorIcon = (name: string) => {
    switch (name) {
      case "Mood":
        return <Smile size={15} />;
      case "Journaling":
        return <BookOpen size={15} />;
      case "Goals":
        return <Activity size={15} />;
      default:
        return <Moon size={15} />;
    }
  };

  const getPredictionInsight = (score: number) => {
    if (score >= 8)
      return "Things look bright ahead. Your recent rest and habits are supporting a strong mood.";
    if (score >= 6)
      return "Tomorrow looks steady. Your sleep and daily routines are keeping things balanced.";
    if (score >= 4)
      return "Tomorrow may feel a little tiring. Taking 10 minutes to breathe or stretch can help.";
    return "Tomorrow could feel heavy. Try to prioritize rest tonight and reach out to someone you trust.";
  };

  const wellnessArcTotal = 245;
  const wellnessScore = Math.max(0, Math.min(100, wellness?.overall ?? 0));
  const wellnessArcDash = Math.round((wellnessScore / 100) * wellnessArcTotal);

  return (
    <ProtectedPage>
      <div className="space-y-7">
        {/* Welcome Hero & Wellness Score Gauge */}
        <section className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
          <div className="daylight-card relative flex flex-col items-center justify-between gap-6 overflow-hidden border-[#bfdbfe] bg-gradient-to-br from-white/95 via-[#f4f8ff]/95 to-[#e8f5f3]/90 p-6 sm:p-8 md:flex-row xl:col-span-8">
            <div className="relative z-10 flex max-w-xl flex-col items-start gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#99f6e4] bg-[#ccfbf1]/60 px-3.5 py-1 font-heading text-xs font-bold text-[#0f766e]">
                <span className="h-2 w-2 rounded-full bg-[#0d9488]" />
                <span>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  &bull; Daily Check-In
                </span>
              </div>

              <h1 className="m-0 font-heading text-3xl leading-tight font-extrabold text-[var(--text-primary)] sm:text-4xl">
                Welcome, {user?.firstName || user?.username}!
              </h1>
              <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Here is a simple look at how you&apos;ve been feeling and what helps you most. Take a moment to check in or breathe.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/mood-tracker/new"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-5 py-2.5 font-heading text-sm font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.26)] transition hover:opacity-95"
                >
                  <PlusCircle size={17} />
                  Full Check-In
                </Link>
                <button
                  type="button"
                  onClick={() => setShowBreathing(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#bfdbfe] bg-[#eef4ff] px-4 py-2.5 font-heading text-sm font-semibold text-[#1d4ed8] transition hover:bg-[#dbeafe]"
                >
                  <Wind size={16} />
                  Calm &amp; Breathe
                </button>
              </div>

              <div className="w-full pt-1">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-heading text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                    1-Tap Quick Check-In
                  </span>
                  {quickSavedLabel && (
                    <span className="inline-flex items-center gap-1 font-heading text-xs font-semibold text-[#0d9488]">
                      <CheckCircle2 size={13} />
                      Saved ({quickSavedLabel})!
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_MOODS.map((q) => (
                    <button
                      key={q.mood}
                      type="button"
                      disabled={quickSavingMood !== null}
                      onClick={() => handleQuickCheckIn(q.mood, q.label)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-heading text-xs font-bold transition disabled:opacity-50 ${q.cls}`}
                    >
                      <span>{q.emoji}</span>
                      <span>
                        {quickSavingMood === q.mood ? "Saving..." : q.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex w-full shrink-0 items-center justify-center md:w-56 lg:w-64">
              <HeroWellnessArtwork className="h-auto max-h-52 w-full drop-shadow-xs" />
            </div>
          </div>

          {/* Wellness Score Arc Gauge Card */}
          <div className="daylight-card flex flex-col items-center justify-between border-[#bfdbfe] p-6 text-center xl:col-span-4">
            <div className="flex w-full items-center justify-between">
              <span className="font-heading text-sm font-bold text-[var(--text-primary)]">
                Wellness Score
              </span>
              <span className="rounded-full bg-[#e5effe] px-2.5 py-0.5 font-heading text-xs font-bold text-[#1d4ed8]">
                Out of 100
              </span>
            </div>

            <div className="relative my-2 flex h-36 w-48 items-center justify-center">
              <svg
                aria-label={`Wellness Score ${wellnessScore} out of 100`}
                className="h-full w-full overflow-visible"
                viewBox="0 0 200 130"
              >
                <defs>
                  <linearGradient id="wellnessArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="50%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                </defs>
                <path
                  d="M 22 108 A 78 78 0 0 1 178 108"
                  fill="none"
                  stroke="#e2ecfe"
                  strokeLinecap="round"
                  strokeWidth="16"
                />
                <path
                  d="M 22 108 A 78 78 0 0 1 178 108"
                  fill="none"
                  stroke="url(#wellnessArcGrad)"
                  strokeDasharray={`${wellnessArcDash} ${wellnessArcTotal}`}
                  strokeLinecap="round"
                  strokeWidth="16"
                />
              </svg>
              <div className="absolute bottom-2 flex flex-col items-center">
                <div className="flex items-baseline gap-1">
                  <span className="font-heading text-4xl font-extrabold text-[var(--text-primary)]">
                    {wellness ? wellness.overall : "--"}
                  </span>
                  <span className="font-heading text-xs font-semibold text-[var(--text-muted)]">
                    / 100
                  </span>
                </div>
                <span className="mt-1 rounded-full bg-[#dbeafe] px-3 py-0.5 font-heading text-xs font-bold text-[#1d4ed8]">
                  {wellnessScore >= 75
                    ? "Thriving"
                    : wellnessScore >= 55
                    ? "Steady"
                    : wellnessScore > 0
                    ? "Building"
                    : "Getting Started"}
                </span>
              </div>
            </div>

            <p className="m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
              {wellness?.tip ||
                "Daily check-ins and restful sleep help keep your mood balanced."}
            </p>
          </div>
        </section>

        {/* Gamification Banner + 4 Pastel Summary Cards */}
        <div
          style={{ background: "var(--calm-gradient)" }}
          className="flex flex-col items-start justify-between gap-3 rounded-2xl px-6 py-4 text-white shadow-[0_8px_22px_rgba(37,99,235,0.2)] md:flex-row md:items-center"
        >
          <div className="flex items-center gap-3 font-heading text-[1.02rem] font-bold">
            <Flame size={20} />
            <span>
              Current Streak: {user?.currentStreak ?? 0} Days (Best: {user?.longestStreak ?? 0})
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {user?.badges && user.badges.length > 0 ? (
              user.badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full bg-white/25 px-3 py-1 font-heading text-xs font-semibold backdrop-blur-xs"
                >
                  {badge}
                </span>
              ))
            ) : (
              <span className="rounded-full bg-white/25 px-3 py-1 font-heading text-xs font-semibold backdrop-blur-xs">
                Check in daily to earn badges!
              </span>
            )}
          </div>
        </div>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="daylight-card flex items-start justify-between gap-4 border-[#bfdbfe] p-5">
            <div className="flex flex-col gap-1">
              <span className="font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Daily Streak
              </span>
              <span className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                {user?.currentStreak ?? 0} Days
              </span>
              <span className="text-xs font-medium text-[#2563eb]">
                Best: {user?.longestStreak ?? 0} days
              </span>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#bfdbfe] bg-[#eef4ff]">
              <MetricStreakIcon />
            </div>
          </div>

          <div className="daylight-card flex items-start justify-between gap-4 border-[#99f6e4] p-5">
            <div className="flex flex-col gap-1">
              <span className="font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Average Mood
              </span>
              <span className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                {avgMood !== "N/A" ? `${avgMood} / 10` : "No data"}
              </span>
              <span className="text-xs font-medium text-[#0d9488]">Trend: {trendText}</span>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#99f6e4] bg-[#e8f5f3]">
              <MetricMoodIcon />
            </div>
          </div>

          <div className="daylight-card flex items-start justify-between gap-4 border-[#c7d2fe] p-5">
            <div className="flex flex-col gap-1">
              <span className="font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Active Goals
              </span>
              <span className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                {stats?.goalsCompleted ?? 0} / {stats?.goalsTotal ?? 0}
              </span>
              <span className="text-xs font-medium text-[#4f46e5]">Completed milestones</span>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#c7d2fe] bg-[#f1eeff]">
              <MetricGoalsIcon />
            </div>
          </div>

          <div className="daylight-card flex items-start justify-between gap-4 border-[#bfdbfe] p-5">
            <div className="flex flex-col gap-1">
              <span className="font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Journal Entries
              </span>
              <span className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                {stats?.journalsCount ?? 0} Saved
              </span>
              <span className="text-xs font-medium text-[#2563eb]">
                {stats?.exercisesCompleted ?? 0} exercises logged
              </span>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#bfdbfe] bg-[#eef4ff]">
              <FeatureJournalIcon />
            </div>
          </div>
        </section>

        {loading ? (
          <div className="space-y-6">
            <div className="daylight-card h-64 animate-pulse" />
            <div className="daylight-card h-64 animate-pulse" />
          </div>
        ) : (
          <>
            {/* Wellness Breakdown + Mood Outlook */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {wellness && (
                <div className="daylight-card p-6 sm:p-8 lg:col-span-6">
                  <div className="mb-6 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                    <h2 className="m-0 font-heading text-xl font-bold text-[var(--text-primary)]">
                      Wellness Breakdown
                    </h2>
                    <span className="rounded-full bg-[#eef4ff] px-3 py-1 font-heading text-xs font-bold text-[#1d4ed8]">
                      {wellness.overall} / 100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {wellness.factors.map((f) => {
                      const iconBg = FACTOR_COLORS[f.name] || "var(--primary-color)";
                      return (
                        <div
                          key={f.name}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[#f7faff] p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <div
                              style={{ background: iconBg }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-xs"
                            >
                              {getFactorIcon(f.name)}
                            </div>
                            <div className="font-heading text-xs font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                              {f.name}
                            </div>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#dbe7fe]">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${f.value}%`, background: iconBg }}
                            />
                          </div>
                          <div className="mt-2 font-heading text-sm font-bold text-[var(--text-primary)]">
                            {f.value}%
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 rounded-xl border border-[#bfdbfe] bg-[#eef4ff] p-4">
                    <div className="mb-1.5 flex items-center gap-2 font-heading text-xs font-bold tracking-wide text-[#1d4ed8] uppercase">
                      <Lightbulb size={15} />
                      Helpful Tip for Today
                    </div>
                    <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {wellness.tip}
                    </p>
                  </div>
                </div>
              )}

              {/* Mood Outlook Card */}
              <div className="daylight-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                    <h2 className="m-0 font-heading text-xl font-bold text-[var(--text-primary)]">
                      Mood Outlook
                    </h2>
                    <span className="badge-institutional">
                      {prediction?.mode === "hybrid-personalized"
                        ? "Personalized Outlook"
                        : "Early Estimate"}
                    </span>
                  </div>

                  {prediction && (
                    <div className="mb-6 rounded-2xl border border-[#bfdbfe] bg-gradient-to-br from-[#eef4ff] to-[#f4f8ff] p-5">
                      <div className="mb-1 font-heading text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                        Expected Mood Tomorrow
                      </div>
                      <div className="mb-1 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
                        {prediction.predicted_mood}
                        <span className="ml-2 text-sm font-semibold text-[var(--text-secondary)]">
                          / 10 ({prediction.label})
                        </span>
                      </div>
                      <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {getPredictionInsight(prediction.predicted_mood)}
                      </p>

                      {prediction.drivers.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {prediction.drivers.map((d) => (
                            <span
                              key={d.factor}
                              className="rounded-lg border border-[#bfdbfe] bg-white px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                            >
                              <strong className="text-[var(--text-primary)]">{d.factor}:</strong>{" "}
                              {d.detail}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 pt-3">
                        <div className="mb-1.5 flex justify-between font-heading text-xs font-bold text-[var(--text-muted)]">
                          <span>How Sure This Estimate Is</span>
                          <span className="text-[var(--primary-color)]">
                            {prediction.confidence_percent}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#dbe7fe]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#4f46e5] to-[#2563eb]"
                            style={{ width: `${prediction.confidence_percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-3 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    Next 7 Days
                  </div>
                  {forecast && !forecast.insufficientData ? (
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        {
                          label: "Tomorrow",
                          data: forecast.next_day,
                          cls: "border-[#bfdbfe] bg-[#eef4ff]/90 text-[#1d4ed8]",
                        },
                        {
                          label: "In 3 Days",
                          data: forecast["3_days"],
                          cls: "border-[#99f6e4] bg-[#e8f5f3]/90 text-[#0f766e]",
                        },
                        {
                          label: "In 7 Days",
                          data: forecast["7_days"],
                          cls: "border-[#c7d2fe] bg-[#f1eeff]/90 text-[#4338ca]",
                        },
                      ].map((row) => (
                        <div key={row.label} className={`rounded-xl border p-3.5 text-center ${row.cls}`}>
                          <div className="font-heading text-[11px] font-bold uppercase">
                            {row.label}
                          </div>
                          <div className="mt-1 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                            {row.data?.score}
                          </div>
                          <div className="text-xs font-semibold opacity-85">{row.data?.label}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[#eef4ff]/60 p-4 text-center text-sm text-[var(--text-secondary)]">
                      Log at least 3 mood check-ins ({forecast?.currentEntries ?? 0}/3) to see your 1 to 7-day forecast.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* DashboardGrid [2fr 1fr] */}
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[2fr_1fr]">
              <div className="flex flex-col gap-7">
                {/* Mood Overview Card */}
                <div className="daylight-card p-6 sm:p-8">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                    <h3 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                      Mood Overview
                    </h3>
                    <span className="rounded-full bg-[#eef4ff] px-3 py-1 font-heading text-xs font-semibold text-[#1d4ed8]">
                      Last 7 check-ins
                    </span>
                  </div>

                  {moods.length === 0 ? (
                    <div className="py-10 text-center">
                      <Activity
                        size={44}
                        className="mx-auto mb-3 text-[var(--primary-color)] opacity-60"
                      />
                      <p className="mb-4 text-sm text-[var(--text-secondary)]">
                        No mood check-ins yet. Log how you feel today to get started.
                      </p>
                      <Link
                        href="/mood-tracker/new"
                        className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white shadow-sm"
                      >
                        Add Entry
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-[#bfdbfe] bg-[#f4f8ff] p-5">
                          <h4 className="mb-1.5 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Latest
                          </h4>
                          <p className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
                            {latestMood !== null ? `${latestMood}/10` : "N/A"}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#99f6e4] bg-[#f0fdfa] p-5">
                          <h4 className="mb-1.5 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Average
                          </h4>
                          <p className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
                            {avgMood !== "N/A" ? `${avgMood}/10` : "N/A"}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#c7d2fe] bg-[#f5f3ff] p-5">
                          <h4 className="mb-1.5 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            Trend
                          </h4>
                          <p className="m-0 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                            {trendText}
                          </p>
                        </div>
                      </div>

                      <div className="py-2">
                        <MoodTrendChart entries={recentSevenMoods} height={270} />
                      </div>

                      {/* What Affects Your Mood (Insights) */}
                      {wellness && (
                        <div className="mt-9">
                          <div className="mb-5 flex items-center gap-2">
                            <Sparkles size={19} className="text-[var(--primary-color)]" />
                            <h3 className="m-0 font-heading text-xl font-bold">
                              What Affects Your Mood
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="rounded-2xl border border-[#c7d2fe] bg-[#f5f3ff]/80 p-5">
                              <div className="mb-3 inline-flex rounded-xl bg-white p-2.5 shadow-xs">
                                {wellness.momentumPercent >= 0 ? (
                                  <TrendingUp size={20} className="text-indigo-600" />
                                ) : (
                                  <TrendingDown size={20} className="text-red-600" />
                                )}
                              </div>
                              <div
                                className={`mb-1 font-heading text-3xl font-extrabold ${
                                  wellness.momentumPercent >= 0
                                    ? "text-[var(--primary-color)]"
                                    : "text-red-600"
                                }`}
                              >
                                {wellness.momentumPercent > 0 ? "+" : ""}
                                {wellness.momentumPercent}%
                              </div>
                              <div className="mb-1.5 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                                This Week vs. Last Week
                              </div>
                              <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                                {wellness.momentumPercent >= 0
                                  ? "Your mood scores are holding steady or moving upward this week."
                                  : "This week has felt heavier than last week. Take it easy and lean on a calming exercise."}
                              </p>
                            </div>

                            {wellness.correlations.slice(0, 3).map((corr) => {
                              const strong = Math.abs(corr.correlation) >= 0.5;
                              const icon = corr.label.includes("Sleep") ? (
                                <Moon size={20} />
                              ) : corr.label.includes("Screen") ? (
                                <Monitor size={20} />
                              ) : corr.label.includes("Social") ? (
                                <Users size={20} />
                              ) : corr.label.includes("Stress") ? (
                                <Wind size={20} />
                              ) : (
                                <Activity size={20} />
                              );
                              return (
                                <div
                                  key={corr.label}
                                  className="rounded-2xl border border-[#99f6e4] bg-[#f0fdfa]/85 p-5"
                                >
                                  <div className="mb-3 inline-flex rounded-xl bg-white p-2.5 text-emerald-700 shadow-xs">
                                    {icon}
                                  </div>
                                  <div className="mb-2">
                                    <span
                                      className={`inline-block rounded-full px-3 py-0.5 font-heading text-[10px] font-bold tracking-wide uppercase ${
                                        strong
                                          ? "bg-emerald-100 text-emerald-800"
                                          : "bg-amber-100 text-amber-800"
                                      }`}
                                    >
                                      {corr.strength}
                                    </span>
                                  </div>
                                  <div className="mb-1.5 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                                    {corr.label}
                                  </div>
                                  <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                                    {corr.summary}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="mt-7 text-center">
                        <Link
                          href="/mood-tracker"
                          className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-6 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] shadow-xs transition hover:bg-[var(--bg-elevated)]"
                        >
                          See Full Mood History
                        </Link>
                      </div>
                    </>
                  )}
                </div>

                {moods.length > 0 && <MoodCalendarHeatmap moods={moods} />}

                {/* Quick Actions */}
                <div className="daylight-card p-6 sm:p-8">
                  <div className="mb-6 border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                      Quick Actions
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      {
                        href: "/mood-tracker/new",
                        title: "Track Mood",
                        desc: "How are you now?",
                        icon: PlusCircle,
                        tint: "bg-[#eff6ff] border-[#bfdbfe] text-[#2563eb]",
                      },
                      {
                        href: "/exercises",
                        title: "Mindfulness",
                        desc: "Calm your mind",
                        icon: Sprout,
                        tint: "bg-[#f0fdfa] border-[#99f6e4] text-[#0d9488]",
                      },
                      {
                        href: "/resources",
                        title: "Support",
                        desc: "Find help",
                        icon: Users,
                        tint: "bg-[#f5f3ff] border-[#c7d2fe] text-[#4f46e5]",
                      },
                      {
                        href: "/journal",
                        title: "Journal",
                        desc: "Write your thoughts",
                        icon: BookOpen,
                        tint: "bg-[#fffbeb] border-[#fde68a] text-[#d97706]",
                      },
                    ].map((action) => {
                      const Icon = action.icon;
                      return (
                        <Link
                          key={action.href}
                          href={action.href}
                          className={`group flex flex-col items-center justify-center rounded-2xl border p-5 text-center transition hover:shadow-md ${action.tint}`}
                        >
                          <Icon
                            size={28}
                            className="mb-3"
                          />
                          <h4 className="mb-1 font-heading text-base font-bold text-[var(--text-primary)]">
                            {action.title}
                          </h4>
                          <p className="m-0 text-xs text-[var(--text-secondary)]">
                            {action.desc}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SideColumn */}
              <div className="flex flex-col gap-7">
                <div className="daylight-card p-6">
                  <div className="mb-4 border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                      Guided Exercises
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {exercises.slice(0, 4).map((ex) => (
                      <Link
                        key={ex.id}
                        href={`/exercises/${ex.id}`}
                        className="flex items-center gap-3.5 rounded-xl border border-transparent p-2.5 transition hover:border-[#99f6e4] hover:bg-[#f0fdfa]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ccfbf1] text-[#0d9488]">
                          <Sprout size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-heading text-sm font-bold text-[var(--text-primary)]">
                            {ex.title}
                          </h4>
                          <p className="m-0 text-xs text-[var(--text-secondary)]">
                            {ex.duration} min &bull; {ex.category}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="daylight-card p-6">
                  <div className="mb-4 border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                      Support Resources
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {resources.slice(0, 4).map((res) => (
                      <Link
                        key={res.id}
                        href={`/resources/${res.id}`}
                        className="flex items-center gap-3.5 rounded-xl border border-transparent p-2.5 transition hover:border-[#bfdbfe] hover:bg-[#eef4ff]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dbeafe] text-[#2563eb]">
                          <Users size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-heading text-sm font-bold text-[var(--text-primary)]">
                            {res.title}
                          </h4>
                          <p className="m-0 text-xs text-[var(--text-secondary)]">
                            {res.category}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {showBreathing && <BreathingModal onClose={() => setShowBreathing(false)} />}
    </ProtectedPage>
  );
}
