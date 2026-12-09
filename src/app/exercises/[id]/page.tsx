"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";
import { ExerciseEditorModal } from "@/components/admin/ExerciseEditorModal";

interface ExerciseDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  steps: string[];
  benefits: string[];
}

interface ProgressResponse {
  completedCount: number;
  totalMinutes: number;
  history: Array<{
    id: string;
    title: string;
    category: string;
    durationMinutes: number;
    completedAt: string;
  }>;
}

export default function ExerciseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [exercise, setExercise] = useState<ExerciseDetail | null>(null);
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [active, setActive] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [editing, setEditing] = useState(false);
  const [logging, setLogging] = useState(false);
  const [justLogged, setJustLogged] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleDelete = async () => {
    if (!exercise || !window.confirm(`Delete "${exercise.title}"?`)) return;
    const res = await fetch(`/api/exercises/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/exercises");
  };

  const loadProgress = async () => {
    const res = await fetch("/api/exercises/progress");
    if (res.ok) setProgress(await res.json());
  };

  useEffect(() => {
    Promise.all([
      fetch(`/api/exercises/${id}`).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/exercises/progress").then((r) => (r.ok ? r.json() : null)),
    ]).then(([ex, prog]) => {
      setExercise(ex);
      if (ex) setSecondsLeft(ex.duration * 60);
      setProgress(prog);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  const markComplete = async () => {
    if (!exercise || logging) return;
    setLogging(true);
    const res = await fetch(`/api/exercises/${id}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durationMinutes: exercise.duration }),
    });
    if (res.ok) {
      setJustLogged(true);
      await loadProgress();
    }
    setLogging(false);
  };

  const formatClock = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-64 animate-pulse" />
        ) : !exercise ? (
          <div className="daylight-card p-8 text-center">Exercise not found.</div>
        ) : (
          <>
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
              <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
                {exercise.title}
              </h1>
              {user?.isAdmin && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold hover:bg-[var(--bg-elevated)]"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 font-heading text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              )}
            </div>

            {editing && (
              <ExerciseEditorModal
                initial={exercise}
                onClose={() => setEditing(false)}
                onSaved={(saved) => {
                  setExercise({
                    ...exercise,
                    ...saved,
                    steps: saved.steps ?? exercise.steps,
                    benefits: saved.benefits ?? exercise.benefits,
                  });
                  setSecondsLeft((saved.duration ?? exercise.duration) * 60);
                  setEditing(false);
                }}
              />
            )}

            <div className="daylight-card space-y-7 p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0d9488] to-[#2563eb] text-white shadow-sm">
                  <Sparkles size={24} />
                </div>
                <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={15} />
                    {exercise.duration} minutes
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Tag size={15} />
                    {exercise.category}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-heading text-xl font-bold">Description</h3>
                <p className="m-0 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                  {exercise.description}
                </p>
              </div>

              <div>
                <h3 className="mb-3 font-heading text-xl font-bold">Steps</h3>
                <ol className="list-decimal space-y-2.5 pl-6 text-sm text-[var(--text-primary)]">
                  {exercise.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>

              {exercise.benefits.length > 0 && (
                <div>
                  <h3 className="mb-3 font-heading text-xl font-bold">Benefits</h3>
                  <div className="flex flex-wrap gap-2.5">
                    {exercise.benefits.map((b) => (
                      <div
                        key={b}
                        className="inline-flex items-center gap-2 rounded-full border border-[#99f6e4] bg-[#f0fdfa] px-4 py-2 font-heading text-xs font-semibold text-[#0f766e]"
                      >
                        <CheckCircle2 size={14} className="text-[#0d9488]" />
                        {b}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                {!showTimer ? (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowTimer(true);
                        setActive(true);
                      }}
                      className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95"
                    >
                      Start Exercise
                    </button>
                    <button
                      type="button"
                      disabled={logging}
                      onClick={markComplete}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
                    >
                      <CheckCircle2 size={16} className="text-emerald-700" />
                      {logging ? "Logging..." : "Mark Completed"}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#bfdbfe] bg-[#eef4ff] p-8 text-center">
                    <h3 className="mb-2 font-heading text-xl font-bold">Exercise Timer</h3>
                    <div className="my-4 font-heading text-5xl font-extrabold text-[var(--primary-color)]">
                      {formatClock(secondsLeft)}
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActive((a) => !a)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-5 py-2 font-heading text-sm font-semibold text-white"
                      >
                        {active ? <Pause size={15} /> : <Play size={15} />}
                        {active ? "Pause" : "Resume"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActive(false);
                          setSecondsLeft(exercise.duration * 60);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
                      >
                        <RotateCcw size={15} />
                        Reset
                      </button>
                      <button
                        type="button"
                        disabled={logging}
                        onClick={markComplete}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2 font-heading text-sm font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                      >
                        <CheckCircle2 size={15} />
                        {logging ? "Logging..." : "Log Completion"}
                      </button>
                    </div>
                  </div>
                )}

                {justLogged && (
                  <p className="mt-3 text-xs font-semibold text-emerald-700">
                    Saved! This session has been added to your practice log.
                  </p>
                )}
              </div>
            </div>

            {progress && (
              <div className="daylight-card p-6 sm:p-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <h3 className="m-0 font-heading text-xl font-bold">Your Progress</h3>
                  <span className="font-heading text-xs font-semibold text-[var(--text-secondary)]">
                    {progress.completedCount} completed &bull; {progress.totalMinutes} minutes
                  </span>
                </div>
                {progress.history.length === 0 ? (
                  <p className="m-0 text-sm text-[var(--text-secondary)]">
                    No completed sessions logged yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {progress.history.slice(0, 5).map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-3 text-sm"
                      >
                        <span>
                          {h.title}{" "}
                          <span className="text-xs text-[var(--text-muted)]">
                            ({h.durationMinutes} min)
                          </span>
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {new Date(h.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="text-center">
              <Link
                href="/exercises"
                className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Back to Exercises
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedPage>
  );
}
