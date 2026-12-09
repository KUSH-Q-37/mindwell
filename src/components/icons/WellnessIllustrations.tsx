import React from "react";
import Image from "next/image";

export function MindTrackLogoMark({ className = "h-10 w-11" }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      <Image
        src="/logo.png"
        alt="MindTrack Logo"
        width={263}
        height={237}
        priority
        className="h-full w-full rounded-full object-contain"
      />
    </span>
  );
}

export function HeroWellnessArtwork({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 600 500"
      className={className}
      role="img"
      aria-label="Serene lotus, calm waves, and balanced mood orbs illustration"
    >
      <defs>
        <linearGradient id="mtBgOrb" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="50%" stopColor="#d1fae5" />
          <stop offset="100%" stopColor="#ede9fe" />
        </linearGradient>
        <linearGradient id="mtWave1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#34d399" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="mtWave2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="mtLotusCenter" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="mtLotusLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id="mtLotusRight" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <radialGradient id="mtOrbBlue" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#2563eb" />
        </radialGradient>
        <radialGradient id="mtOrbMint" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="100%" stopColor="#059669" />
        </radialGradient>
        <radialGradient id="mtOrbLav" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ddd6fe" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
      </defs>

      <circle cx="300" cy="250" r="210" fill="url(#mtBgOrb)" />
      <circle cx="300" cy="250" r="175" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.85" />

      <path
        d="M80 310 Q 190 265, 300 310 T 520 310 L 520 390 Q 410 420, 300 390 T 80 390 Z"
        fill="url(#mtWave1)"
      />
      <path
        d="M95 340 Q 200 300, 300 340 T 505 340 L 505 405 Q 400 430, 300 405 T 95 405 Z"
        fill="url(#mtWave2)"
      />

      <g transform="translate(300, 275)">
        <path d="M0 15 C-65 -5, -105 -55, -80 -95 C-45 -80, -15 -35, 0 15 Z" fill="#a7f3d0" opacity="0.9" />
        <path d="M0 15 C65 -5, 105 -55, 80 -95 C45 -80, 15 -35, 0 15 Z" fill="#ddd6fe" opacity="0.9" />
        <path d="M0 20 C-45 -10, -70 -85, -38 -120 C-10 -95, -5 -30, 0 20 Z" fill="url(#mtLotusLeft)" />
        <path d="M0 20 C45 -10, 70 -85, 38 -120 C10 -95, 5 -30, 0 20 Z" fill="url(#mtLotusRight)" />
        <path d="M0 25 C-32 -25, -32 -105, 0 -145 C32 -105, 32 -25, 0 25 Z" fill="url(#mtLotusCenter)" />
      </g>

      <circle cx="155" cy="180" r="24" fill="url(#mtOrbBlue)" opacity="0.92" />
      <circle cx="155" cy="180" r="32" fill="none" stroke="#60a5fa" strokeWidth="2" opacity="0.65" />

      <circle cx="445" cy="165" r="20" fill="url(#mtOrbMint)" opacity="0.92" />
      <circle cx="445" cy="165" r="28" fill="none" stroke="#34d399" strokeWidth="2" opacity="0.65" />

      <circle cx="420" cy="285" r="16" fill="url(#mtOrbLav)" opacity="0.92" />

      <g fill="#2563eb" opacity="0.85">
        <path d="M210 105 L214 117 L226 121 L214 125 L210 137 L206 125 L194 121 L206 117 Z" />
      </g>
      <g fill="#10b981" opacity="0.85">
        <path d="M390 100 L393 109 L402 112 L393 115 L390 124 L387 115 L378 112 L387 109 Z" />
      </g>
      <g fill="#7c3aed" opacity="0.85">
        <path d="M135 265 L138 273 L146 276 L138 279 L135 287 L132 279 L124 276 L132 273 Z" />
      </g>

      <circle cx="250" cy="90" r="4.5" fill="#60a5fa" />
      <circle cx="355" cy="85" r="4" fill="#a78bfa" />
      <circle cx="470" cy="235" r="5" fill="#34d399" />
    </svg>
  );
}

