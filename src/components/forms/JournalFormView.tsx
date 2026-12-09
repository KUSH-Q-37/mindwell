"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Brain, Lock, Sparkles, Unlock, X } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { analyzeJournalText } from "@/lib/ml/sentiment";

const GUIDED_PROMPTS: Array<{ label: string; title: string; template: string }> = [
  {
    label: "3 Small Wins",
    title: "Small Wins & Progress Today",
    template:
      "Three things that went okay or felt manageable today:\n1. \n2. \n3. \n\nOne way I showed care to myself:\n",
  },
  {
    label: "CBT Thought Reframe",
    title: "Checking a Stressful Thought",
    template:
      "What happened or what worry is on my mind:\n\nWhat automatic thought popped up:\n\nA kinder, more balanced way to look at it:\n",
  },
  {
    label: "Unload & Let Go",
    title: "Unfiltered Brain Dump",
    template:
      "What feels heavy right now:\n\nWhat is inside my control in the next hour:\n\nWhat I can set aside until tomorrow:\n",
  },
  {
    label: "Gratitude & Grounding",
    title: "Quiet Moments I Appreciated",
    template:
      "Someone or something that brought even brief comfort today:\n\nHow my body feels right now:\n",
  },
];

const COMMON_TAGS = [
  "Anxiety",
  "Depression",
  "Stress",
  "Work",
  "Family",
  "Relationships",
  "Self-care",
  "Gratitude",
  "Goals",
  "Progress",
];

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

