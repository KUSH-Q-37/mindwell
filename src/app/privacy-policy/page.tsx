import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-6 py-12">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <h1 className="font-heading text-4xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
          Privacy Policy
        </h1>
        <Link
          href="/"
          className="rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          Back Home
        </Link>
      </div>

      <div className="daylight-card space-y-9 p-8 text-sm leading-relaxed text-[var(--text-secondary)] sm:p-12">
        <section>
          <h2 className="mb-3 font-heading text-2xl font-bold text-[var(--primary-color)]">
            Introduction
          </h2>
          <p className="mb-3">
            Welcome to MindTrack, your Mental Health Tracking Application. We are committed to protecting your privacy and ensuring the security of your personal information.
          </p>
          <p>
            By accessing or using our application, you acknowledge that you have read and understood the terms outlined in this Privacy Policy.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-2xl font-bold text-[var(--primary-color)]">
            Information We Collect
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong className="text-[var(--text-primary)]">Account Protection:</strong> Passwords are encrypted, and your login session stays safely protected in your browser.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Your Entries:</strong> Your mood logs, journal entries, goals, and completed exercises stay private inside your personal account.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Automatic Mood &amp; Journal Insights:</strong> Forecasts, habit patterns, and writing insights are calculated inside the app without selling or sharing your writing with advertisers.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-2xl font-bold text-[var(--primary-color)]">
            Your Data Rights
          </h2>
          <p>
            You retain full control of your records. From{" "}
            <Link href="/profile" className="font-semibold text-[var(--primary-color)] underline">
              Profile Settings
            </Link>
            , you may export your entire history, edit your account details, or permanently delete your account and all saved entries at any time.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-2xl font-bold text-[var(--primary-color)]">
            Educational Purpose &amp; Emergency Notice
          </h2>
          <p>
            MindTrack is designed for self-reflection and educational wellness tracking. It is not a substitute for professional medical diagnosis, therapy, or emergency care. In a crisis, call or text <strong className="text-[var(--text-primary)]">988</strong> or text <strong className="text-[var(--text-primary)]">HOME to 741741</strong>.
          </p>
        </section>

        <div className="border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
          Last Updated:{" "}
          {new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>
    </div>
  );
}
