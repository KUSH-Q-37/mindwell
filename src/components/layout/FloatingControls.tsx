"use client";

import React, { useEffect, useRef, useState } from "react";
import { Accessibility, Bot, MessageCircleMore, Send, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAccessibility } from "@/context/AccessibilityContext";

interface ChatMessage {
  text: string;
  isUser: boolean;
  crisisAlert?: boolean;
}

export function FloatingControls() {
  const { user } = useAuth();
  const { options, updateOption, resetOptions } = useAccessibility();

  const [a11yOpen, setA11yOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      text: "Hi! I'm your mental health assistant. How are you feeling today?",
      isUser: false,
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatOpen]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setInput("");
    setMessages((prev) => [...prev, { text: trimmed, isUser: true }]);
    setSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { text: data.error || "Unable to send message right now.", isUser: false },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          text: data.message,
          isUser: false,
          crisisAlert: Boolean(data.crisisAlert),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          text: "I'm having trouble processing your message. Please try again.",
          isUser: false,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {/* Daylight Accessibility Menu */}
      {a11yOpen && (
        <div
          role="dialog"
          aria-label="Accessibility options"
          className="daylight-card w-[300px] border-[var(--border-strong)] p-5 shadow-[var(--shadow-premium)]"
        >
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
            <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
              Accessibility Options
            </h3>
            <button
              type="button"
              onClick={() => setA11yOpen(false)}
              aria-label="Close accessibility panel"
              className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X size={17} />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <h4 className="mb-1 font-heading text-xs font-bold text-[var(--text-primary)]">
                Text Size
              </h4>
              <p className="mb-2 text-[11px] text-[var(--text-secondary)]">
                Adjust the size of text throughout the application.
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: "Small", value: 0.9 },
                  { label: "Normal", value: 1 },
                  { label: "Large", value: 1.1 },
                  { label: "X-Large", value: 1.2 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => updateOption("fontScale", item.value)}
                    className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                      options.fontScale === item.value
                        ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                        : "border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[var(--text-primary)]">
                <span className="font-semibold">Line Spacing</span>
                <span className="font-semibold">{options.lineScale.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="1"
                max="2"
                step="0.1"
                value={options.lineScale}
                onChange={(e) => updateOption("lineScale", parseFloat(e.target.value))}
                className="w-full accent-[var(--primary-color)]"
              />
            </div>

            {[
              {
                key: "highContrast" as const,
                title: "High Contrast",
                desc: "Sharper daylight borders and black ink.",
              },
              {
                key: "reducedMotion" as const,
                title: "Reduced Motion",
                desc: "Minimize animations and transitions.",
              },
              {
                key: "dyslexicFont" as const,
                title: "Dyslexia-Friendly Font",
                desc: "Use Lexend for easier reading.",
              },
            ].map((toggle) => (
              <div key={toggle.key} className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">{toggle.title}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">{toggle.desc}</div>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={options[toggle.key]}
                    onChange={(e) => updateOption(toggle.key, e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-[#cbd5e1] transition peer-checked:bg-[var(--primary-color)]" />
                  <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition peer-checked:translate-x-5" />
                </label>
              </div>
            ))}

            <button
              type="button"
              onClick={resetOptions}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 font-heading text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary-color)]"
            >
              Reset to Defaults
            </button>
          </div>
        </div>
      )}

      {/* Daylight Chatbot Window */}
      {user && chatOpen && (
        <div
          role="dialog"
          aria-label="Mental Health Assistant"
          className="daylight-card flex h-[500px] w-[350px] flex-col overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-premium)]"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2 font-heading text-sm font-bold">
              <Bot size={17} />
              <span>Mental Health Assistant</span>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1 hover:bg-white/15"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[82%] rounded-xl px-3.5 py-2.5 whitespace-pre-line ${
                  m.isUser
                    ? "self-end bg-[var(--primary-color)] text-white"
                    : m.crisisAlert
                    ? "self-start border border-amber-300 bg-amber-50 text-amber-950"
                    : "self-start border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && (
              <div className="self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2 border-t border-[var(--border-subtle)] bg-white/75 p-3.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={sending}
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#f4f8ff] px-3 py-2 text-sm outline-none focus:border-[var(--primary-color)]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--primary-color)] px-3.5 py-2 text-white hover:bg-[var(--primary-dark)] disabled:opacity-50"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Non-overlapping stacked Royal Blue circular action buttons */}
      <div className="flex flex-col items-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            setA11yOpen((o) => !o);
            setChatOpen(false);
          }}
          aria-label="Accessibility options"
          title="Accessibility options"
          className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-white text-[var(--primary-color)] border border-[var(--border-strong)] shadow-[0_6px_18px_rgba(37,99,235,0.18)] transition hover:bg-[var(--bg-elevated)]"
        >
          <Accessibility size={20} />
        </button>

        {user && (
          <button
            type="button"
            onClick={() => {
              setChatOpen((o) => !o);
              setA11yOpen(false);
            }}
            aria-label="Open mental health assistant"
            title="Mental Health Assistant"
            className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#4f46e5] text-white shadow-[0_8px_22px_rgba(37,99,235,0.35)] transition"
          >
            {chatOpen ? <X size={22} /> : <MessageCircleMore size={22} />}
          </button>
        )}
      </div>
    </div>
  );
}
