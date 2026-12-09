# MindTrack — Free Daily Emotional Clarity & Mental Wellness App

MindTrack is built with **Next.js 15, TypeScript, Tailwind CSS v4, Drizzle ORM, and PostgreSQL** so you can run it **100% free** locally or deploy it cleanly to free tiers like **Vercel + Supabase**.

---

## 100% Free Stack Overview

- **Frontend & Backend:** Next.js 15 App Router + React 19 + TypeScript (`src/app/`)
- **Database (Zero Config Locally, Supabase-Ready in Cloud):**
  - **Local Default:** Embedded `@electric-sql/pglite` stores PostgreSQL data in `.pgdata/` automatically when `DATABASE_URL` is unset.
  - **Production / Supabase Free Tier:** Set `DATABASE_URL` to your Supabase PostgreSQL URI (`drizzle.config` + `postgres` driver).
- **Zero-Cost Built-In ML (`src/lib/ml/`):**
  - `moodPredictor.ts`: Personalized Ridge Regression + calibrated habit baseline (`sleepHours`, `anxiety`, `physicalActivity`, `socialInteraction`, `screenTimeHours`, `journalSentimentScore`)
  - `forecaster.ts`: Damped Holt linear exponential smoothing for 1, 3, and 7-day mood outlook
  - `insights.ts`: Pearson habit correlations across Sleep, Physical Movement, Social Time, Stress & Anxiety, and Screen Time
  - `sentiment.ts`: Lexicon + negation-aware journal emotion/theme analysis & deterministic crisis signal detection
  - `cbtCoach.ts`: Local topic-aware Cognitive Behavioral Therapy (CBT) coach with thought reframes
- **Optional Free AI Providers (`src/lib/ai.ts`):**
  - Runs offline out-of-the-box via the built-in Grounded CBT Coach.
  - Optionally connect **Google Gemini Free Tier** (`GEMINI_API_KEY`), **Groq Free Tier** (`GROQ_API_KEY`), or **Local Ollama** (`OLLAMA_BASE_URL` / `OLLAMA_MODEL`) for zero-cost multi-turn conversational replies.
- **PDF Wellness Export (`src/lib/pdfExport.ts`):** Generated 100% in the browser using `jspdf`.

---

## Quick Start (Local, Free, Zero External Setup)

```bash
npm install
npm run db:seed
npm run dev
```

Or build and run in production mode:

```bash
npm run build
npm run start
```

Open `http://localhost:3000`.

### Demo Accounts (`db:seed`)
- **Admin (Platform Coordinator & Moderator):** `admin@example.com` / `password123`
- **Member (Regular User):** `alex@example.com` / `password123`

> **Admin Capabilities:** Moderate reported community posts/comments (`/community/moderation`) and add, edit, or remove Support Resources (`/resources`) and Guided Exercises (`/exercises`).  
> **Member Capabilities:** Track mood with 1-tap dashboard check-ins or full logs, write private/shared journals with live reading insights & guided CBT prompts, track goal milestones, practice 4-7-8 / Box / 5-4-3-2-1 calming tools, chat with the Wellness Assistant, participate in Community, and export PDFs.

---

## Free Gmail SMTP Setup (6-Digit OTP Email Verification & Password Reset)

MindTrack uses `nodemailer` over Gmail SMTP (`smtp.gmail.com`, port `465`) completely free:

1. Enable **2-Step Verification** on your Google account.
2. Create an App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) (16 characters).
3. Add these variables to `.env` (locally) and to Vercel/Render Environment Variables (in production):
   ```env
   GMAIL_USER="youraddress@gmail.com"
   GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
   GMAIL_FROM_NAME="MindTrack Wellness"
   ```
4. New sign-ups (`/register`) and password resets (`/forgot-password`) automatically verify emails with 6-digit OTP codes (10-minute expiration, 5-attempt lockout, 45-second resend cooldown).

---

## Free Cloud Deployment (Supabase + Vercel)

1. **Create a free Supabase project** at [supabase.com](https://supabase.com) and copy the PostgreSQL Transaction/Session Pooler connection string.
2. **Copy `.env.example` to `.env`** (or configure Environment Variables on Vercel / Render):
   - `DATABASE_URL="postgresql://..."`
   - `JWT_SECRET="<random-32-byte-hex>"`
   - *(Optional free AI)* `GEMINI_API_KEY`, `GROQ_API_KEY`, or local `OLLAMA_BASE_URL`
3. **Push database schema & seed initial catalog:**
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. **Deploy to Vercel** (free Hobby tier) — set the Root Directory to `mindwell-next` and configure the environment variables above.

---

## Useful Commands

- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
- `npm run lint` — Run ESLint checks (`eslint .`)
- `npm run test` — Run ML & CBT unit tests (`vitest run`)
- `npm run build` — Build production bundle (`next build`)
- `npm run start` — Start production Next.js server
