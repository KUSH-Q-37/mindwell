"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Brain,
  Briefcase,
  Calendar,
  CheckCircle2,
  Dumbbell,
  Heart,
  Plus,
  Star,
  Users,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { MetricGoalsIcon } from "@/components/icons/WellnessIllustrations";
import { GOAL_CATEGORIES } from "@/lib/validators";

interface GoalItem {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  isCompleted: boolean;
  targetDate: string | null;
  steps: Array<{ id: string }>;
}

const CAT_COLORS: Record<string, string> = {
  Mental: "#2563eb",
  Physical: "#0d9488",
  Social: "#d97706",
  Career: "#4f46e5",
  Personal: "#e11d48",
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "In Progress" | "Completed">("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/goals")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        setGoals(Array.isArray(d) ? d : []);
        setLoading(false);
      });
  }, []);

  const filtered = goals.filter((g) => {
    const catOk = category === "All" || g.category === category;
    const statusOk =
      statusFilter === "All" ||
      (statusFilter === "Completed" ? g.isCompleted : !g.isCompleted);
    return catOk && statusOk;
  });

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Mental":
        return <Brain size={18} />;
      case "Physical":
        return <Dumbbell size={18} />;
      case "Social":
        return <Users size={18} />;
      case "Career":
        return <Briefcase size={18} />;
      case "Personal":
        return <Heart size={18} />;
      default:
        return <Star size={18} />;
    }
  };

  const progressColor = (p: number) => {
    if (p === 100 || p >= 75) return "#0d9488";
    if (p >= 50) return "#2563eb";
    if (p >= 25) return "#d97706";
    return "#dc2626";
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
          <div className="flex items-start gap-4">
            <div className="mt-1 hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#c7d2fe] bg-[#f1eeff] sm:flex">
              <MetricGoalsIcon />
            </div>
            <div>
              <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
                Goals
              </h1>
              <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
                Track structured habits and step-by-step milestones.
              </p>
            </div>
          </div>
          <Link
            href="/goals/new"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)] transition hover:opacity-95"
          >
            <Plus size={17} />
            New Goal
          </Link>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {["All", ...GOAL_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-4 py-1.5 font-heading text-xs font-semibold transition ${
                  category === cat
                    ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white shadow-xs"
                    : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(["All", "In Progress", "Completed"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-full border px-4 py-1.5 font-heading text-xs font-semibold transition ${
                  statusFilter === s
                    ? "border-[#4f46e5] bg-[#4f46e5] text-white shadow-xs"
                    : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="daylight-card h-56 animate-pulse" />
            <div className="daylight-card h-56 animate-pulse" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="daylight-card p-12 text-center">
            <h3 className="mb-3 font-heading text-2xl font-bold">No goals found</h3>
            <p className="mb-6 text-sm text-[var(--text-secondary)]">
              {goals.length === 0
                ? "Start setting goals to track your mental health journey."
                : "No goals match your current filters. Try adjusting your filters."}
            </p>
            <Link
              href="/goals/new"
              className="inline-flex rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white"
            >
              Create Your First Goal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((goal) => (
              <Link
                key={goal.id}
                href={`/goals/${goal.id}`}
                className="daylight-card daylight-card-hover flex h-full flex-col p-6 transition"
              >
                <div className="mb-4 flex items-center">
                  <div
                    style={{ backgroundColor: CAT_COLORS[goal.category] || "var(--primary-color)" }}
                    className="mr-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                  >
                    {getCategoryIcon(goal.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-heading text-lg font-bold text-[var(--text-primary)]">
                      {goal.title}
                    </h3>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">{goal.category}</div>
                  </div>
                </div>

                {goal.isCompleted && (
                  <div className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-heading text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={13} />
                    Completed
                  </div>
                )}

                <p className="mb-5 flex-grow text-sm leading-relaxed text-[var(--text-secondary)]">
                  {goal.description.length > 100
                    ? `${goal.description.substring(0, 100)}...`
                    : goal.description}
                </p>

                <div className="mt-auto">
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Progress</span>
                    <span className="font-heading font-bold text-[var(--text-primary)]">
                      {goal.progress}%
                    </span>
                  </div>
                  <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#e5effe]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${goal.progress}%`,
                        backgroundColor: progressColor(goal.progress),
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} />
                      {goal.targetDate
                        ? new Date(goal.targetDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "No date set"}
                    </span>
                    <span className="font-medium">
                      {goal.steps.length} {goal.steps.length === 1 ? "step" : "steps"}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ProtectedPage>
  );
}