export function JournalFormView({ editId }: { editId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEdit = Boolean(editId);

  const initialPrompt = !isEdit ? searchParams.get("prompt") : null;

  const [form, setForm] = useState({
    title: initialPrompt ? "Guided Reflection" : "",
    content: initialPrompt ? `Reflection Prompt: ${initialPrompt}\n\nMy thoughts:\n` : "",
    tags: [] as string[],
    mood: 5 as number | null,
    isPrivate: true,
    saveAnalysis: true,
  });

  const applyPrompt = (item: (typeof GUIDED_PROMPTS)[number]) => {
    setForm((prev) => ({
      ...prev,
      title: prev.title.trim() ? prev.title : item.title,
      content: prev.content.trim() ? `${prev.content}\n\n${item.template}` : item.template,
    }));
  };
  const [newTag, setNewTag] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    fetch(`/api/journals/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        setForm({
          title: d.title ?? "",
          content: d.content ?? "",
          tags: Array.isArray(d.tags) ? d.tags : [],
          mood: d.mood ?? 5,
          isPrivate: d.isPrivate ?? true,
          saveAnalysis: true,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editId]);

  const liveAnalysis = useMemo(() => analyzeJournalText(form.content), [form.content]);

  const addCustomTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (!form.tags.includes(trimmed)) {
      setForm({ ...form, tags: [...form.tags, trimmed] });
    }
    setNewTag("");
  };

  const toggleTag = (tag: string) => {
    setForm({
      ...form,
      tags: form.tags.includes(tag)
        ? form.tags.filter((t) => t !== tag)
        : [...form.tags, tag],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch(isEdit ? `/api/journals/${editId}` : "/api/journals", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save journal entry");
        setSaving(false);
        return;
      }
      router.push("/journal");
    } catch {
      setError("Network error saving journal");
      setSaving(false);
    }
  };

  const moodNum = form.mood ?? 5;

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="border-b border-[var(--border-subtle)] pb-8">
          <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
            {isEdit ? "Edit Journal Entry" : "New Journal Entry"}
          </h1>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Write down your thoughts, feelings, and experiences to track your mental health journey.
          </p>
        </div>

        {loading ? (
          <div className="daylight-card h-64 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-[2fr_1fr]">
            <form
              onSubmit={handleSubmit}
              className="daylight-card space-y-6 p-6 sm:p-10"
            >
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">
                  Title <span className="text-red-600">*</span>
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Give your entry a title"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-3 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">
                  How are you feeling today?
                </h3>
                <p className="mb-4 text-sm text-[var(--text-secondary)]">
                  Rate your mood on a scale from 1 (very low) to 10 (great).
                </p>
                <div className="flex items-center gap-4">
                  <span className="w-14 text-center font-heading text-3xl font-extrabold text-[var(--primary-color)]">
                    {moodNum}
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={moodNum}
                    onChange={(e) => setForm({ ...form, mood: Number(e.target.value) })}
                    style={{
                      background: "linear-gradient(to right, #f87171, #f59e0b, #0d9488)",
                    }}
                    className="h-2.5 flex-1 appearance-none rounded-full"
                  />
                </div>
                <div
                  style={{ color: getMoodColorHex(moodNum) }}
                  className="mt-2 text-center font-heading text-sm font-bold"
                >
                  {getMoodWord(moodNum)}
                </div>
              </div>

              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">Journal Entry</h3>
                <p className="mb-3 text-sm text-[var(--text-secondary)]">
                  Write freely, or tap a guided starter prompt below to get moving.
                </p>
                {!isEdit && (
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-heading text-[11px] font-bold tracking-wide text-[var(--primary-color)] uppercase">
                      <Sparkles size={12} />
                      Prompts:
                    </span>
                    {GUIDED_PROMPTS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPrompt(p)}
                        className="rounded-full border border-[#bfdbfe] bg-[#eef4ff] px-3 py-1 font-heading text-xs font-semibold text-[#1d4ed8] hover:border-[var(--primary-color)] hover:bg-[#dbeafe]"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
                <textarea
                  required
                  rows={10}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Start writing here..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-sm leading-relaxed outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">Tags</h3>
                <p className="mb-3 text-sm text-[var(--text-secondary)]">
                  Add tags to categorize your journal entry.
                </p>
                <div className="mb-3 flex gap-2">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomTag();
                      }
                    }}
                    placeholder="Add a tag (press Enter)"
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={addCustomTag}
                    className="rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold hover:bg-[var(--bg-elevated)]"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {COMMON_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`rounded-full px-3.5 py-1 font-heading text-xs font-semibold transition ${
                        form.tags.includes(tag)
                          ? "bg-[var(--primary-color)] text-white"
                          : "border border-[var(--border-subtle)] bg-[#f4f8ff] text-[var(--text-primary)]"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                  {form.tags
                    .filter((t) => !COMMON_TAGS.includes(t))
                    .map((custom) => (
                      <span
                        key={custom}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-color)] px-3.5 py-1 font-heading text-xs font-semibold text-white"
                      >
                        {custom}
                        <button type="button" onClick={() => toggleTag(custom)}>
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-heading text-xl font-bold">Privacy</h3>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <label className="inline-flex cursor-pointer items-center gap-2 font-heading font-semibold">
                    <input
                      type="checkbox"
                      checked={form.isPrivate}
                      onChange={(e) => setForm({ ...form, isPrivate: e.target.checked })}
                      className="h-4 w-4 accent-[var(--primary-color)]"
                    />
                    {form.isPrivate ? <Lock size={14} /> : <Unlock size={14} />}
                    Private Entry
                  </label>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {form.isPrivate
                      ? "Only you can see this entry"
                      : "This entry can be shared with your support network"}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  {saving ? "Saving..." : isEdit ? "Update Entry" : "Save Entry"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/journal")}
                  className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Real-time Reading Insights */}
            <aside className="space-y-5">
              {liveAnalysis.crisisDetected && (
                <div className="daylight-card border-amber-300 bg-amber-50 p-5 text-xs">
                  <div className="flex items-center gap-2 font-heading font-bold text-amber-800">
                    <AlertTriangle size={16} />
                    Support Available 24/7
                  </div>
                  <p className="mt-2 leading-relaxed text-amber-950">
                    Call or text <strong>988</strong> (Suicide &amp; Crisis Lifeline) or text{" "}
                    <strong>HOME to 741741</strong> for free, confidential support anytime.
                  </p>
                </div>
              )}

              <div className="daylight-card p-6">
                <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <Brain size={17} className="text-[var(--primary-color)]" />
                  <h3 className="m-0 font-heading text-xl font-bold">How Your Writing Reads</h3>
                </div>

                <div className="mb-5">
                  <div className="mb-2 flex justify-between text-xs text-[var(--text-secondary)]">
                    <span>Negative</span>
                    <span className="font-heading font-bold text-[var(--text-primary)]">
                      {liveAnalysis.sentiment.label}
                    </span>
                    <span>Positive</span>
                  </div>
                  <div
                    style={{
                      background: "linear-gradient(to right, #f87171, #f59e0b, #0d9488)",
                    }}
                    className="relative h-2 rounded-full"
                  >
                    <div
                      className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--primary-color)] shadow-xs"
                      style={{ left: `${liveAnalysis.sentiment.position}%` }}
                    />
                  </div>
                </div>

                {liveAnalysis.emotions.length > 0 && (
                  <div className="mb-5">
                    <h4 className="mb-2 font-heading text-xs font-bold tracking-wide text-[var(--primary-color)] uppercase">
                      Detected Emotions
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {liveAnalysis.emotions.map((em) => (
                        <span
                          key={em.name}
                          className="rounded-full px-3 py-1 font-heading text-xs font-semibold"
                          style={{
                            color: em.color,
                            backgroundColor: `${em.color}1a`,
                          }}
                        >
                          {em.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {liveAnalysis.themes.length > 0 && (
                  <div className="mb-5">
                    <h4 className="mb-2 font-heading text-xs font-bold tracking-wide text-[var(--primary-color)] uppercase">
                      Key Themes
                    </h4>
                    <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
                      {liveAnalysis.themes.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h4 className="mb-1.5 font-heading text-xs font-bold tracking-wide text-[var(--primary-color)] uppercase">
                    Insight
                  </h4>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {liveAnalysis.insight}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </ProtectedPage>
  );
}
