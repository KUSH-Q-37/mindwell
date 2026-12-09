"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit, Flag, Heart, MessageSquare, Trash2 } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";

interface PostComment {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  author: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
  };
}

interface PostDetail {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  likes: string[];
  comments: PostComment[];
  createdAt: string;
  author: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
  };
}

export default function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [post, setPost] = useState<PostDetail | null>(null);
  const [commentText, setCommentText] = useState("");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setPost(d);
        setLoading(false);
      });
  }, [id]);

  const toggleLike = async () => {
    if (!post) return;
    const res = await fetch(`/api/posts/${id}/like`, { method: "PUT" });
    if (res.ok) {
      const data = await res.json();
      setPost({ ...post, likes: data.likes });
    }
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    const res = await fetch(`/api/posts/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: commentText }),
    });
    if (res.ok) {
      const data = await res.json();
      setPost({ ...post, comments: data.comments });
      setCommentText("");
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!post) return;
    const res = await fetch(`/api/posts/${id}/comments/${commentId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setPost({ ...post, comments: data.comments });
    }
  };

  const reportPost = async () => {
    const res = await fetch(`/api/posts/${id}/report`, { method: "PUT" });
    if (res.ok) setStatusNotice("Post flagged for moderator review.");
  };

  const reportComment = async (commentId: string) => {
    const res = await fetch(`/api/posts/${id}/comments/${commentId}`, {
      method: "PUT",
    });
    if (res.ok) setStatusNotice("Comment flagged for moderator review.");
  };

  const deletePost = async () => {
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/community");
  };

  const getInitials = (u: { firstName: string; lastName: string; username: string }) => {
    if (u.firstName && u.lastName) return `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();
    return u.username.substring(0, 2).toUpperCase();
  };

  const isAuthor = Boolean(user && post && post.userId === user.id);
  const canDeletePost = Boolean(isAuthor || user?.isAdmin);
  const hasLiked = Boolean(user && post?.likes.includes(user.id));

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-64 animate-pulse" />
        ) : !post ? (
          <div className="daylight-card p-8 text-center">Post not found.</div>
        ) : (
          <>
            {statusNotice && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                {statusNotice}
              </div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-8">
              <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-5xl">
                {post.title}
              </h1>
              <div className="flex gap-3">
                {isAuthor && (
                  <Link
                    href={`/community/${id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
                  >
                    <Edit size={15} />
                    Edit
                  </Link>
                )}
                {canDeletePost && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 font-heading text-sm font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                )}
                {!isAuthor && (
                  <button
                    type="button"
                    onClick={reportPost}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 font-heading text-sm font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    <Flag size={15} />
                    Report
                  </button>
                )}
              </div>
            </div>

            <div className="daylight-card space-y-6 p-6 sm:p-10">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#0d9488] font-heading text-base font-bold text-white">
                  {getInitials(post.author)}
                </div>
                <div>
                  <Link
                    href={`/community/user/${post.author.id}`}
                    className="font-heading text-sm font-bold text-[var(--text-primary)] hover:text-[var(--primary-color)]"
                  >
                    {post.author.firstName} {post.author.lastName}
                  </Link>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {new Date(post.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="whitespace-pre-line text-base leading-[1.7] text-[var(--text-primary)]">
                {post.content}
              </div>

              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[#eef4ff] px-3 py-1 font-heading text-xs font-medium text-[#1d4ed8]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-4 border-b border-[var(--border-subtle)] pb-5">
                <button
                  type="button"
                  onClick={toggleLike}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-heading text-sm font-semibold transition hover:bg-[var(--bg-elevated)] ${
                    hasLiked
                      ? "text-[var(--primary-color)]"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  <Heart
                    size={17}
                    className={hasLiked ? "fill-[var(--primary-color)]" : ""}
                  />
                  {post.likes.length} {post.likes.length === 1 ? "Like" : "Likes"}
                </button>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 font-heading text-sm text-[var(--text-secondary)]">
                  <MessageSquare size={17} />
                  {post.comments.length}{" "}
                  {post.comments.length === 1 ? "Comment" : "Comments"}
                </span>
              </div>

              {/* Comments Section */}
              <div className="space-y-5 pt-2">
                <h3 className="font-heading text-2xl font-bold">Comments</h3>

                <form onSubmit={addComment} className="space-y-3">
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-3.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                      className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-5 py-2 font-heading text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                    >
                      Post Comment
                    </button>
                  </div>
                </form>

                {post.comments.length === 0 ? (
                  <p className="text-center text-sm text-[var(--text-secondary)]">
                    No comments yet. Be the first to comment!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {post.comments.map((c) => (
                      <div key={c.id} className="rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-5">
                        <div className="mb-2 flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#0d9488] font-heading text-xs font-bold text-white">
                            {getInitials(c.author)}
                          </div>
                          <div>
                            <div className="font-heading text-xs font-bold">
                              {c.author.firstName} {c.author.lastName}
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)]">
                              {new Date(c.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <p className="m-0 text-sm text-[var(--text-primary)]">{c.text}</p>
                        <div className="mt-2 flex justify-end gap-4 text-xs">
                          {(user?.id === c.userId || isAuthor || user?.isAdmin) && (
                            <button
                              type="button"
                              onClick={() => deleteComment(c.id)}
                              className="font-semibold text-red-700 hover:underline"
                            >
                              Delete
                            </button>
                          )}
                          {user && user.id !== c.userId && (
                            <button
                              type="button"
                              onClick={() => reportComment(c.id)}
                              className="text-[var(--text-secondary)] hover:text-[var(--primary-color)]"
                            >
                              Report
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {confirmDelete && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                  <h4 className="mb-2 font-heading text-lg font-bold text-red-700">
                    Are you sure you want to delete this post?
                  </h4>
                  <p className="mb-4 text-xs text-[var(--text-secondary)]">
                    This action cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={deletePost}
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
                href="/community"
                className="inline-flex rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold hover:bg-[var(--bg-elevated)]"
              >
                Back to Community
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedPage>
  );
}
