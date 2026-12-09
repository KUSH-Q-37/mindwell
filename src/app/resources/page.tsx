"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Globe,
  Lightbulb,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { FeatureResourcesIcon } from "@/components/icons/WellnessIllustrations";
import { RESOURCE_CATEGORIES } from "@/lib/validators";
import { useAuth } from "@/context/AuthContext";
import {
  ResourceEditorModal,
  type EditableResource,
} from "@/components/admin/ResourceEditorModal";

interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: string;
  contactPhone: string | null;
  contactEmail?: string | null;
  contactWebsite: string | null;
  contactAddress?: string | null;
  isVerified: boolean;
}

export default function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [avgMood, setAvgMood] = useState<number | null>(null);
  const [category, setCategory] = useState("All");
  const [editorTarget, setEditorTarget] = useState<EditableResource | null | "new">(null);
  const [loading, setLoading] = useState(true);

  const loadResources = async () => {
    const [resList, ins] = await Promise.all([
      fetch("/api/resources").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/moods/insights").then((r) => (r.ok ? r.json() : null)),
    ]);
    setResources(Array.isArray(resList) ? resList : []);
    setAvgMood(ins?.wellness?.recentAverageMood ?? null);
    setLoading(false);
  };

  useEffect(() => {
    loadResources();
  }, []);

  const handleDeleteResource = async (id: string, title: string) => {
    if (!window.confirm(`Delete support resource "${title}"?`)) return;
    const res = await fetch(`/api/resources/${id}`, { method: "DELETE" });
    if (res.ok) {
      setResources((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const filtered =
    category === "All"
      ? resources
      : resources.filter((r) => r.category === category);

  const recommended = (() => {
    if (avgMood !== null && avgMood < 4.5) {
      return resources
        .filter((r) => r.category === "Hotline" || r.category === "Support Group")
        .slice(0, 3)
        .map((r) => ({
          ...r,
          reason:
            r.category === "Hotline"
              ? "Based on your recent mood entries, immediate support might be helpful"
              : "Connecting with others who understand can help improve your mood",
        }));
    }
    if (avgMood !== null && avgMood < 7) {
      return resources
        .filter(
          (r) =>
            r.category === "Therapist" ||
            r.category === "Online Platform" ||
            r.category === "Counselor"
        )
        .slice(0, 3)
        .map((r) => ({
          ...r,
          reason:
            r.category === "Therapist"
              ? "Professional support can help maintain and improve your mental wellbeing"
              : "Online resources can provide ongoing support for your mental health journey",
        }));
    }
    return resources.slice(0, 3).map((r) => ({
      ...r,
      reason: "Recommended resources to support and maintain your wellbeing",
    }));
  })();

  return (
    <ProtectedPage>
      <div className="space-y-9">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
          <div>
            <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
              Support Resources
            </h1>
            <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
              Connect with verified therapists, counselors, helplines, and support groups.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user?.isAdmin && (
              <button
                type="button"
                onClick={() => setEditorTarget("new")}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-4 py-2 font-heading text-xs font-bold text-white shadow-xs hover:opacity-95"
              >
                <Plus size={15} />
                Add Resource
              </button>
            )}
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#99f6e4] bg-[#e8f5f3]">
              <FeatureResourcesIcon />
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {["All", ...RESOURCE_CATEGORIES].map((cat) => (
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

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="daylight-card h-64 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="daylight-card border-dashed p-12 text-center text-sm text-[var(--text-secondary)]">
            <p className="mb-4">No resources found in this category.</p>
            <button
              type="button"
              onClick={() => setCategory("All")}
              className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 font-heading text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              View All Resources
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((res) => (
              <div
                key={res.id}
                className="daylight-card flex flex-col p-7 transition"
              >
                <Link href={`/resources/${res.id}`} className="flex flex-1 flex-col">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="w-fit rounded-full bg-[#e5effe] px-3 py-1 font-heading text-[11px] font-bold tracking-wide text-[#1d4ed8] uppercase">
                      {res.category}
                    </span>
                    {res.isVerified && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-heading text-[10px] font-bold text-emerald-700">
                        Verified
                      </span>
                    )}
                  </div>
                  <h3 className="mb-3 font-heading text-xl font-bold text-[var(--text-primary)]">
                    {res.title}
                  </h3>
                  <p className="mb-6 flex-grow text-sm leading-relaxed text-[var(--text-secondary)]">
                    {res.description.length > 180
                      ? `${res.description.substring(0, 180)}...`
                      : res.description}
                  </p>
                  <div className="mt-auto flex items-center gap-2 font-heading text-sm font-semibold text-[var(--primary-color)]">
                    View Details
                    <ArrowRight size={15} />
                  </div>
                </Link>

                {user?.isAdmin && (
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditorTarget(res)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-white px-3 py-1 font-heading text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResource(res.id, res.title)}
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

        {recommended.length > 0 && (
          <div className="pt-4">
            <h2 className="mb-2 font-heading text-2xl font-bold">
              Recommended for You
            </h2>
            <p className="mb-6 text-sm text-[var(--text-secondary)]">
              Based on your recent activity and mood patterns
              {avgMood !== null ? ` (avg ${avgMood}/10)` : ""}, these support options may help.
            </p>

            <div className="grid gap-5 md:grid-cols-3">
              {recommended.map((rec) => (
                <Link
                  key={rec.id}
                  href={`/resources/${rec.id}`}
                  className="daylight-card daylight-card-hover flex flex-col border-[#bfdbfe] p-6 transition"
                >
                  <span className="mb-2.5 w-fit rounded-full bg-[var(--badge-bg)] px-3 py-1 font-heading text-xs font-bold text-[var(--badge-text)]">
                    {rec.category}
                  </span>
                  <h3 className="mb-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                    {rec.title}
                  </h3>
                  <p className="mb-4 flex-grow text-xs leading-relaxed text-[var(--text-secondary)]">
                    {rec.description.length > 140
                      ? `${rec.description.substring(0, 140)}...`
                      : rec.description}
                  </p>
                  <div className="mb-3 space-y-1 text-xs text-[var(--text-secondary)]">
                    {rec.contactPhone && (
                      <div className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                        <Phone size={12} className="text-[var(--primary-color)]" />
                        {rec.contactPhone}
                      </div>
                    )}
                    {rec.contactWebsite && (
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--primary-color)]">
                        <Globe size={12} />
                        Visit Website
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#bfdbfe] bg-[#eef4ff] p-3 text-xs text-[var(--text-secondary)]">
                    <Lightbulb
                      size={12}
                      className="mr-1.5 inline text-[var(--primary-color)]"
                    />
                    {rec.reason}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {editorTarget && (
        <ResourceEditorModal
          initial={editorTarget === "new" ? null : editorTarget}
          onClose={() => setEditorTarget(null)}
          onSaved={async () => {
            setEditorTarget(null);
            await loadResources();
          }}
        />
      )}
    </ProtectedPage>
  );
}
