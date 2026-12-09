"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard, Rocket, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  FeatureForecastIcon,
  FeatureJournalIcon,
  FeatureMindfulnessIcon,
  FeatureMoodIcon,
  FeaturePrivacyIcon,
  FeatureResourcesIcon,
  HeroWellnessArtwork,
} from "@/components/icons/WellnessIllustrations";

const FEATURES = [
  {
    icon: FeatureMoodIcon,
    badgeBg: "bg-[#e5effe]",
    cardTint: "border-[#bfdbfe]/80 bg-gradient-to-br from-white/95 to-[#eff6ff]/90",
    title: "Mood Tracking",
    desc: "Check in once a day to spot simple patterns in your mood, sleep, energy, and stress.",
  },
  {
    icon: FeatureForecastIcon,
    badgeBg: "bg-[#ede9fe]",
    cardTint: "border-[#c7d2fe]/80 bg-gradient-to-br from-white/95 to-[#eef2ff]/90",
    title: "Mood Forecasts",
    desc: "See simple 1, 3, and 7-day mood predictions based on your own check-in history.",
  },
  {
    icon: FeatureMindfulnessIcon,
    badgeBg: "bg-[#ccfbf1]",
    cardTint: "border-[#99f6e4]/80 bg-gradient-to-br from-white/95 to-[#f0fdfa]/90",
    title: "Mindfulness Exercises",
    desc: "Follow guided meditation and breathing exercises whenever stress builds up.",
  },
  {
    icon: FeatureJournalIcon,
    badgeBg: "bg-[#dbeafe]",
    cardTint: "border-[#bfdbfe]/80 bg-gradient-to-br from-white/95 to-[#eff6ff]/90",
    title: "Mood Journal",
    desc: "Write down your thoughts freely in a private journal and get instant tone and theme insights.",
  },
  {
    icon: FeatureResourcesIcon,
    badgeBg: "bg-[#ccfbf1]",
    cardTint: "border-[#99f6e4]/80 bg-gradient-to-br from-white/95 to-[#f0fdfa]/90",
    title: "Professional Resources",
    desc: "Connect with therapists, counselors, helplines, and support groups in one place.",
  },
  {
    icon: FeaturePrivacyIcon,
    badgeBg: "bg-[#ede9fe]",
    cardTint: "border-[#c7d2fe]/80 bg-gradient-to-br from-white/95 to-[#f5f3ff]/90",
    title: "Privacy & Control",
    desc: "Everything stays private to your account. Export or delete your data anytime.",
  },
];

