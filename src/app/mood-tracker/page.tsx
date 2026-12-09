"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Brain, Download, History, PlusCircle, Sparkles } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";
import { MoodTrendChart } from "@/components/charts/MoodTrendChart";
import { FeatureMoodIcon } from "@/components/icons/WellnessIllustrations";
import { exportWellnessPdfReport } from "@/lib/pdfExport";
import type { MoodForecastResult } from "@/lib/ml/forecaster";

interface MoodEntry {
  id: string;
  mood: number;
  energy: number;
  anxiety: number;
  sleepHours: number;
  physicalActivity: number;
  activities: string[];
  factors: Array<{ id: string; factor: string; impact: number }>;
  notes: string;
  date: string;
}

const FILTER_LABELS: Record<"week" | "month" | "quarter" | "all", string> = {
  week: "7 Days",
  month: "30 Days",
  quarter: "90 Days",
  all: "All",
};

export default function MoodTrackerPage() {
  const { user } = useAuth();
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [forecast, setForecast] = useState<MoodForecastResult | null>(null);
  const [filter, setFilter] = useState<"week" | "month" | "quarter" | "all">("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const [mRes, iRes] = await Promise.all([
        fetch("/api/moods"),
        fetch("/api/moods/insights"),
      ]);
      if (!active) return;
      if (mRes.ok) setMoods(await mRes.json());
      if (iRes.ok) {
        const ins = await iRes.json();
        setForecast(ins.forecast);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = moods.filter((m) => {
    if (filter === "all") return true;
    const days = filter === "week" ? 7 : filter === "month" ? 30 : 90;
    return new Date(m.date).getTime() >= Date.now() - days * 86400000;
  });

  const getMoodColor = (level: number) => {
    if (level >= 9) return "#0d9488";
    if (level >= 7) return "#2563eb";
    if (level >= 5) return "#d97706";
    if (level >= 3) return "#ea580c";
    return "#dc2626";
  };

  const handleExportPdf = () => {
    exportWellnessPdfReport({
      userName:
        `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
        user?.username ||
        "Member",
      entries: filtered,
      forecastSummary:
        forecast && !forecast.insufficientData
          ? {
              nextDay: forecast.next_day?.score,
              threeDay: forecast["3_days"]?.score,
              sevenDay: forecast["7_days"]?.score,
            }
          : undefined,
    });
  };

  const entriesNeeded = Math.max(0, 3 - (forecast?.currentEntries ?? moods.length));

  return (
    <ProtectedPage>
      <div className="space-y-9">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-end">
          <div className="flex items-start gap-4">
            <div className="mt-1 hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#bfdbfe] bg-[#eef4ff] sm:flex">
              <FeatureMoodIcon />
            </div>
            <div>
              <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
                Mood Journey
              </h1>
              <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
                Track how you feel each day and look back at your progress.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)] disabled:opacity-40"
            >
              <Download size={16} />
              Export PDF Report
            </button>
            <Link href="/mood-tracker/new" className="premium-btn inline-flex items-center gap-2">
              <PlusCircle size={17} />
              Log Mood
            </Link>
          </div>
        </div>

        {/* Mood Chart */}
        <div className="daylight-card p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
            <h2 className="flex items-center gap-2.5 font-heading text-xl font-bold">
              <Activity size={21} className="text-[var(--primary-color)]" />
              Mood Over Time
            </h2>
            <div className="flex flex-wrap gap-2">
              {(["week", "month", "quarter", "all"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-full border px-4 py-1.5 font-heading text-xs font-semibold transition ${
                    filter === key
                      ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white shadow-xs"
                      : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                  }`}
                >
                  {FILTER_LABELS[key]}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-[300px] animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
          ) : (
            <MoodTrendChart entries={filtered} height={320} />
          )}
        </div>

        {/* Mood Forecast */}
        <div>
          <h2 className="mb-5 flex items-center gap-2.5 font-heading text-2xl font-bold">
            <Sparkles size={21} className="text-[var(--primary-color)]" />
            Mood Forecast (Next 7 Days)
          </h2>
          {forecast && !forecast.insufficientData ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                { title: "Tomorrow", data: forecast.next_day, tint: "border-[#bfdbfe] bg-gradient-to-br from-white to-[#eef4ff]" },
                { title: "In 3 Days", data: forecast["3_days"], tint: "border-[#99f6e4] bg-gradient-to-br from-white to-[#f0fdfa]" },
                { title: "In 7 Days", data: forecast["7_days"], tint: "border-[#c7d2fe] bg-gradient-to-br from-white to-[#f5f3ff]" },
              ].map((card) => (
                <div
                  key={card.title}
                  className={`daylight-card daylight-card-hover p-8 text-center ${card.tint}`}
                >
                  <h4 className="mb-2 font-heading text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    {card.title}
                  </h4>
                  <span className="mb-1 block font-heading text-5xl font-extrabold text-[var(--primary-color)]">
                    {card.data?.score ?? "N/A"}
                  </span>
                  <div className="font-heading text-sm font-bold text-[var(--text-primary)]">
                    {card.data?.label}
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    Expected range: {card.data?.low} &ndash; {card.data?.high} &bull;{" "}
                    {forecast.confidence_percent}% confident
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="daylight-card border-dashed p-10 text-center text-sm text-[var(--text-secondary)]">
              <Brain size={40} className="mx-auto mb-3 text-[var(--primary-color)] opacity-60" />
              Add {entriesNeeded} more check-{entriesNeeded === 1 ? "in" : "ins"} (
              {forecast?.currentEntries ?? moods.length} of 3) to see your 1, 3, and 7-day forecast.
            </div>
          )}
        </div>

        {/* Check-In History */}
        <div>
          <h2 className="mb-5 flex items-center gap-2.5 font-heading text-2xl font-bold">
            <History size={21} className="text-[var(--primary-color)]" />
            Recent Check-Ins ({filtered.length})
          </h2>

          {filtered.length === 0 ? (
            <div className="daylight-card border-dashed p-12 text-center text-sm text-[var(--text-secondary)]">
              <p className="mb-4">No mood entries found for this time period.</p>
              <Link
                href="/mood-tracker/new"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white"
              >
                <PlusCircle size={16} />
                Log Mood Check-In
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((entry) => {
                const badgeHex = getMoodColor(entry.mood);
                return (
                  <Link
                    key={entry.id}
                    href={`/mood-tracker/${entry.id}`}
                    className="daylight-card daylight-card-hover block overflow-hidden transition"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[#f4f8ff] px-5 py-4">
                      <span className="font-heading text-xs font-bold text-[var(--text-primary)]">
                        {new Date(entry.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <div
                        style={{
                          backgroundColor: badgeHex,
                          boxShadow: `0 4px 10px -2px ${badgeHex}55`,
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full font-heading text-sm font-extrabold text-white"
                      >
                        {entry.mood}
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="mb-2 font-heading text-sm font-bold text-[var(--text-primary)]">
                        {entry.mood >= 7
                          ? "Feeling Good"
                          : entry.mood >= 5
                          ? "Steady"
                          : "Low Day"}
                      </p>
                      <p className="mb-3 text-xs text-[var(--text-muted)]">
                        Sleep {entry.sleepHours}h &bull; Energy {entry.energy}/10 &bull; Stress {entry.anxiety}/10
                      </p>

                      {(entry.factors?.length > 0 || entry.activities?.length > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                          {entry.factors?.map((f) => (
                            <span
                              key={f.id}
                              className="rounded-full border border-[var(--border-subtle)] bg-[#eef4ff] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              {f.factor}
                            </span>
                          ))}
                          {entry.activities?.slice(0, 3).map((a) => (
                            <span
                              key={a}
                              className="rounded-full border border-[#c7d2fe] bg-[#ede9fe]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#4338ca]"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      )}

                      {entry.notes && (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ProtectedPage>
  );
}
