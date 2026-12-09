"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Brain, Calendar, Edit, Lock, Trash2, Unlock } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { analyzeJournalText } from "@/lib/ml/sentiment";

interface JournalDetail {
  id: string;
  title: string;
  content: string;
  tags: string[];
  mood: number | null;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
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

export default function JournalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [entry, setEntry] = useState<JournalDetail | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/journals/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setEntry(d);
        setLoading(false);
      });
  }, [id]);

  const analysis = useMemo(
    () => (entry ? analyzeJournalText(entry.content) : null),
    [entry]
  );

  const handleDelete = async () => {
    const res = await fetch(`/api/journals/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/journal");
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-64 animate-pulse" />
        ) : !entry ? (
          <div className="daylight-card p-8 text-center">
            <p>Journal entry not found.</p>
            <Link
              href="/journal"
              className="mt-4 inline-block font-heading text-sm font-semibold text-[var(--primary-color)] underline"
            >
              Back to Journal
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-8">
              <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
                {entry.title}
              </h1>
              <div className="flex gap-3">
                <Link
                  href={`/journal/${id}/edit`}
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

            <div className="daylight-card space-y-6 p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Calendar size={15} />
                  {new Date(entry.createdAt).toLocaleString()}
                  {Math.abs(
                    new Date(entry.updatedAt).getTime() - new Date(entry.createdAt).getTime()
                  ) > 5000 && (
                    <span className="text-xs opacity-75">
                      (Edited: {new Date(entry.updatedAt).toLocaleDateString()})
                    </span>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-heading text-xs font-semibold ${
                    entry.isPrivate
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {entry.isPrivate ? <Lock size={12} /> : <Unlock size={12} />}
                  {entry.isPrivate ? "Private Entry" : "Shared Entry"}
                </span>
              </div>

              {entry.mood !== null && (
                <div className="flex items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4">
                  <span
                    style={{ backgroundColor: getMoodColorHex(entry.mood) }}
                    className="h-8 w-8 shrink-0 rounded-full shadow-xs"
                  />
                  <div>
                    <h3 className="m-0 font-heading text-lg font-bold">
                      Mood: {getMoodWord(entry.mood)}
                    </h3>
                    <p className="m-0 text-xs text-[var(--text-secondary)]">
                      Rated {entry.mood}/10
                    </p>
                  </div>
                </div>
              )}

              <div className="whitespace-pre-line text-base leading-[1.7] text-[var(--text-primary)]">
                {entry.content}
              </div>

              {!showAnalysis && (
                <button
                  type="button"
                  onClick={() => setShowAnalysis(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-5 py-2.5 font-heading text-sm font-semibold text-white"
                >
                  <Brain size={16} />
                  Analyze Journal Entry
                </button>
              )}

              {showAnalysis && analysis && (
                <div className="rounded-2xl border border-[#bfdbfe] bg-[#eef4ff]/85 p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <h4 className="m-0 font-heading text-sm font-bold text-[var(--primary-color)]">
                      How Your Writing Reads
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAnalysis(false)}
                      className="font-heading text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Hide
                    </button>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                      <span className="w-16 text-center font-medium">Negative</span>
                      <div
                        style={{
                          background: "linear-gradient(to right, #f87171, #f59e0b, #0d9488)",
                        }}
                        className="relative h-2 flex-1 rounded-full"
                      >
                        <div
                          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--primary-color)] shadow-xs"
                          style={{ left: `${analysis.sentiment.position}%` }}
                        />
                      </div>
                      <span className="w-16 text-center font-medium">Positive</span>
                    </div>
                    <div className="text-center text-xs text-[var(--text-secondary)]">
                      Overall tone:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {analysis.sentiment.label}
                      </strong>{" "}
                      ({analysis.sentiment.score})
                    </div>
                  </div>

                  {analysis.emotions.length > 0 && (
                    <div>
                      <h4 className="mb-2 font-heading text-xs font-bold text-[var(--primary-color)] uppercase">
                        Detected Emotions
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.emotions.map((em) => (
                          <span
                            key={em.name}
                            className="rounded-full px-3 py-1 font-heading text-xs font-semibold"
                            style={{ color: em.color, backgroundColor: `${em.color}1a` }}
                          >
                            {em.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.themes.length > 0 && (
                    <div>
                      <h4 className="mb-2 font-heading text-xs font-bold text-[var(--primary-color)] uppercase">
                        Key Themes
                      </h4>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
                        {analysis.themes.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h4 className="mb-1.5 font-heading text-xs font-bold text-[var(--primary-color)] uppercase">
                      Insight
                    </h4>
                    <p className="m-0 text-sm text-[var(--text-secondary)]">{analysis.insight}</p>
                  </div>
                </div>
              )}

              {entry.tags.length > 0 && (
                <div>
                  <h3 className="mb-2 font-heading text-xl font-bold">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {entry.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[#eef4ff] px-3 py-1 font-heading text-xs font-medium text-[#1d4ed8]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {confirmDelete && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                  <h4 className="mb-2 font-heading text-lg font-bold text-red-700">
                    Are you sure you want to delete this journal entry?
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
                href="/journal"
                className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Back to Journal
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedPage>
  );
}
