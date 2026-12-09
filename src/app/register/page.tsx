"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { MindTrackLogoMark } from "@/components/icons/WellnessIllustrations";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });
  const [smtpConfigured, setSmtpConfigured] = useState<boolean | null>(null);
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/auth/otp-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.configured === "boolean") {
          setSmtpConfigured(d.configured);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const validateBasicFields = () => {
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      form.username.trim().length < 3
    ) {
      return "Please enter your name and a username (at least 3 characters).";
    }
    if (!form.email.trim()) {
      return "Please enter a valid email address.";
    }
    if (form.password.length < 6) {
      return "Password must be at least 6 characters";
    }
    if (form.password !== form.confirmPassword) {
      return "Passwords do not match";
    }
    return null;
  };

  const handleSendOtp = async () => {
    setError(null);
    setInfoMsg(null);
    const basicErr = validateBasicFields();
    if (basicErr) {
      setError(basicErr);
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          purpose: "register",
          username: form.username.trim(),
          firstName: form.firstName.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to send verification code.");
      } else {
        setOtpSentTo(form.email.trim().toLowerCase());
        setCooldown(45);
        setInfoMsg(
          `6-digit OTP sent to ${form.email.trim().toLowerCase()} via Gmail SMTP. Check your inbox (and Spam folder).`
        );
      }
    } catch {
      setError("Network error sending verification email.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const basicErr = validateBasicFields();
    if (basicErr) {
      setError(basicErr);
      return;
    }

    if (!/^\d{6}$/.test(form.otp.trim())) {
      setError("Enter the 6-digit verification code sent to your email.");
      return;
    }

    setSubmitting(true);
    const res = await register({
      firstName: form.firstName,
      lastName: form.lastName,
      username: form.username,
      email: form.email,
      password: form.password,
      otp: form.otp.trim(),
    });
    setSubmitting(false);

    if (res.ok) {
      router.push("/dashboard");
    } else {
      setError(res.error || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-12">
      <div className="daylight-card w-full max-w-[540px] border-[#bfdbfe] p-8 shadow-[var(--shadow-premium)] sm:p-10">
        <div className="mb-6 text-center">
          <div className="mb-4 flex justify-center">
            <MindTrackLogoMark className="h-16 w-[72px]" />
          </div>
          <h1 className="mb-1.5 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
            Create Account
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Verify your email via 6-digit OTP to start your wellness journey
          </p>
        </div>

        {smtpConfigured === true && (
          <div className="mb-5 flex items-center justify-center gap-2 rounded-full border border-[#99f6e4] bg-[#f0fdfa] px-4 py-1.5 font-heading text-xs font-semibold text-[#0f766e]">
            <CheckCircle2 size={14} />
            Gmail SMTP Email Verification Active
          </div>
        )}

        {smtpConfigured === false && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <div className="mb-1 flex items-center gap-1.5 font-heading font-bold text-amber-800">
              <AlertCircle size={14} />
              Gmail SMTP Setup Required
            </div>
            Add <code>GMAIL_USER</code> and your 16-character{" "}
            <code>GMAIL_APP_PASSWORD</code> to <code>mindwell-next/.env</code> and
            restart the server so real 6-digit OTP codes can be emailed.
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="mb-5 rounded-xl border border-[#99f6e4] bg-[#f0fdfa] px-4 py-2.5 text-center text-xs font-medium text-[#0f766e]">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="mb-1.5 block font-heading text-xs font-bold">
                First Name <span className="text-red-600">*</span>
              </label>
              <input
                id="firstName"
                required
                placeholder="Enter your first name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="mb-1.5 block font-heading text-xs font-bold">
                Last Name <span className="text-red-600">*</span>
              </label>
              <input
                id="lastName"
                required
                placeholder="Enter your last name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="username" className="mb-1.5 block font-heading text-xs font-bold">
              Username <span className="text-red-600">*</span>
            </label>
            <input
              id="username"
              required
              minLength={3}
              placeholder="Choose a username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block font-heading text-xs font-bold">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => {
                const nextEmail = e.target.value;
                setForm({ ...form, email: nextEmail, otp: "" });
                if (otpSentTo && nextEmail.trim().toLowerCase() !== otpSentTo) {
                  setOtpSentTo(null);
                  setInfoMsg(null);
                }
              }}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="mb-1.5 block font-heading text-xs font-bold">
                Password <span className="text-red-600">*</span>
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block font-heading text-xs font-bold">
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
              />
            </div>
          </div>

          {/* Gmail Email OTP Verification Block */}
          <div className="rounded-2xl border border-[#bfdbfe] bg-[#f4f8ff] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="otp"
                className="inline-flex items-center gap-1.5 font-heading text-xs font-bold text-[var(--text-primary)]"
              >
                <Mail size={14} className="text-[var(--primary-color)]" />
                Email Verification OTP (6 digits) <span className="text-red-600">*</span>
              </label>
              <button
                type="button"
                disabled={sendingOtp || cooldown > 0}
                onClick={handleSendOtp}
                className="rounded-full border border-[#bfdbfe] bg-white px-3.5 py-1 font-heading text-xs font-bold text-[#1d4ed8] hover:bg-[#eef4ff] disabled:opacity-50"
              >
                {sendingOtp
                  ? "Sending..."
                  : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : otpSentTo
                  ? "Resend OTP"
                  : "Send OTP Code"}
              </button>
            </div>

            <input
              id="otp"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              value={form.otp}
              onChange={(e) =>
                setForm({ ...form, otp: e.target.value.replace(/\D/g, "").slice(0, 6) })
              }
              placeholder="Enter 6-digit code from your email"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-white px-4 py-2.5 text-center font-heading text-base font-bold tracking-[0.35em] outline-none focus:border-[var(--primary-color)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition hover:opacity-95 disabled:opacity-50"
          >
            {submitting ? "Verifying & Creating Account..." : "Verify Email & Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-heading font-semibold text-[var(--primary-color)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
