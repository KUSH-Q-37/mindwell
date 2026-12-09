"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { RESOURCE_CATEGORIES } from "@/lib/validators";

export interface EditableResource {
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

export function ResourceEditorModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: EditableResource | null;
  onClose: () => void;
  onSaved: (saved: EditableResource) => void;
}) {
  const isEdit = Boolean(initial?.id);
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "Therapist",
    contactPhone: initial?.contactPhone ?? "",
    contactEmail: initial?.contactEmail ?? "",
    contactWebsite: initial?.contactWebsite ?? "",
    contactAddress: initial?.contactAddress ?? "",
    isVerified: initial?.isVerified ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(
        isEdit ? `/api/resources/${initial!.id}` : "/api/resources",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: form.title,
            description: form.description,
            category: form.category,
            contactPhone: form.contactPhone.trim() || null,
            contactEmail: form.contactEmail.trim() || null,
            contactWebsite: form.contactWebsite.trim() || null,
            contactAddress: form.contactAddress.trim() || null,
            isVerified: form.isVerified,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save support resource");
        setSaving(false);
        return;
      }
      onSaved(data);
    } catch {
      setError("Network error while saving resource");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="daylight-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto border-[#bfdbfe] p-6 sm:p-8"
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
          {isEdit ? "Edit Support Resource" : "Add Support Resource"}
        </h2>
        <p className="mb-6 text-sm text-[var(--text-secondary)]">
          Verified resources appear across Support Directory and AI assistant referrals.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., 988 Suicide & Crisis Lifeline"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              >
                {RESOURCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-heading text-xs font-bold">Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain who this resource helps and when to reach out..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-3.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Phone (optional)</label>
              <input
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                placeholder="e.g., 988 or 1-800-..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Email (optional)</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                placeholder="support@example.org"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Website (optional)</label>
              <input
                type="url"
                value={form.contactWebsite}
                onChange={(e) => setForm({ ...form, contactWebsite: e.target.value })}
                placeholder="https://example.org"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-heading text-xs font-bold">Address (optional)</label>
              <input
                value={form.contactAddress}
                onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
                placeholder="City / online coverage"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 font-heading text-xs font-bold text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={form.isVerified}
              onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
              className="h-4 w-4 accent-[var(--primary-color)]"
            />
            Mark as Verified Support Resource
          </label>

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
              className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2 font-heading text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Resource"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
