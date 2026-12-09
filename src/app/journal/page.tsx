"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, PenTool, PlusCircle, Search, Unlock } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { FeatureJournalIcon } from "@/components/icons/WellnessIllustrations";
import { getSentimentLabel } from "@/lib/ml/sentiment";

interface JournalRow {
  id: string;
  title: string;
  content: string;
  tags: string[];
  mood: number | null;
  sentimentScore: number | null;
  isPrivate: boolean;
  createdAt: string;
}

export default function JournalListPage() {
  const [entries, setEntries] = useState<JournalRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/journals")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        const list = Array.isArray(d) ? d : [];
        setEntries(list);
        if (list.length > 0) setSelectedId(list[0].id);
        setLoading(false);
      });
  }, []);

  const allTags = Array.from(new Set(entries.flatMap((e) => e.tags ?? [])));
  const filtered = entries.filter((e) => {
    const tagMatch = activeTag === "All" || (e.tags ?? []).includes(activeTag);
    const q = search.trim().toLowerCase();
    const searchMatch =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.content.toLowerCase().includes(q);
    return tagMatch && searchMatch;
  });

  const selectedEntry =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null;

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-end">
          <div className="flex items-start gap-4">
            <div className="mt-1 hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#bfdbfe] bg-[#eef4ff] sm:flex">
              <FeatureJournalIcon />
            </div>
            <div>
              <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
                Journal
              </h1>
              <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
                A private space to write freely and look back on how things felt.
              </p>
            </div>
          </div>
          <Link
            href="/journal/new"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)] transition hover:opacity-95"
          >
            <PlusCircle size={17} />
            Write New Entry
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_2fr]">
          {/* Entries Sidebar */}
          <div className="space-y-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute top-1/2 left-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your entries..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-white/90 py-3.5 pr-4 pl-12 text-sm outline-none transition focus:border-[var(--primary-color)] focus:shadow-[var(--shadow-glow)]"
              />
            </div>

            <div className="flex flex-wrap gap-2 pb-2">
              {["All", ...allTags].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`rounded-full border px-3 py-1 font-heading text-[11px] font-bold uppercase transition ${
                    activeTag === tag
                      ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                      : "border-[var(--border-subtle)] bg-white text-[var(--text-muted)] hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="daylight-card h-40 animate-pulse" />
            ) : filtered.length === 0 ? (
              <div className="daylight-card border-dashed p-10 text-center text-sm text-[var(--text-secondary)]">
                No journal entries found.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((j) => {
                  const active = selectedEntry?.id === j.id;
                  return (
                    <button
                      key={j.id}
                      type="button"
                      onClick={() => setSelectedId(j.id)}
                      className={`daylight-card block w-full p-5 text-left transition ${
                        active
                          ? "!border-[var(--primary-color)] !bg-[#eef4ff] shadow-sm"
                          : "hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="mb-1.5 font-heading text-[11px] font-bold tracking-wider text-[var(--primary-color)] uppercase">
                        {new Date(j.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </div>
                      <h4 className="mb-1.5 font-heading text-lg font-bold text-[var(--text-primary)]">
                        {j.title}
                      </h4>
                      <p className="m-0 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {j.content}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Preview Panel */}
          <div>
            {selectedEntry ? (
              <div className="daylight-card p-8 sm:p-10">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
                  <div>
                    <span className="font-heading text-[11px] font-bold tracking-wider text-[var(--primary-color)] uppercase">
                      {new Date(selectedEntry.createdAt).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <h2 className="mt-1.5 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
                      {selectedEntry.title}
                    </h2>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[#eef4ff] px-3.5 py-1 font-heading text-xs font-semibold text-[#1d4ed8]">
                    {selectedEntry.isPrivate ? <Lock size={12} /> : <Unlock size={12} />}
                    {selectedEntry.isPrivate ? "Private Entry" : "Shared Entry"}
                  </span>
                </div>

                <p className="mb-6 whitespace-pre-line text-sm leading-[1.8] text-[var(--text-secondary)]">
                  {selectedEntry.content}
                </p>

                {selectedEntry.tags?.length > 0 && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {selectedEntry.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[var(--border-subtle)] bg-[#f4f8ff] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
                  {selectedEntry.sentimentScore !== null && (
                    <span className="rounded-full bg-[#e5effe] px-3.5 py-1 font-heading text-xs font-bold text-[#1d4ed8]">
                      Overall Tone: {getSentimentLabel(selectedEntry.sentimentScore)}
                    </span>
                  )}
                  <div className="ml-auto flex gap-3">
                    <Link
                      href={`/journal/${selectedEntry.id}/edit`}
                      className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 font-heading text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                    >
                      Edit Entry
                    </Link>
                    <Link
                      href={`/journal/${selectedEntry.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-5 py-2 font-heading text-xs font-semibold text-white hover:opacity-95"
                    >
                      Read &amp; Insights
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="daylight-card flex min-h-[400px] items-center justify-center p-10 text-center">
                <div className="text-[var(--text-muted)]">
                  <PenTool size={34} className="mx-auto mb-4 text-[var(--primary-color)] opacity-50" />
                  <p className="mb-5 text-sm">
                    Select an entry to read it, or start writing something new.
                  </p>
                  <Link
                    href="/journal/new"
                    className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                  >
                    Write New Entry
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedPage>
  );
}
