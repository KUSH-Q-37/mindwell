"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { MindTrackLogoMark } from "@/components/icons/WellnessIllustrations";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const passwordResetOk = searchParams.get("reset") === "1";

  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await login(email, password);
    setSubmitting(false);

    if (res.ok) {
      router.push("/dashboard");
    } else {
      setError(res.error || "Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-12">
      <div className="daylight-card w-full max-w-[460px] border-[#bfdbfe] p-8 shadow-[var(--shadow-premium)] sm:p-10">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <MindTrackLogoMark className="h-16 w-[72px]" />
          </div>
          <h1 className="mb-1.5 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
            Welcome Back
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Sign in to continue to MindTrack
          </p>
        </div>

        {passwordResetOk && (
          <div className="mb-5 rounded-xl border border-[#99f6e4] bg-[#f0fdfa] px-4 py-2.5 text-center text-xs font-medium text-[#0f766e]">
            Password updated successfully. Sign in with your new password.
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block font-heading text-xs font-bold text-[var(--text-primary)]"
            >
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-3 text-sm outline-none transition focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="password"
                className="font-heading text-xs font-bold text-[var(--text-primary)]"
              >
                Password <span className="text-red-600">*</span>
              </label>
              <Link
                href="/forgot-password"
                className="font-heading text-xs font-semibold text-[var(--primary-color)] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-3 text-sm outline-none transition focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition hover:opacity-95 disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-heading font-semibold text-[var(--primary-color)] hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginFormContent />
    </Suspense>
  );
}
