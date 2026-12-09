"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedPage } from "@/components/layout/ProtectedPage";

interface ReportedPost {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  author: { username: string; firstName: string; lastName: string };
}

interface ReportedComment {
  id: string;
  postId: string;
  text: string;
  createdAt: string;
  author: { username: string; firstName: string; lastName: string };
  post: { id: string; title: string };
}

export default function CommunityModerationPage() {
  const [tab, setTab] = useState<"posts" | "comments">("posts");
  const [posts, setPosts] = useState<ReportedPost[]>([]);
  const [comments, setComments] = useState<ReportedComment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQueue = async () => {
    setLoading(true);
    const res = await fetch("/api/posts/reported");
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts ?? []);
      setComments(data.comments ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const moderatePost = async (id: string, isApproved: boolean) => {
    const res = await fetch(`/api/posts/${id}/moderate`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved }),
    });
    if (res.ok) setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const moderateComment = async (postId: string, commentId: string, isApproved: boolean) => {
    const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved }),
    });
    if (res.ok) setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  return (
    <ProtectedPage adminOnly>
      <div className="space-y-8">
        <div className="border-b border-[var(--border-subtle)] pb-8">
          <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
            Community Moderation
          </h1>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Review and moderate reported content from the community.
          </p>
        </div>

        <div className="flex border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setTab("posts")}
            className={`border-b-[3px] px-6 py-3 font-heading text-sm transition ${
              tab === "posts"
                ? "border-[var(--primary-color)] font-bold text-[var(--primary-color)]"
                : "border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--primary-color)]"
            }`}
          >
            Reported Posts ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("comments")}
            className={`border-b-[3px] px-6 py-3 font-heading text-sm transition ${
              tab === "comments"
                ? "border-[var(--primary-color)] font-bold text-[var(--primary-color)]"
                : "border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--primary-color)]"
            }`}
          >
            Reported Comments ({comments.length})
          </button>
        </div>

        {loading ? (
          <div className="daylight-card h-40 animate-pulse" />
        ) : tab === "posts" ? (
          posts.length === 0 ? (
            <div className="daylight-card p-12 text-center">
              <h3 className="mb-2 font-heading text-2xl font-bold">No reported posts</h3>
              <p className="m-0 text-sm text-[var(--text-secondary)]">
                There are no posts that have been reported by users.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {posts.map((p) => (
                <div
                  key={p.id}
                  className="daylight-card border-l-4 border-l-amber-500 p-6 sm:p-8"
                >
                  <h3 className="mb-1 font-heading text-2xl font-bold">{p.title}</h3>
                  <div className="mb-4 text-xs text-[var(--text-secondary)]">
                    By: {p.author.firstName} {p.author.lastName} (@{p.author.username}) &bull;{" "}
                    {new Date(p.createdAt).toLocaleString()}
                  </div>
                  <div className="mb-5 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-sm text-[var(--text-secondary)]">
                    {p.content.length > 300
                      ? `${p.content.substring(0, 300)}...`
                      : p.content}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={`/community/${p.id}`}
                      className="rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold hover:bg-[var(--bg-elevated)]"
                    >
                      View Full Post
                    </Link>
                    <button
                      type="button"
                      onClick={() => moderatePost(p.id, true)}
                      className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 font-heading text-xs font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => moderatePost(p.id, false)}
                      className="rounded-full border border-red-300 bg-red-50 px-4 py-2 font-heading text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : comments.length === 0 ? (
          <div className="daylight-card p-12 text-center">
            <h3 className="mb-2 font-heading text-2xl font-bold">No reported comments</h3>
            <p className="m-0 text-sm text-[var(--text-secondary)]">
              There are no comments that have been reported by users.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {comments.map((c) => (
              <div
                key={c.id}
                className="daylight-card border-l-4 border-l-amber-500 p-6 sm:p-8"
              >
                <div className="mb-3 text-xs text-[var(--text-secondary)]">
                  On post &ldquo;{c.post.title}&rdquo; &bull; By @{c.author.username}
                </div>
                <div className="mb-5 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-4 text-sm text-[var(--text-secondary)]">
                  {c.text}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => moderateComment(c.postId, c.id, true)}
                    className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 font-heading text-xs font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                  >
                    Approve &amp; Keep
                  </button>
                  <button
                    type="button"
                    onClick={() => moderateComment(c.postId, c.id, false)}
                    className="rounded-full border border-red-300 bg-red-50 px-4 py-2 font-heading text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                  >
                    Reject / Hide
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedPage>
  );
}
