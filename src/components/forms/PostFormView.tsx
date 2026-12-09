"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";

const COMMON_TAGS = [
  "Anxiety",
  "Depression",
  "Stress",
  "Self-care",
  "Motivation",
  "Mindfulness",
  "Recovery",
  "Support",
  "Question",
  "Success Story",
];

export function PostFormView({ editId }: { editId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(editId);

  const [form, setForm] = useState({
    title: "",
    content: "",
    tags: [] as string[],
  });
  const [newTag, setNewTag] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    fetch(`/api/posts/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        setForm({
          title: d.title ?? "",
          content: d.content ?? "",
          tags: Array.isArray(d.tags) ? d.tags : [],
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [editId]);

  const toggleTag = (tag: string) => {
    setForm({
      ...form,
      tags: form.tags.includes(tag)
        ? form.tags.filter((t) => t !== tag)
        : [...form.tags, tag],
    });
  };

  const addTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (!form.tags.includes(trimmed)) {
      setForm({ ...form, tags: [...form.tags, trimmed] });
    }
    setNewTag("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const res = await fetch(isEdit ? `/api/posts/${editId}` : "/api/posts", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to save post");
      setSaving(false);
      return;
    }
    router.push("/community");
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="border-b border-[var(--border-subtle)] pb-8">
          <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
            {isEdit ? "Edit Post" : "Create New Post"}
          </h1>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Share your thoughts, experiences, or questions with the community.
          </p>
        </div>

        {loading ? (
          <div className="daylight-card h-64 animate-pulse" />
        ) : (
          <div className="daylight-card space-y-6 p-6 sm:p-10">
            <div className="rounded-2xl border border-[#bfdbfe] bg-[#eef4ff] p-5">
              <h4 className="mb-2 font-heading text-sm font-bold text-[var(--primary-color)]">
                Community Guidelines
              </h4>
              <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
                <li>Be respectful and supportive of other community members.</li>
                <li>Do not share personal identifying information.</li>
                <li>
                  This is not a substitute for professional help. If you&apos;re in crisis, call or text 988.
                </li>
                <li>Posts that violate our guidelines may be removed.</li>
              </ul>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">
                  Post Title <span className="text-red-600">*</span>
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Give your post a clear, descriptive title"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-3 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">Content</h3>
                <p className="mb-3 text-sm text-[var(--text-secondary)]">
                  Share your thoughts, experiences, or questions with the community.
                </p>
                <textarea
                  required
                  rows={10}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write your post here..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <h3 className="mb-1 font-heading text-xl font-bold">Tags</h3>
                <p className="mb-3 text-sm text-[var(--text-secondary)]">
                  Add tags to help others find your post.
                </p>
                <div className="mb-3 flex gap-2">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add a tag (press Enter)"
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={addTag}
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

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  {saving ? "Saving..." : isEdit ? "Update Post" : "Create Post"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/community")}
                  className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </ProtectedPage>
  );
}
