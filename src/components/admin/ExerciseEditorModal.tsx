"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { EXERCISE_CATEGORIES } from "@/lib/validators";

export interface EditableExercise {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  steps?: string[];
  benefits?: string[];
}

export function ExerciseEditorModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: EditableExercise | null;
  onClose: () => void;
  onSaved: (saved: EditableExercise) => void;
}) {
  const isEdit = Boolean(initial?.id);
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "Breathing",
    duration: initial?.duration ?? 5,
    stepsText: (initial?.steps ?? [
      "Find a comfortable seat and soften your shoulders.",
      "Follow a slow, steady breath cycle for the full duration.",
      "Notice one small shift in tension before resuming your day.",
    ]).join("\n"),
    benefitsText: (initial?.benefits ?? ["Reduces tension", "Supports calm focus"]).join("\n"),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const steps = form.stepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const benefits = form.benefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    if (steps.length === 0) {
      setError("Please add at least one guided step (one per line).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        isEdit ? `/api/exercises/${initial!.id}` : "/api/exercises",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: form.title,
            description: form.description,
            category: form.category,
            duration: Number(form.duration),
            steps,
            benefits,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save exercise");
        setSaving(false);
        return;
      }
      onSaved(data);
    } catch {
      setError("Network error while saving exercise");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="daylight-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto border-[#99f6e4] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
        >
          <X size={20} />
        </button>

        <h2 className="mb-1 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          {isEdit ? "Edit Mindfulness Exercise" : "Add Mindfulness Exercise"}
        </h2>
        <p className="mb-6 text-sm text-[var(--text-secondary)]">
          Exercises appear in the Mindfulness Library and guided assistant suggestions.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block font-heading text-xs font-bold">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., 5-4-3-2-1 Grounding Walk"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Minutes</label>
              <input
                type="number"
                required
                min={1}
                max={240}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-heading text-xs font-bold">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            >
              {EXERCISE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-heading text-xs font-bold">Description</label>
            <textarea
              required
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summarize what this practice helps with..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-3.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-heading text-xs font-bold">
              Step-by-Step Instructions (one per line)
            </label>
            <textarea
              required
              rows={4}
              value={form.stepsText}
              onChange={(e) => setForm({ ...form, stepsText: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-3.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-heading text-xs font-bold">
              Benefits (one per line, optional)
            </label>
            <textarea
              rows={2}
              value={form.benefitsText}
              onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-3.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 font-heading text-xs font-semibold hover:bg-[var(--bg-elevated)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] px-6 py-2 font-heading text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Exercise"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
