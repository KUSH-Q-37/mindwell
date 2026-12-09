"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download } from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const router = useRouter();
  const { user, stats, refreshUser, logout } = useAuth();

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    bio: "",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [passMsg, setPassMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        bio: user.bio,
      });
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    if (!res.ok) {
      setProfileMsg({ type: "err", text: data.error || "Failed to update profile." });
      return;
    }
    await refreshUser();
    setProfileMsg({ type: "ok", text: "Profile updated successfully" });
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPassMsg({ type: "err", text: "Passwords do not match" });
      return;
    }

    const res = await fetch("/api/auth/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPassMsg({ type: "err", text: data.error || "Failed to update password." });
      return;
    }
    setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPassMsg({ type: "ok", text: "Password updated successfully" });
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/auth/me", { method: "DELETE" });
    if (res.ok) {
      await logout();
      router.push("/");
    }
  };

  return (
    <ProtectedPage>
      <div className="space-y-8">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
          <div>
            <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
              Profile Settings
            </h1>
            <p className="mt-2 text-base text-[var(--text-secondary)] sm:text-lg">
              Manage your account settings and preferences.
            </p>
          </div>
          <a
            href="/api/auth/export"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)]"
          >
            <Download size={16} />
            Export My Data (JSON)
          </a>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_2fr]">
          {/* Sidebar Column */}
          <div className="flex flex-col gap-7">
            <div className="daylight-card p-8 text-center">
              <div className="mx-auto mb-5 flex h-[132px] w-[132px] items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] via-[#4f46e5] to-[#0d9488] font-heading text-4xl font-extrabold text-white shadow-md">
                {(user?.firstName?.[0] || "") +
                  (user?.lastName?.[0] || user?.username?.[0] || "")}
              </div>
              <h2 className="mb-1 font-heading text-2xl font-bold">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="mb-5 text-sm text-[var(--text-secondary)]">{user?.email}</p>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
                className="rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 font-heading text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                Logout
              </button>
            </div>

            {stats && (
              <div className="daylight-card p-6">
                <h3 className="mb-5 border-b border-[var(--border-subtle)] pb-3 font-heading text-xl font-bold">
                  Your Stats
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-center">
                    <div className="mb-1 font-heading text-3xl font-extrabold text-[var(--primary-color)]">
                      {stats.moodEntries}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">Mood Entries</div>
                  </div>
                  <div className="rounded-xl border border-[#99f6e4] bg-[#f0fdfa] p-4 text-center">
                    <div className="mb-1 font-heading text-3xl font-extrabold text-[#0d9488]">
                      {stats.averageMood}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">Average Mood</div>
                  </div>
                  <div className="rounded-xl border border-[#c7d2fe] bg-[#f5f3ff] p-4 text-center">
                    <div className="mb-1 font-heading text-3xl font-extrabold text-[#4f46e5]">
                      {stats.exercisesCompleted}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">
                      Exercises Completed
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-center">
                    <div className="mb-1 font-heading text-3xl font-extrabold text-[var(--primary-color)]">
                      {stats.daysTracked}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">Days Tracked</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Column */}
          <div className="flex flex-col gap-7">
            <form onSubmit={handleProfileSave} className="daylight-card space-y-5 p-6 sm:p-8">
              <h3 className="border-b border-[var(--border-subtle)] pb-3 font-heading text-xl font-bold">
                Personal Information
              </h3>

              {profileMsg && (
                <div
                  className={`rounded-xl border p-3 text-sm font-medium ${
                    profileMsg.type === "ok"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {profileMsg.text}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-heading text-xs font-bold">First Name</label>
                  <input
                    required
                    value={profile.firstName}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-heading text-xs font-bold">Last Name</label>
                  <input
                    required
                    value={profile.lastName}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="font-heading text-xs font-bold">Email</label>
                  {user?.emailVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-heading text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 size={11} />
                      Verified
                    </span>
                  )}
                </div>
                <input
                  required
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">Username</label>
                <input
                  required
                  value={profile.username}
                  onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">Bio</label>
                <textarea
                  rows={2}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] p-3 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95"
              >
                Save Changes
              </button>
            </form>

            <form onSubmit={handlePasswordSave} className="daylight-card space-y-5 p-6 sm:p-8">
              <h3 className="border-b border-[var(--border-subtle)] pb-3 font-heading text-xl font-bold">
                Change Password
              </h3>

              {passMsg && (
                <div
                  className={`rounded-xl border p-3 text-sm font-medium ${
                    passMsg.type === "ok"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {passMsg.text}
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">Current Password</label>
                <input
                  required
                  type="password"
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, currentPassword: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">New Password</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
                <span className="mt-1 block text-xs text-[var(--text-secondary)]">
                  Password must be at least 6 characters
                </span>
              </div>

              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold">
                  Confirm New Password
                </label>
                <input
                  required
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, confirmPassword: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95"
              >
                Update Password
              </button>

              {/* Danger Zone */}
              <div className="mt-8 rounded-2xl border border-red-200 bg-red-50/70 p-5">
                <h4 className="mb-2 font-heading text-lg font-bold text-red-700">
                  Delete Account
                </h4>
                <p className="mb-4 text-xs text-[var(--text-secondary)]">
                  Once you delete your account, there is no going back. Please be certain.
                </p>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="rounded-full border border-red-300 bg-white px-4 py-2 font-heading text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                  >
                    Delete Account
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="rounded-full bg-red-600 px-4 py-2 font-heading text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Yes, Permanently Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </ProtectedPage>
  );
}