const STEPS = [
  {
    step: "1",
    badgeClass: "bg-[#dbeafe] text-[#1d4ed8]",
    borderClass: "border-[#bfdbfe]",
    title: "Create Your Account",
    desc: "Sign up in under a minute. Completely free — no card required.",
  },
  {
    step: "2",
    badgeClass: "bg-[#ccfbf1] text-[#0f766e]",
    borderClass: "border-[#99f6e4]",
    title: "Check In Each Day",
    desc: "Rate how you feel and quickly note your sleep, activities, and thoughts.",
  },
  {
    step: "3",
    badgeClass: "bg-[#ede9fe] text-[#4338ca]",
    borderClass: "border-[#c7d2fe]",
    title: "See Clear Insights",
    desc: "Notice what lifts or drains your mood, plus simple outlooks up to 7 days ahead.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div>
      {/* SPLIT HERO */}
      <section className="relative overflow-hidden py-14 md:py-22">
        <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#bfdbfe] bg-white/85 px-4 py-1.5 shadow-xs backdrop-blur-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0d9488]" />
              <span className="font-heading text-xs font-bold tracking-wide text-[#1d4ed8]">
                Your Daily Emotional Clarity Companion
              </span>
            </div>

            <h1 className="font-heading text-4xl leading-[1.1] font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem]">
              Understand your mind,{" "}
              <span className="bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#0d9488] bg-clip-text text-transparent">
                nurture your calm.
              </span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-[var(--text-secondary)] sm:text-xl">
              Track your daily mood, see clear personal insights, practice guided breathing, and find support — all in one bright, calm space.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {user ? (
                <Link
                  href="/dashboard"
                  className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-7 font-heading text-base font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.28)] transition hover:opacity-95"
                >
                  <LayoutDashboard size={18} />
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-7 font-heading text-base font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.28)] transition hover:opacity-95"
                  >
                    <Rocket size={18} />
                    Get Started — Free
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-[52px] items-center rounded-full border border-[var(--border-strong)] bg-white/85 px-7 font-heading text-base font-semibold text-[var(--text-primary)] shadow-xs backdrop-blur-sm transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6">
              <div>
                <span className="block font-heading text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                  10K+
                </span>
                <span className="mt-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Active Users
                </span>
              </div>
              <div>
                <span className="block font-heading text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                  50K+
                </span>
                <span className="mt-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Mood Entries
                </span>
              </div>
              <div>
                <span className="block font-heading text-2xl font-extrabold text-[#0d9488] sm:text-3xl">
                  94%
                </span>
                <span className="mt-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Feel Better
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-xl">
              <div className="absolute -inset-4 -z-10 rounded-full bg-gradient-to-tr from-[#bfdbfe]/50 via-[#99f6e4]/45 to-[#ddd6fe]/50 blur-2xl" />
              <HeroWellnessArtwork className="h-auto w-full drop-shadow-[0_12px_28px_rgba(37,99,235,0.12)]" />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-y border-[var(--border-subtle)] bg-gradient-to-b from-[#e5effe]/70 via-[#e8f5f3]/65 to-[#f1eeff]/70 py-20 backdrop-blur-xs">
        <div className="mx-auto max-w-[1240px] px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="badge-institutional mb-4">Everything You Need</span>
            <h2 className="mb-4 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
              Your Complete Wellness Toolkit
            </h2>
            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Simple, thoughtful tools to help you understand your feelings and build steady daily habits.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className={`group rounded-2xl border p-7 shadow-[0_6px_22px_rgba(30,64,175,0.05)] backdrop-blur-md transition duration-200 hover:shadow-[var(--shadow-glow)] ${f.cardTint}`}
                >
                  <div
                    className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ${f.badgeBg}`}
                  >
                    <Icon />
                  </div>
                  <h3 className="mb-2.5 font-heading text-xl font-bold text-[var(--text-primary)]">
                    {f.title}
                  </h3>
                  <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20">
        <div className="mx-auto max-w-[1240px] px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="mb-3 inline-block rounded-full bg-[#ccfbf1] px-3.5 py-1 font-heading text-xs font-bold tracking-wide text-[#0f766e] uppercase">
              Simple &amp; Effective
            </span>
            <h2 className="mb-4 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
              How MindTrack Works
            </h2>
            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Start in three easy steps and begin noticing helpful patterns within days.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className={`daylight-card p-8 ${s.borderClass}`}
              >
                <span
                  className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-full font-heading text-base font-extrabold ${s.badgeClass}`}
                >
                  {s.step}
                </span>
                <h3 className="mb-2.5 font-heading text-xl font-bold text-[var(--text-primary)]">
                  {s.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-[1100px] overflow-hidden rounded-3xl border border-[#bfdbfe] bg-gradient-to-r from-[#e5effe] via-[#eff6ff] to-[#e6faf6] px-8 py-14 text-center shadow-[var(--shadow-premium)] sm:px-14">
          <h2 className="mb-4 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            Begin Your Journey Today
          </h2>
          <p className="mx-auto mb-8 max-w-[520px] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Take a small, steady step toward understanding and caring for your mental wellbeing.
          </p>
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-8 font-heading text-base font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.28)] transition hover:opacity-95"
            >
              <LayoutDashboard size={18} />
              Open Dashboard
            </Link>
          ) : (
            <Link
              href="/register"
              className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-8 font-heading text-base font-bold text-white shadow-[0_8px_22px_rgba(37,99,235,0.28)] transition hover:opacity-95"
            >
              <UserPlus size={18} />
              Create Free Account
            </Link>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[var(--border-subtle)] bg-[#e5effe]/80 py-9 text-center text-sm text-[var(--text-secondary)]">
        <div className="mx-auto max-w-[1240px] px-6">
          <div className="mb-3 flex justify-center gap-6 font-heading font-semibold">
            <Link href="/privacy-policy" className="hover:text-[var(--primary-color)]">
              Privacy Policy
            </Link>
            <Link href="/login" className="hover:text-[var(--primary-color)]">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-[var(--primary-color)]">
              Register
            </Link>
          </div>
          <p className="font-medium text-[var(--text-primary)]">
            &copy; {new Date().getFullYear()} MindTrack. All rights reserved.
          </p>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
        </div>
      </footer>
    </div>
  );
}
