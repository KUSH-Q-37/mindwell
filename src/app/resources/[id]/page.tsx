"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";
import { ResourceEditorModal } from "@/components/admin/ResourceEditorModal";

interface ResourceDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  contactPhone: string | null;
  contactEmail: string | null;
  contactWebsite: string | null;
  contactAddress: string | null;
  isVerified: boolean;
}

export default function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [resource, setResource] = useState<ResourceDetail | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleDelete = async () => {
    if (!resource || !window.confirm(`Delete support resource "${resource.title}"?`)) return;
    const res = await fetch(`/api/resources/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/resources");
  };

  useEffect(() => {
    fetch(`/api/resources/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setResource(d);
        setLoading(false);
      });
  }, [id]);

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-56 animate-pulse" />
        ) : !resource ? (
          <div className="daylight-card p-8 text-center">Resource not found.</div>
        ) : (
          <>
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
              <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
                {resource.title}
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
              <ResourceEditorModal
                initial={resource}
                onClose={() => setEditing(false)}
                onSaved={(saved) => {
                  setResource({
                    ...resource,
                    ...saved,
                    contactEmail: saved.contactEmail ?? resource.contactEmail,
                    contactAddress: saved.contactAddress ?? resource.contactAddress,
                  });
                  setEditing(false);
                }}
              />
            )}

            <div className="daylight-card space-y-6 p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#e5effe] px-3.5 py-1 font-heading text-xs font-bold text-[#1d4ed8]">
                  {resource.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-heading text-xs font-semibold ${
                    resource.isVerified
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {resource.isVerified ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <AlertTriangle size={13} />
                  )}
                  {resource.isVerified ? "Verified Resource" : "Unverified Resource"}
                </span>
              </div>

              <div>
                <h3 className="mb-2 font-heading text-xl font-bold">Description</h3>
                <p className="m-0 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                  {resource.description}
                </p>
              </div>

              <div>
                <h3 className="mb-4 font-heading text-xl font-bold">
                  Contact Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {resource.contactPhone && (
                    <div className="flex flex-col items-center rounded-2xl border border-[#bfdbfe] bg-[#f4f8ff] p-5 text-center">
                      <Phone size={24} className="mb-3 text-[var(--primary-color)]" />
                      <h4 className="mb-1 font-heading text-base font-bold">Phone</h4>
                      <a
                        href={`tel:${resource.contactPhone}`}
                        className="text-xs font-medium text-[var(--text-primary)] hover:text-[var(--primary-color)]"
                      >
                        {resource.contactPhone}
                      </a>
                    </div>
                  )}

                  {resource.contactEmail && (
                    <div className="flex flex-col items-center rounded-2xl border border-[#99f6e4] bg-[#f0fdfa] p-5 text-center">
                      <Mail size={24} className="mb-3 text-[#0d9488]" />
                      <h4 className="mb-1 font-heading text-base font-bold">Email</h4>
                      <a
                        href={`mailto:${resource.contactEmail}`}
                        className="text-xs font-medium text-[var(--text-primary)] hover:text-[#0d9488]"
                      >
                        {resource.contactEmail}
                      </a>
                    </div>
                  )}

                  {resource.contactWebsite && (
                    <div className="flex flex-col items-center rounded-2xl border border-[#c7d2fe] bg-[#f5f3ff] p-5 text-center">
                      <Globe size={24} className="mb-3 text-[#4f46e5]" />
                      <h4 className="mb-1 font-heading text-base font-bold">Website</h4>
                      <a
                        href={resource.contactWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#4f46e5] hover:underline"
                      >
                        Visit Website
                      </a>
                    </div>
                  )}

                  {resource.contactAddress && (
                    <div className="flex flex-col items-center rounded-2xl border border-[#bfdbfe] bg-[#f4f8ff] p-5 text-center">
                      <MapPin size={24} className="mb-3 text-[var(--primary-color)]" />
                      <h4 className="mb-1 font-heading text-base font-bold">Address</h4>
                      <p className="m-0 text-xs text-[var(--text-secondary)]">
                        {resource.contactAddress}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="text-center">
              <Link
                href="/resources"
                className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Back to Resources
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedPage>
  );
}
