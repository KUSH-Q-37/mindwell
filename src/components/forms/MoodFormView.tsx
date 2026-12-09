"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";

const COMMON_ACTIVITIES = [
  "Exercise",
  "Reading",
  "Meditation",
  "Work",
  "Study",
  "Social Event",
  "Family Time",
  "Hobby",
  "TV/Movies",
  "Gaming",
  "Outdoors",
  "Shopping",
  "Cooking",
  "Cleaning",
  "Travel",
];

interface FactorInput {
  factor: string;
  impact: number;
}

function getMoodColorHex(level: number) {
  if (level >= 9) return "#0d9488";
  if (level >= 7) return "#2563eb";
  if (level >= 5) return "#d97706";
  if (level >= 3) return "#ea580c";
  return "#dc2626";
}

function getMoodWord(level: number) {
  if (level >= 9) return "Excellent";
  if (level >= 7) return "Good";
  if (level >= 5) return "Neutral";
  if (level >= 3) return "Poor";
  return "Very Poor";
}

export function MoodFormView({ editId }: { editId?: string }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const isEdit = Boolean(editId);

  const [form, setForm] = useState({
    mood: 5,
    energy: 5,
    anxiety: 0,
    sleepHours: 8,
    physicalActivity: 0,
    socialInteraction: 0,
    screenTimeHours: 4,
    activities: [] as string[],
    factors: [{ factor: "", impact: 3 }] as FactorInput[],
    notes: "",
  });

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    async function fetchMood() {
      try {
        const res = await fetch(`/api/moods/${editId}`);
        if (!res.ok) throw new Error("Failed to load mood entry");
        const data = await res.json();
        if (!active) return;

        setForm({
          mood: data.mood ?? 5,
          energy: data.energy ?? 5,
          anxiety: data.anxiety ?? 0,
          sleepHours: data.sleepHours ?? 8,
          physicalActivity: data.physicalActivity ?? 0,
          socialInteraction: data.socialInteraction ?? 0,
          screenTimeHours: data.screenTimeHours ?? 4,
          activities: Array.isArray(data.activities) ? data.activities : [],
          factors:
            Array.isArray(data.factors) && data.factors.length > 0
              ? data.factors.map((f: FactorInput) => ({
                  factor: f.factor,
                  impact: f.impact,
                }))
              : [{ factor: "", impact: 3 }],
          notes: data.notes ?? "",
        });
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Load error");
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchMood();
    return () => {
      active = false;
    };
  }, [editId]);

  const toggleActivity = (act: string) => {
    setForm((prev) => ({
      ...prev,
      activities: prev.activities.includes(act)
        ? prev.activities.filter((a) => a !== act)
        : [...prev.activities, act],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      ...form,
      factors: form.factors.filter((f) => f.factor.trim() !== ""),
    };

    try {
      const res = await fetch(isEdit ? `/api/moods/${editId}` : "/api/moods", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save mood entry. Please try again.");
        setSaving(false);
        return;
      }
      await refreshUser();
      router.push("/mood-tracker");
    } catch {
      setError("Network error while saving mood entry");
      setSaving(false);
    }
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="border-b border-[var(--border-subtle)] pb-8">
          <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
            {isEdit ? "Edit Mood Entry" : "Track Your Mood"}
          </h1>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Record how you&apos;re feeling and what factors are affecting your mood.
          </p>
        </div>

        {loading ? (
          <div className="daylight-card h-64 animate-pulse" />
        ) : (
          <form onSubmit={handleSubmit} className="daylight-card space-y-6 p-6 sm:p-10">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">How are you feeling today?</h3>
              <p className="mb-4 text-sm text-[var(--text-secondary)]">
                Rate your mood on a scale from 1 (very low) to 10 (great).
              </p>
              <div className="flex items-center gap-4">
                <span className="w-14 text-center font-heading text-3xl font-extrabold text-[var(--primary-color)]">
                  {form.mood}
                </span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={form.mood}
                  onChange={(e) => setForm({ ...form, mood: Number(e.target.value) })}
                  style={{
                    background: "linear-gradient(to right, #f87171, #f59e0b, #0d9488)",
                  }}
                  className="h-2.5 flex-1 appearance-none rounded-full accent-[var(--primary-color)]"
                />
              </div>
              <div
                style={{ color: getMoodColorHex(form.mood) }}
                className="mt-2 text-center font-heading text-sm font-bold"
              >
                {getMoodWord(form.mood)}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">Energy Level</h3>
                <p className="mb-3 text-xs text-[var(--text-secondary)]">
                  Rate from 1 (very low) to 10 (very high).
                </p>
                <div className="flex items-center gap-4">
                  <span className="w-12 text-center font-heading text-2xl font-extrabold text-[var(--primary-color)]">
                    {form.energy}
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={form.energy}
                    onChange={(e) => setForm({ ...form, energy: Number(e.target.value) })}
                    className="flex-1 accent-[var(--primary-color)]"
                  />
                </div>
              </div>

              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">Anxiety / Stress Level</h3>
                <p className="mb-3 text-xs text-[var(--text-secondary)]">
                  0 = Calm &amp; relaxed, 10 = Very stressed.
                </p>
                <div className="flex items-center gap-4">
                  <span className="w-12 text-center font-heading text-2xl font-extrabold text-amber-700">
                    {form.anxiety}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={form.anxiety}
                    onChange={(e) => setForm({ ...form, anxiety: Number(e.target.value) })}
                    className="flex-1 accent-amber-600"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--border-subtle)]" />

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">
                What activities have you done today?
              </h3>
              <p className="mb-4 text-sm text-[var(--text-secondary)]">
                Select the activities that you&apos;ve engaged in today.
              </p>
              <div className="flex flex-wrap gap-2">
                {COMMON_ACTIVITIES.map((act) => {
                  const selected = form.activities.includes(act);
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => toggleActivity(act)}
                      className={`rounded-full px-3.5 py-1.5 font-heading text-xs font-semibold transition ${
                        selected
                          ? "bg-[var(--primary-color)] text-white shadow-xs"
                          : "border border-[var(--border-subtle)] bg-[#f4f8ff] text-[var(--text-primary)] hover:border-[var(--primary-color)]"
                      }`}
                    >
                      {act}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">
                What factors are affecting your mood?
              </h3>
              <p className="mb-4 text-sm text-[var(--text-secondary)]">
                Add factors influencing your mood and rate their impact from 1 (small) to 5 (strong).
              </p>

              <div className="space-y-3">
                {form.factors.map((f, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-3">
                    <input
                      value={f.factor}
                      onChange={(e) => {
                        const next = form.factors.map((item, i) =>
                          i === idx ? { ...item, factor: e.target.value } : item
                        );
                        setForm({ ...form, factors: next });
                      }}
                      placeholder="Enter a factor (e.g., Sleep, Work, Relationship)"
                      className="min-w-[200px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[var(--text-secondary)]">Impact:</span>
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => {
                            const next = form.factors.map((item, i) =>
                              i === idx ? { ...item, impact: rating } : item
                            );
                            setForm({ ...form, factors: next });
                          }}
                          className={`h-9 w-9 rounded-full border font-heading text-xs font-bold transition ${
                            f.impact === rating
                              ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                              : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                          }`}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                    {form.factors.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            factors: form.factors.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Remove factor"
                        className="p-2 text-red-600 hover:opacity-80"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    factors: [...form.factors, { factor: "", impact: 3 }],
                  })
                }
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-1.5 font-heading text-xs font-semibold hover:bg-[var(--bg-elevated)]"
              >
                <Plus size={14} /> Add Factor
              </button>
            </div>

            <div className="h-px bg-[var(--border-subtle)]" />

            <div>
              <h3 className="mb-4 font-heading text-xl font-bold">Lifestyle Factors</h3>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block font-heading text-xs font-semibold text-[var(--text-secondary)]">
                    Hours of Sleep ({form.sleepHours}h)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    step={0.5}
                    value={form.sleepHours}
                    onChange={(e) =>
                      setForm({ ...form, sleepHours: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[var(--primary-color)]"
                  />
                </div>
                <div>
                  <label className="mb-2 block font-heading text-xs font-semibold text-[var(--text-secondary)]">
                    Social Interaction ({form.socialInteraction}h)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={0.5}
                    value={form.socialInteraction}
                    onChange={(e) =>
                      setForm({ ...form, socialInteraction: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[var(--primary-color)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-heading text-xs font-semibold text-[var(--text-secondary)]">
                    Physical Activity (minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={600}
                    value={form.physicalActivity}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        physicalActivity: Math.max(0, parseInt(e.target.value || "0", 10)),
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-heading text-xs font-semibold text-[var(--text-secondary)]">
                    Screen Time (hours)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    step={0.5}
                    value={form.screenTimeHours}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        screenTimeHours: Math.max(0, parseFloat(e.target.value || "0")),
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--border-subtle)]" />

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">Additional Notes</h3>
              <p className="mb-3 text-sm text-[var(--text-secondary)]">
                Add any additional thoughts or context about your mood today.
              </p>
              <textarea
                rows={4}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Write your thoughts here..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
              >
                {saving ? "Saving..." : isEdit ? "Update Mood" : "Save Mood"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/mood-tracker")}
                className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </ProtectedPage>
  );
}
