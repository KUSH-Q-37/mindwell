"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Brain,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Dumbbell,
  Edit,
  Heart,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";

interface GoalStep {
  id: string;
  description: string;
  isCompleted: boolean;
  completedAt: string | null;
}

interface GoalDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  isCompleted: boolean;
  completedAt: string | null;
  targetDate: string | null;
  steps: GoalStep[];
}

const CAT_COLORS: Record<string, string> = {
  Mental: "#2563eb",
  Physical: "#0d9488",
  Social: "#d97706",
  Career: "#4f46e5",
  Personal: "#e11d48",
};

export default function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [goal, setGoal] = useState<GoalDetail | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/goals/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setGoal(d);
        setLoading(false);
      });
  }, [id]);

  const toggleStep = async (stepId: string, current: boolean) => {
    setUpdating(true);
    const res = await fetch(`/api/goals/${id}/step`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepId, isCompleted: !current }),
    });
    if (res.ok) setGoal(await res.json());
    setUpdating(false);
  };

  const toggleComplete = async () => {
    if (!goal) return;
    setUpdating(true);
    const res = await fetch(`/api/goals/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isCompleted: !goal.isCompleted }),
    });
    if (res.ok) setGoal(await res.json());
    setUpdating(false);
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/goals");
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Mental":
        return <Brain size={24} />;
      case "Physical":
        return <Dumbbell size={24} />;
      case "Social":
        return <Users size={24} />;
      case "Career":
        return <Briefcase size={24} />;
      case "Personal":
        return <Heart size={24} />;
      default:
        return <Star size={24} />;
    }
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-56 animate-pulse" />
        ) : !goal ? (
          <div className="daylight-card p-8 text-center">Goal not found.</div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-8">
              <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
                {goal.title}
              </h1>
              <div className="flex gap-3">
                <Link
                  href={`/goals/${id}/edit`}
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
              <div className="flex flex-wrap items-center gap-5">
                <div
                  style={{ backgroundColor: CAT_COLORS[goal.category] || "var(--primary-color)" }}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                >
                  {getCategoryIcon(goal.category)}
                </div>
                <div className="flex-1">
                  <div className="font-heading text-xs font-bold text-[var(--primary-color)] uppercase">
                    {goal.category}
                  </div>
                  {goal.targetDate && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <Calendar size={13} />
                      Target: {new Date(goal.targetDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                {goal.isCompleted && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 font-heading text-xs font-bold text-emerald-700">
                    <CheckCircle2 size={14} />
                    Completed
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-2 font-heading text-xl font-bold">Description</h3>
                <p className="m-0 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                  {goal.description}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-3">
                  <h3 className="m-0 font-heading text-xl font-bold">Progress</h3>
                  <span
                    className={`font-heading text-sm font-bold ${
                      goal.progress === 100
                        ? "text-emerald-700"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {goal.progress}%
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#e5effe]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${goal.progress}%`,
                      backgroundColor:
                        goal.progress === 100 ? "#0d9488" : "var(--primary-color)",
                    }}
                  />
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-heading text-xl font-bold">Steps</h3>
                <div className="space-y-2.5">
                  {goal.steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      disabled={updating}
                      onClick={() => toggleStep(step.id, step.isCompleted)}
                      className="flex w-full items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-left transition hover:bg-[#e5effe]"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          step.isCompleted
                            ? "border-[#0d9488] bg-[#0d9488] text-white"
                            : "border-[var(--border-strong)] bg-white"
                        }`}
                      >
                        {step.isCompleted && <Check size={13} />}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          step.isCompleted
                            ? "line-through text-[var(--text-muted)]"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {step.description}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={updating}
                  onClick={toggleComplete}
                  className={`mt-5 rounded-full px-5 py-2.5 font-heading text-sm font-semibold transition ${
                    goal.isCompleted
                      ? "border border-[var(--border-strong)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                      : "border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                  }`}
                >
                  {updating
                    ? "Updating..."
                    : goal.isCompleted
                    ? "Mark as In Progress"
                    : "Mark as Completed"}
                </button>
              </div>

              {confirmDelete && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                  <h4 className="mb-2 font-heading text-lg font-bold text-red-700">
                    Are you sure you want to delete this goal?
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
                href="/goals"
                className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Back to Goals
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedPage>
  );
}