export function FeatureMoodIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#bfdbfe" fillOpacity="0.65" stroke="#2563eb" strokeWidth="1.8" />
      <path d="M8.5 14.2c.9 1.4 2.1 2 3.5 2s2.6-.6 3.5-2" stroke="#2563eb" strokeLinecap="round" strokeWidth="1.8" />
      <circle cx="9.2" cy="10" r="1.2" fill="#2563eb" />
      <circle cx="14.8" cy="10" r="1.2" fill="#2563eb" />
    </svg>
  );
}

export function FeatureForecastIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 16l5-5 4 3 7-7" stroke="#4f46e5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.1" />
      <circle cx="20" cy="7" r="2.4" fill="#c7d2fe" stroke="#4f46e5" strokeWidth="1.6" />
      <path d="M4 20h16" stroke="#818cf8" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

export function FeatureMindfulnessIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="#99f6e4" fillOpacity="0.7" stroke="#0d9488" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.8" fill="#ffffff" stroke="#0d9488" strokeWidth="1.6" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2" stroke="#14b8a6" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  );
}

export function FeatureJournalIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="4" width="14" height="16" rx="2.5" fill="#bfdbfe" fillOpacity="0.55" stroke="#2563eb" strokeWidth="1.8" />
      <path d="M9 9h6M9 13h6M9 17h4" stroke="#2563eb" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

export function FeatureResourcesIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v16H6.5A2.5 2.5 0 0 1 4 17.5v-11Z" fill="#99f6e4" fillOpacity="0.7" stroke="#0d9488" strokeWidth="1.8" />
      <path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H12v16h5.5a2.5 2.5 0 0 0 2.5-2.5v-11Z" fill="#ffffff" stroke="#0d9488" strokeWidth="1.8" />
    </svg>
  );
}

export function FeaturePrivacyIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l7 3v5.5c0 4.5-3 8.2-7 9.5-4-1.3-7-5-7-9.5V6l7-3Z" fill="#ddd6fe" fillOpacity="0.75" stroke="#6366f1" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M9.5 12.2l1.8 1.8 3.5-3.8" stroke="#4f46e5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function MetricStreakIcon() {
  return (
    <svg className="h-7 w-7" fill="none" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#bfdbfe" fillOpacity="0.55" />
      <path d="M16 6C16 6 22 11.5 22 17C22 20.3137 19.3137 23 16 23C12.6863 23 10 20.3137 10 17C10 13.5 12.5 10.5 13.5 9.5C13.5 12 15 13 15 13C15 10 16 6 16 6Z" fill="#2563eb" />
    </svg>
  );
}

export function MetricMoodIcon() {
  return (
    <svg className="h-7 w-7" fill="none" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#99f6e4" fillOpacity="0.65" />
      <circle cx="12" cy="14" r="1.6" fill="#0d9488" />
      <circle cx="20" cy="14" r="1.6" fill="#0d9488" />
      <path d="M11.5 18.5C12.5 20.5 14.2 21.5 16 21.5C17.8 21.5 19.5 20.5 20.5 18.5" stroke="#0d9488" strokeLinecap="round" strokeWidth="2.2" />
    </svg>
  );
}

export function MetricGoalsIcon() {
  return (
    <svg className="h-7 w-7" fill="none" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#ddd6fe" fillOpacity="0.7" />
      <circle cx="16" cy="16" r="7" stroke="#4f46e5" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="3" fill="#4f46e5" />
    </svg>
  );
}

export function MetricClockIcon() {
  return (
    <svg className="h-7 w-7" fill="none" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#bae6fd" fillOpacity="0.65" />
      <path d="M16 9V16L20.5 18.5" stroke="#0284c7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
    </svg>
  );
}
