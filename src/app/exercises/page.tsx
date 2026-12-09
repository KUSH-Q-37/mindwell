"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Brain,
  ChevronRight,
  Dumbbell,
  Leaf,
  Pencil,
  Plus,
  Sprout,
  Star,
  Trash2,
  Wind,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { BreathingModal } from "@/components/exercises/BreathingModal";
import { FeatureMindfulnessIcon } from "@/components/icons/WellnessIllustrations";
import { useAuth } from "@/context/AuthContext";
import {
  ExerciseEditorModal,
  type EditableExercise,
} from "@/components/admin/ExerciseEditorModal";

interface ExerciseItem {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  steps?: string[];
  benefits?: string[];
}

const CATEGORIES = ["All", "Meditation", "Breathing", "Physical", "Cognitive", "Mindfulness"];

function ExercisesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category");

  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [stats, setStats] = useState<{ completedCount: number; totalMinutes: number } | null>(null);
  const [category, setCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editorTarget, setEditorTarget] = useState<EditableExercise | null | "new">(null);
  const [loading, setLoading] = useState(true);

  const loadExercises = async () => {
    const [exList, prog] = await Promise.all([
      fetch("/api/exercises").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/exercises/progress").then((r) => (r.ok ? r.json() : null)),
    ]);
    setExercises(Array.isArray(exList) ? exList : []);
    setStats(prog);
    setLoading(false);
  };

  useEffect(() => {
    loadExercises();
  }, []);

  const handleDeleteExercise = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" from Mindfulness Library?`)) return;
    const res = await fetch(`/api/exercises/${id}`, { method: "DELETE" });
    if (res.ok) {
      setExercises((prev) => prev.filter((e) => e.id !== id));
    }
  };

  useEffect(() => {
    if (urlCategory && CATEGORIES.includes(urlCategory)) {
      setCategory(urlCategory);
    } else if (!urlCategory) {
      setCategory("All");
    }
  }, [urlCategory]);

  const filtered =
    category === "All"
      ? exercises
      : exercises.filter((e) => e.category === category);

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Meditation":
        return <Sprout size={20} />;
      case "Breathing":
        return <Wind size={20} />;
      case "Physical":
        return <Dumbbell size={20} />;
      case "Cognitive":
        return <Brain size={20} />;
      case "Mindfulness":
        return <Leaf size={20} />;
      default:
        return <Star size={20} />;
    }
  };

  return (
    <>
      <div className="space-y-9">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-end">
          <div>
            <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
              Mindfulness Library
            </h1>
            <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
              Step-by-step breathing, calm-down, and movement exercises for any part of your day.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {stats && (
              <div className="rounded-full border border-[#99f6e4] bg-[#e8f5f3] px-4 py-2 font-heading text-xs font-semibold text-[#0f766e]">
                Completed: <strong>{stats.completedCount}</strong> sessions &bull;{" "}
                <strong>{stats.totalMinutes}</strong> min
              </div>
            )}
            {user?.isAdmin && (
              <button
                type="button"
                onClick={() => setEditorTarget("new")}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] px-4 py-2 font-heading text-xs font-bold text-white shadow-xs hover:opacity-95"
              >
                <Plus size={15} />
                Add Exercise
              </button>
            )}
          </div>
        </div>

        {/* Featured 4-7-8 Breathing Card */}
        <div className="daylight-card relative overflow-hidden border-[#99f6e4] bg-gradient-to-br from-[#eff6ff] via-white to-[#e6faf6] p-8 sm:p-12">
          <Wind
            size={260}
            className="pointer-events-none absolute -right-4 -bottom-6 -rotate-12 text-[#0d9488] opacity-[0.08]"
          />
          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#99f6e4] bg-white px-3.5 py-1 font-heading text-xs font-bold tracking-wide text-[#0f766e] uppercase">
              <FeatureMindfulnessIcon />
              Featured Exercise
            </div>
            <h2 className="mb-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
              4-7-8 Guided Breathing
            </h2>
            <p className="mb-7 max-w-[600px] text-base leading-relaxed text-[var(--text-secondary)]">
              Calm stress and steady your breathing in minutes: breathe in for 4 seconds, hold for 7 seconds, and breathe out slowly for 8 seconds.
            </p>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] px-7 py-3 font-heading text-sm font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition hover:opacity-95"
            >
              Start Guided Breathing
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-4 py-2 font-heading text-xs font-semibold transition ${
                category === cat
                  ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white shadow-xs"
                  : "border-[var(--border-subtle)] bg-white/85 text-[var(--text-secondary)] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Exercise Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="daylight-card h-[250px] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="daylight-card border-dashed p-14 text-center text-sm text-[var(--text-secondary)]">
            <p className="mb-4">No exercises found in this category.</p>
            <button
              type="button"
              onClick={() => setCategory("All")}
              className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 font-heading text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              Show All Exercises
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ex) => (
              <div
                key={ex.id}
                className="daylight-card flex flex-col p-7 transition"
              >
                <Link href={`/exercises/${ex.id}`} className="flex flex-1 flex-col">
                  <div className="mb-5 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ccfbf1]/70 text-[#0d9488]">
                      {getCategoryIcon(ex.category)}
                    </div>
                    <span className="rounded-full bg-[#eef4ff] px-3 py-1 font-heading text-[11px] font-bold tracking-wide text-[#1d4ed8] uppercase">
                      {ex.category}
                    </span>
                  </div>

                  <h3 className="mb-2.5 font-heading text-xl font-bold text-[var(--text-primary)]">
                    {ex.title}
                  </h3>
                  <p className="mb-6 flex-grow text-sm leading-relaxed text-[var(--text-secondary)]">
                    {ex.description.length > 120
                      ? `${ex.description.substring(0, 120)}...`
                      : ex.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between font-heading text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                    <span>{ex.duration} Minutes</span>
                    <ChevronRight size={16} className="text-[var(--primary-color)]" />
                  </div>
                </Link>

                {user?.isAdmin && (
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditorTarget(ex)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-white px-3 py-1 font-heading text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExercise(ex.id, ex.title)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 font-heading text-[11px] font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && <BreathingModal onClose={() => setShowModal(false)} />}
      {editorTarget && (
        <ExerciseEditorModal
          initial={editorTarget === "new" ? null : editorTarget}
          onClose={() => setEditorTarget(null)}
          onSaved={async () => {
            setEditorTarget(null);
            await loadExercises();
          }}
        />
      )}
    </>
  );
}

export default function ExercisesPage() {
  return (
    <ProtectedPage>
      <Suspense fallback={<div className="daylight-card h-64 animate-pulse" />}>
        <ExercisesContent />
      </Suspense>
    </ProtectedPage>
  );
}
