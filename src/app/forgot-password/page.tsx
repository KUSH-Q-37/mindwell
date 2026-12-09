"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Mail } from "lucide-react";
import { MindTrackLogoMark } from "@/components/icons/WellnessIllustrations";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [smtpConfigured, setSmtpConfigured] = useState<boolean | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/otp-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.configured === "boolean") setSmtpConfigured(d.configured);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const sendResetOtp = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError("Enter your registered email address first.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          purpose: "reset-password",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to send reset code.");
      } else {
        setOtpSent(true);
        setCooldown(45);
        setInfo(
          data.message ||
            "If an account exists for that email, a 6-digit code was sent."
        );
      }
    } catch {
      setError("Network error while sending reset code.");
    } finally {
      setSending(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
      } else {
        router.push("/login?reset=1");
      }
    } catch {
      setError("Network error resetting password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-12">
      <div className="daylight-card w-full max-w-[460px] border-[#bfdbfe] p-8 shadow-[var(--shadow-premium)] sm:p-10">
        <div className="mb-6 text-center">
          <div className="mb-4 flex justify-center">
            <MindTrackLogoMark className="h-16 w-[72px]" />
          </div>
          <h1 className="mb-1.5 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
            Reset Password
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Verify with a 6-digit Gmail OTP code to set a new password
          </p>
        </div>

        {smtpConfigured === false && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <div className="mb-1 flex items-center gap-1.5 font-heading font-bold text-amber-800">
              <AlertCircle size={14} />
              Gmail SMTP Setup Required
            </div>
            Add <code>GMAIL_USER</code> and <code>GMAIL_APP_PASSWORD</code> to{" "}
            <code>mindwell-next/.env</code> and restart the server to send reset codes.
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-xl border border-[#99f6e4] bg-[#f0fdfa] px-4 py-2.5 text-center text-xs font-medium text-[#0f766e]">
            {info}
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label htmlFor="resetEmail" className="mb-1.5 block font-heading text-xs font-bold">
              Email <span className="text-red-600">*</span>
            </label>
            <div className="flex gap-2">
              <input
                id="resetEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
              <button
                type="button"
                disabled={sending || cooldown > 0}
                onClick={sendResetOtp}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#bfdbfe] bg-white px-3.5 py-2 font-heading text-xs font-bold text-[#1d4ed8] hover:bg-[#eef4ff] disabled:opacity-50"
              >
                <Mail size={13} />
                {sending ? "Sending..." : cooldown > 0 ? `${cooldown}s` : otpSent ? "Resend" : "Send OTP"}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="resetOtp" className="mb-1.5 block font-heading text-xs font-bold">
              6-Digit Code <span className="text-red-600">*</span>
            </label>
            <input
              id="resetOtp"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-center font-heading text-base font-bold tracking-[0.35em] outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="newPass" className="mb-1.5 block font-heading text-xs font-bold">
              New Password <span className="text-red-600">*</span>
            </label>
            <input
              id="newPass"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="confirmNewPass" className="mb-1.5 block font-heading text-xs font-bold">
              Confirm New Password <span className="text-red-600">*</span>
            </label>
            <input
              id="confirmNewPass"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition hover:opacity-95 disabled:opacity-50"
          >
            {saving ? "Updating..." : "Verify & Reset Password"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-heading font-semibold text-[var(--primary-color)] hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
