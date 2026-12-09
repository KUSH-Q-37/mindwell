"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  Briefcase,
  Dumbbell,
  Heart,
  Plus,
  Star,
  Users,
  X,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { GOAL_CATEGORIES } from "@/lib/validators";

interface StepInput {
  id?: string;
  description: string;
  isCompleted: boolean;
}

export function GoalFormView({ editId }: { editId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(editId);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Mental" as (typeof GOAL_CATEGORIES)[number],
    steps: [{ description: "", isCompleted: false }] as StepInput[],
    targetDate: "",
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    fetch(`/api/goals/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        setForm({
          title: d.title ?? "",
          description: d.description ?? "",
          category: d.category ?? "Mental",
          steps:
            Array.isArray(d.steps) && d.steps.length > 0
              ? d.steps.map((s: StepInput) => ({
                  id: s.id,
                  description: s.description,
                  isCompleted: Boolean(s.isCompleted),
                }))
              : [{ description: "", isCompleted: false }],
          targetDate: d.targetDate ? new Date(d.targetDate).toISOString().slice(0, 10) : "",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validSteps = form.steps.filter((s) => s.description.trim() !== "");
    if (validSteps.length === 0) {
      setError("Please add at least one step");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/goals/${editId}` : "/api/goals", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          category: form.category,
          steps: validSteps,
          targetDate: form.targetDate ? form.targetDate : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save goal");
        setSaving(false);
        return;
      }
      router.push("/goals");
    } catch {
      setError("Network error saving goal");
      setSaving(false);
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Mental":
        return <Brain size={20} />;
      case "Physical":
        return <Dumbbell size={20} />;
      case "Social":
        return <Users size={20} />;
      case "Career":
        return <Briefcase size={20} />;
      case "Personal":
        return <Heart size={20} />;
      default:
        return <Star size={20} />;
    }
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="border-b border-[var(--border-subtle)] pb-8">
          <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
            {isEdit ? "Edit Goal" : "Create New Goal"}
          </h1>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Set clear, achievable goals to improve your mental health and track your progress.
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
              <label className="mb-1.5 block font-heading text-xs font-bold">
                Goal Title <span className="text-red-600">*</span>
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="What do you want to achieve?"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-3 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">Description</h3>
              <p className="mb-3 text-sm text-[var(--text-secondary)]">
                Describe your goal in detail. What do you want to achieve and why is it important?
              </p>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your goal..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">Category</h3>
              <p className="mb-4 text-sm text-[var(--text-secondary)]">
                Select a category that best describes your goal.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {GOAL_CATEGORIES.map((cat) => {
                  const selected = form.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setForm({ ...form, category: cat })}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-4 font-heading text-xs font-bold transition ${
                        selected
                          ? "border-[var(--primary-color)] bg-[#eef4ff] text-[var(--primary-color)] shadow-xs"
                          : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                      }`}
                    >
                      {getCategoryIcon(cat)}
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">
                Steps to Achieve Your Goal
              </h3>
              <p className="mb-4 text-sm text-[var(--text-secondary)]">
                Break down your goal into smaller, manageable steps.
              </p>
              <div className="space-y-3">
                {form.steps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#4f46e5] font-heading text-xs font-bold text-white">
                      {idx + 1}
                    </div>
                    <input
                      value={step.description}
                      onChange={(e) => {
                        const next = form.steps.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        );
                        setForm({ ...form, steps: next });
                      }}
                      placeholder={`Step ${idx + 1}: What needs to be done?`}
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                    />
                    {form.steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            steps: form.steps.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Remove step"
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
                    steps: [...form.steps, { description: "", isCompleted: false }],
                  })
                }
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-1.5 font-heading text-xs font-semibold hover:bg-[var(--bg-elevated)]"
              >
                <Plus size={14} /> Add Step
              </button>
            </div>

            <div>
              <h3 className="mb-1 font-heading text-xl font-bold">Target Date</h3>
              <p className="mb-3 text-sm text-[var(--text-secondary)]">
                When do you aim to complete this goal? (Optional)
              </p>
              <input
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="w-full max-w-xs rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
              >
                {saving ? "Saving..." : isEdit ? "Update Goal" : "Create Goal"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/goals")}
                className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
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
