"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MessageSquare } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";

interface PublicMember {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  bio: string;
}

interface MemberPost {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
}

export default function MemberProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const [member, setMember] = useState<PublicMember | null>(null);
  const [posts, setPosts] = useState<MemberPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setMember(d.user);
          setPosts(d.posts ?? []);
        }
        setLoading(false);
      });
  }, [userId]);

  return (
    <ProtectedPage>
      <div className="space-y-8">
        {loading ? (
          <div className="daylight-card h-48 animate-pulse" />
        ) : !member ? (
          <div className="daylight-card p-8 text-center">User not found.</div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-6 border-b border-[var(--border-subtle)] pb-8 text-center md:flex-row md:text-left">
              <div className="flex h-[110px] w-[110px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] via-[#4f46e5] to-[#0d9488] font-heading text-4xl font-extrabold text-white shadow-md">
                {(member.firstName?.[0] || "") +
                  (member.lastName?.[0] || member.username[0])}
              </div>
              <div>
                <h1 className="m-0 font-heading text-3xl font-extrabold sm:text-4xl">
                  {member.firstName} {member.lastName}
                </h1>
                <div className="mt-1 font-heading text-sm font-medium text-[var(--text-secondary)]">
                  @{member.username}
                </div>
                {member.bio && (
                  <p className="mt-2 max-w-xl text-sm text-[var(--text-primary)]">
                    {member.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="daylight-card border-[#bfdbfe] bg-[#eff6ff]/90 p-6 text-center">
                <div className="font-heading text-4xl font-extrabold text-[var(--primary-color)]">
                  {posts.length}
                </div>
                <div className="mt-1 font-heading text-xs font-semibold text-[var(--text-secondary)]">Posts</div>
              </div>
              <div className="daylight-card border-[#99f6e4] bg-[#f0fdfa]/90 p-6 text-center">
                <div className="font-heading text-4xl font-extrabold text-[#0d9488]">
                  {posts.reduce((s, p) => s + p.likesCount, 0)}
                </div>
                <div className="mt-1 font-heading text-xs font-semibold text-[var(--text-secondary)]">
                  Likes Received
                </div>
              </div>
              <div className="daylight-card border-[#c7d2fe] bg-[#f5f3ff]/90 p-6 text-center">
                <div className="font-heading text-4xl font-extrabold text-[#4f46e5]">
                  {posts.reduce((s, p) => s + p.commentsCount, 0)}
                </div>
                <div className="mt-1 font-heading text-xs font-semibold text-[var(--text-secondary)]">
                  Comments Received
                </div>
              </div>
            </div>

            <div className="border-b border-[var(--border-subtle)]">
              <span className="inline-block border-b-[3px] border-[var(--primary-color)] px-6 py-3 font-heading text-sm font-bold text-[var(--primary-color)]">
                Posts
              </span>
            </div>

            {posts.length === 0 ? (
              <div className="daylight-card p-10 text-center">
                <h3 className="mb-2 font-heading text-2xl font-bold">No posts yet</h3>
                <p className="m-0 text-sm text-[var(--text-secondary)]">
                  This user hasn&apos;t created any posts yet.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {posts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/community/${p.id}`}
                    className="daylight-card daylight-card-hover block p-6 transition"
                  >
                    <h3 className="mb-2 font-heading text-xl font-bold">{p.title}</h3>
                    <p className="mb-4 line-clamp-3 text-sm text-[var(--text-secondary)]">
                      {p.content}
                    </p>
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <div className="flex gap-4">
                        <span className="inline-flex items-center gap-1">
                          <Heart size={13} /> {p.likesCount}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare size={13} /> {p.commentsCount}
                        </span>
                      </div>
                      <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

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
