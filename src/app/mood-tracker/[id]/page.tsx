"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Edit, Trash2 } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { getMoodLabel } from "@/lib/ml/moodPredictor";

interface MoodDetail {
  id: string;
  mood: number;
  energy: number;
  anxiety: number;
  sleepHours: number;
  physicalActivity: number;
  socialInteraction: number;
  screenTimeHours: number;
  activities: string[];
  factors: Array<{ id: string; factor: string; impact: number }>;
  notes: string;
  date: string;
}

function getMoodColorHex(level: number) {
  if (level >= 9) return "#0d9488";
  if (level >= 7) return "#2563eb";
  if (level >= 5) return "#d97706";
  if (level >= 3) return "#ea580c";
  return "#dc2626";
}

export default function MoodDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [entry, setEntry] = useState<MoodDetail | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/moods/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setEntry(d);
        setLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    const res = await fetch(`/api/moods/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/mood-tracker");
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-56 animate-pulse" />
        ) : !entry ? (
          <div className="daylight-card p-8 text-center">
            <p>Mood entry not found.</p>
            <Link
              href="/mood-tracker"
              className="mt-4 inline-block font-heading text-sm font-semibold text-[var(--primary-color)] underline"
            >
              Back to Mood Tracker
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-8">
              <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
                Mood Entry
              </h1>
              <div className="flex gap-3">
                <Link
                  href={`/mood-tracker/${id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
                >
                  <Edit size={15} />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 font-heading text-sm font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>

            <div className="daylight-card space-y-7 p-6 sm:p-10">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Calendar size={15} />
                {new Date(entry.date).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>

              <div>
                <h3 className="mb-3 font-heading text-xl font-bold">Mood Level</h3>
                <div className="flex items-center gap-4">
                  <span
                    style={{ color: getMoodColorHex(entry.mood) }}
                    className="font-heading text-5xl font-extrabold"
                  >
                    {entry.mood}/10
                  </span>
                  <p className="m-0 font-heading text-lg font-bold text-[var(--text-secondary)]">
                    {getMoodLabel(entry.mood)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: "Energy", val: `${entry.energy}/10` },
                  { label: "Anxiety", val: `${entry.anxiety}/10` },
                  { label: "Sleep", val: `${entry.sleepHours}h` },
                  { label: "Activity", val: `${entry.physicalActivity} min` },
                  { label: "Social", val: `${entry.socialInteraction}h` },
                  { label: "Screen Time", val: `${entry.screenTimeHours}h` },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4">
                    <div className="font-heading text-xs font-bold text-[var(--text-muted)] uppercase">
                      {m.label}
                    </div>
                    <div className="mt-1 font-heading text-2xl font-extrabold">{m.val}</div>
                  </div>
                ))}
              </div>

              {entry.activities.length > 0 && (
                <div>
                  <h3 className="mb-3 font-heading text-xl font-bold">Activities</h3>
                  <div className="flex flex-wrap gap-2">
                    {entry.activities.map((a) => (
                      <span
                        key={a}
                        className="rounded-full border border-[var(--badge-border)] bg-[var(--badge-bg)] px-3.5 py-1 font-heading text-xs font-semibold text-[var(--badge-text)]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {entry.factors.length > 0 && (
                <div>
                  <h3 className="mb-3 font-heading text-xl font-bold">
                    Factors Affecting Mood
                  </h3>
                  <div className="space-y-2">
                    {entry.factors.map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-3 text-sm"
                      >
                        <span className="font-semibold">{f.factor}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--text-secondary)]">Impact:</span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((dot) => (
                              <span
                                key={dot}
                                className={`h-2.5 w-2.5 rounded-full ${
                                  dot <= f.impact
                                    ? "bg-[var(--primary-color)]"
                                    : "bg-[#cbd5e1]"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {entry.notes && (
                <div>
                  <h3 className="mb-3 font-heading text-xl font-bold">Notes</h3>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-5 text-sm leading-relaxed whitespace-pre-line text-[var(--text-secondary)]">
                    {entry.notes}
                  </div>
                </div>
              )}

              {confirmDelete && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                  <h4 className="mb-2 font-heading text-lg font-bold text-red-700">
                    Are you sure you want to delete this mood entry?
                  </h4>
                  <p className="mb-4 text-xs text-[var(--text-secondary)]">
                    This action cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="rounded-full bg-red-600 px-4 py-2 font-heading text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="text-center">
              <Link
                href="/mood-tracker"
                className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Back to Mood Tracker
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedPage>
  );
}
