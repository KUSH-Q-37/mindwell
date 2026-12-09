"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MessageSquare, Plus, Search, ShieldAlert } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";

interface PostSummary {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  author: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
  };
  likes: string[];
  comments: Array<{ id: string }>;
}

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        setPosts(Array.isArray(d) ? d : []);
        setLoading(false);
      });
  }, []);

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags ?? [])));
  const filtered = posts.filter((p) => {
    const tagOk = activeTag === "All" || (p.tags ?? []).includes(activeTag);
    const q = search.trim().toLowerCase();
    const qOk =
      !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);
    return tagOk && qOk;
  });

  const getInitials = (author: PostSummary["author"]) => {
    if (author.firstName && author.lastName) {
      return `${author.firstName[0]}${author.lastName[0]}`.toUpperCase();
    }
    return author.username.substring(0, 2).toUpperCase();
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
          <div>
            <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
              Community
            </h1>
            <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
              Peer reflections, mutual support, and shared coping wins.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user?.isAdmin && (
              <Link
                href="/community/moderation"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2.5 font-heading text-xs font-bold text-amber-800 hover:bg-amber-100"
              >
                <ShieldAlert size={15} />
                Moderation Queue
              </Link>
            )}
            <Link
              href="/community/new"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)] transition hover:opacity-95"
            >
              <Plus size={17} />
              New Post
            </Link>
          </div>
        </div>

        <div className="relative">
          <Search
            size={16}
            className="absolute top-1/2 left-4 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search community posts..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-white/90 py-3 pr-4 pl-11 text-sm outline-none focus:border-[var(--primary-color)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", ...allTags].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`rounded-full border px-4 py-1.5 font-heading text-xs font-semibold transition ${
                activeTag === tag
                  ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                  : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              }`}
            >
              {tag === "All" ? "All Posts" : tag}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-5">
            <div className="daylight-card h-40 animate-pulse" />
            <div className="daylight-card h-40 animate-pulse" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="daylight-card p-12 text-center">
            <h3 className="mb-3 font-heading text-2xl font-bold">No posts found</h3>
            <p className="mb-6 text-sm text-[var(--text-secondary)]">
              {posts.length === 0
                ? "Be the first to share your thoughts with the community!"
                : "No posts match your current filters."}
            </p>
            <Link
              href="/community/new"
              className="inline-flex rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white"
            >
              Create Your First Post
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {filtered.map((post) => {
              const liked = user ? post.likes.includes(user.id) : false;
              const authorLabel =
                post.author.firstName && post.author.lastName
                  ? `${post.author.firstName} ${post.author.lastName}`
                  : post.author.username;

              return (
                <div
                  key={post.id}
                  className="daylight-card daylight-card-hover p-6 transition"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#0d9488] font-heading text-sm font-bold text-white">
                      {getInitials(post.author)}
                    </div>
                    <div>
                      <Link
                        href={`/community/user/${post.author.id}`}
                        className="font-heading text-sm font-bold text-[var(--text-primary)] hover:text-[var(--primary-color)]"
                      >
                        {authorLabel}
                      </Link>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </div>

                  <Link href={`/community/${post.id}`} className="block">
                    <h3 className="mb-2 font-heading text-xl font-bold text-[var(--text-primary)] hover:text-[var(--primary-color)]">
                      {post.title}
                    </h3>
                    <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {post.content}
                    </p>
                  </Link>

                  {post.tags.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      {post.tags.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setActiveTag(t)}
                          className="rounded-full bg-[#eef4ff] px-3 py-1 font-heading text-xs font-medium text-[#1d4ed8] hover:bg-[#dbeafe]"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-5 border-t border-[var(--border-subtle)] pt-3 text-xs font-medium text-[var(--text-secondary)]">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        liked ? "text-[var(--primary-color)]" : ""
                      }`}
                    >
                      <Heart
                        size={14}
                        className={liked ? "fill-[var(--primary-color)]" : ""}
                      />
                      {post.likes.length}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare size={14} />
                      {post.comments.length}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedPage>
  );
}
