"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { ProtectedPage } from "@/components/layout/ProtectedPage";

interface ChatTurn {
  text: string;
  isUser: boolean;
  crisisAlert?: boolean;
  provider?: string;
  reframePrompt?: string | null;
  followUpPrompts?: string[];
  matchedResources?: Array<{
    id: string;
    title: string;
    category: string;
    phone?: string | null;
  }>;
  suggestedExercise?: {
    id: string;
    title: string;
    duration: number;
    category: string;
  } | null;
}

const STARTER_PROMPTS = [
  "I feel overwhelmed and need help slowing down",
  "I have trouble sleeping when my mind races",
  "I'm procrastinating and stressed about deadlines",
  "Help me practice a gentler thought reframe",
  "Celebrate a small win with me today",
];

const PROVIDER_LABELS: Record<string, string> = {
  "gemini-free": "Gemini Free",
  "groq-free": "Groq Free",
  "ollama-local": "Local Ollama",
  "grounded-cbt": "Built-in CBT Coach",
};

const INITIAL_TURN: ChatTurn = {
  text: "Hello! I'm your wellness assistant. Share whatever is on your mind, or tap a topic below to practice calming exercises, gentle thought reframing, or step-by-step resets.",
  isUser: false,
  provider: "grounded-cbt",
  followUpPrompts: STARTER_PROMPTS.slice(0, 3),
};

export default function AIChatPage() {
  const [messages, setMessages] = useState<ChatTurn[]>([INITIAL_TURN]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const history = messages
      .filter((_, i) => i > 0)
      .slice(-6)
      .map((m) => ({
        role: (m.isUser ? "user" : "assistant") as "user" | "assistant",
        text: m.text,
      }));

    setInput("");
    setMessages((prev) => [...prev, { text: trimmed, isUser: true }]);
    setSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { text: data.error || "Unable to reach assistant right now.", isUser: false },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            text: data.message,
            isUser: false,
            crisisAlert: Boolean(data.crisisAlert),
            provider: data.provider,
            reframePrompt: data.reframePrompt,
            followUpPrompts: Array.isArray(data.followUpPrompts) ? data.followUpPrompts : [],
            matchedResources: data.matchedResources,
            suggestedExercise: data.suggestedExercise,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { text: "Sorry, something went wrong. Please try again.", isUser: false },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessage(input);
  };

  const handleReset = () => {
    if (sending) return;
    setMessages([INITIAL_TURN]);
    setInput("");
  };

  return (
    <ProtectedPage>
      <div className="space-y-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-7 sm:flex-row sm:items-end">
          <div>
            <h1 className="m-0 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
              Wellness Assistant
            </h1>
            <p className="mt-2 text-base text-[var(--text-secondary)]">
              Private, judgment-free reflection and CBT coaching powered by your free MindTrack engine.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            disabled={sending || messages.length <= 1}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 font-heading text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-45"
          >
            <RotateCcw size={14} />
            New Conversation
          </button>
        </div>

        {/* Starter Topic Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
            Quick Topics:
          </span>
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => sendMessage(prompt)}
              className="rounded-full border border-[#bfdbfe] bg-white/90 px-3.5 py-1.5 font-heading text-xs font-semibold text-[#1d4ed8] hover:border-[var(--primary-color)] hover:bg-[#eef4ff] disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="daylight-card flex h-[600px] flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                    m.isUser
                      ? "bg-gradient-to-r from-[#2563eb] to-[#4f46e5] text-white shadow-xs"
                      : m.crisisAlert
                      ? "border border-amber-300 bg-amber-50 text-amber-950"
                      : "border border-[var(--border-subtle)] bg-[#f4f8ff] text-[var(--text-primary)]"
                  }`}
                >
                  {m.crisisAlert && (
                    <div className="mb-2 flex items-center gap-1.5 font-heading text-xs font-bold text-amber-800">
                      <AlertTriangle size={14} /> Immediate Support (Available 24/7)
                    </div>
                  )}
                  {!m.isUser && !m.crisisAlert && m.provider && (
                    <div className="mb-1.5 font-heading text-[10px] font-bold tracking-wide text-[var(--primary-color)] uppercase">
                      {PROVIDER_LABELS[m.provider] ?? "Wellness Coach"}
                    </div>
                  )}
                  {m.text}
                </div>

                {!m.isUser && m.reframePrompt && (
                  <div className="mt-2.5 max-w-[82%] rounded-2xl border border-[#99f6e4] bg-[#f0fdfa] p-3.5 text-xs">
                    <div className="mb-1 flex items-center gap-1.5 font-heading font-bold text-[#0f766e]">
                      <Lightbulb size={14} />
                      Gentle Thought Reframe
                    </div>
                    <p className="m-0 text-[var(--text-primary)]">{m.reframePrompt}</p>
                    <Link
                      href={`/journal/new?prompt=${encodeURIComponent(m.reframePrompt)}`}
                      className="mt-2 inline-flex items-center gap-1 font-heading font-semibold text-[#0d9488] hover:underline"
                    >
                      <BookOpen size={12} />
                      Reflect on this in my journal
                    </Link>
                  </div>
                )}

                {!m.isUser &&
                  (m.suggestedExercise ||
                    (m.matchedResources && m.matchedResources.length > 0)) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.suggestedExercise && (
                        <Link
                          href={`/exercises/${m.suggestedExercise.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--badge-border)] bg-[var(--badge-bg)] px-3.5 py-1 font-heading text-xs font-semibold text-[var(--badge-text)] hover:opacity-85"
                        >
                          <Sparkles size={12} /> Try Exercise: {m.suggestedExercise.title} (
                          {m.suggestedExercise.duration}m)
                        </Link>
                      )}
                      {m.matchedResources?.map((r) => (
                        <Link
                          key={r.id}
                          href={`/resources/${r.id}`}
                          className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 font-heading text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          {r.title}
                        </Link>
                      ))}
                    </div>
                  )}

                {!m.isUser &&
                  idx === messages.length - 1 &&
                  m.followUpPrompts &&
                  m.followUpPrompts.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.followUpPrompts.map((fp) => (
                        <button
                          key={fp}
                          type="button"
                          disabled={sending}
                          onClick={() => sendMessage(fp)}
                          className="rounded-full border border-[#c7d2fe] bg-white px-3 py-1 font-heading text-[11px] font-semibold text-[#4338ca] hover:bg-[#eef2ff] disabled:opacity-50"
                        >
                          {fp}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {sending && (
              <div className="self-start rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)]">
                Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="flex gap-3 border-t border-[var(--border-subtle)] bg-white/75 p-4"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write what's on your mind..."
              disabled={sending}
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-4 py-2.5 text-sm outline-none focus:border-[var(--primary-color)] focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </ProtectedPage>
  );
}
