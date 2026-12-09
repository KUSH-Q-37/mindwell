"use client";

import React, { useEffect, useState } from "react";
import { Check, Eye, Pause, Play, RotateCcw, Wind, X } from "lucide-react";

type ModeKey = "478" | "box" | "grounding";
type BreathPhase = "Ready" | "Inhale" | "HoldIn" | "Exhale" | "HoldOut";

interface PhaseStep {
  duration: number;
  label: string;
  next: Exclude<BreathPhase, "Ready">;
  scale: string;
}

const PROTOCOLS: Record<
  "478" | "box",
  {
    name: string;
    subtitle: string;
    guide: string;
    phases: Partial<Record<Exclude<BreathPhase, "Ready">, PhaseStep>>;
  }
> = {
  "478": {
    name: "4-7-8 Calming",
    subtitle: "Ease stress & slow heart rate",
    guide: "Breathe in 4s, hold 7s, exhale slowly for 8s.",
    phases: {
      Inhale: { duration: 4, label: "Breathe In", next: "HoldIn", scale: "scale-150" },
      HoldIn: { duration: 7, label: "Hold Gently", next: "Exhale", scale: "scale-150" },
      Exhale: { duration: 8, label: "Breathe Out", next: "Inhale", scale: "scale-100" },
    },
  },
  box: {
    name: "Box 4-4-4-4",
    subtitle: "Restore steady focus & poise",
    guide: "Inhale 4s, hold 4s, exhale 4s, rest empty 4s.",
    phases: {
      Inhale: { duration: 4, label: "Breathe In", next: "HoldIn", scale: "scale-150" },
      HoldIn: { duration: 4, label: "Hold", next: "Exhale", scale: "scale-150" },
      Exhale: { duration: 4, label: "Breathe Out", next: "HoldOut", scale: "scale-100" },
      HoldOut: { duration: 4, label: "Rest Gently", next: "Inhale", scale: "scale-100" },
    },
  },
};

const GROUNDING_STEPS = [
  { count: "5", sense: "Notice 5 things you can SEE around you right now." },
  { count: "4", sense: "Notice 4 things you can physically FEEL (chair, floor, fabric)." },
  { count: "3", sense: "Listen for 3 distinct SOUNDS near or far." },
  { count: "2", sense: "Notice 2 SCENTS in the air—or two slow deep breaths." },
  { count: "1", sense: "Name 1 gentle, helpful truth or kindness toward yourself." },
];

export function BreathingModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<ModeKey>("478");
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>("Ready");
  const [elapsed, setElapsed] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [groundIdx, setGroundIdx] = useState(0);

  const protocol = mode === "grounding" ? null : PROTOCOLS[mode];
  const activeConfig =
    protocol && phase !== "Ready" ? protocol.phases[phase] ?? null : null;

  useEffect(() => {
    if (!isActive || mode === "grounding") return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, mode]);

  useEffect(() => {
    if (!isActive || !protocol || phase === "Ready") return;
    const cfg = protocol.phases[phase];
    if (!cfg) return;
    if (elapsed >= cfg.duration) {
      if (cfg.next === "Inhale") {
        setCycles((c) => c + 1);
      }
      setPhase(cfg.next);
      setElapsed(0);
    }
  }, [elapsed, isActive, phase, protocol]);

  const switchMode = (nextMode: ModeKey) => {
    setMode(nextMode);
    setIsActive(false);
    setPhase("Ready");
    setElapsed(0);
    setCycles(0);
    setGroundIdx(0);
  };

  const toggle = () => {
    if (!isActive && phase === "Ready") {
      setPhase("Inhale");
      setElapsed(0);
    }
    setIsActive((a) => !a);
  };

  const reset = () => {
    setIsActive(false);
    setPhase("Ready");
    setElapsed(0);
    setCycles(0);
    setGroundIdx(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="daylight-card relative w-full max-w-md border-[#bfdbfe] p-7 text-center shadow-[var(--shadow-premium)] sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close calming studio"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <X size={20} />
        </button>

        {/* Mode Switcher */}
        <div className="mb-5 flex flex-wrap justify-center gap-1.5 pr-6">
          {(
            [
              { id: "478", label: "4-7-8 Calm" },
              { id: "box", label: "Box 4-4-4-4" },
              { id: "grounding", label: "5-4-3-2-1 Ground" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchMode(item.id)}
              className={`rounded-full border px-3 py-1 font-heading text-xs font-semibold transition ${
                mode === item.id
                  ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                  : "border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-[var(--primary-color)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {mode === "grounding" ? (
          <div>
            <Eye className="mx-auto mb-3 text-[#0d9488]" size={38} />
            <h2 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              5-4-3-2-1 Sensory Grounding
            </h2>
            <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
              Step {groundIdx + 1} of {GROUNDING_STEPS.length} &bull; Bring attention gently to the present
            </p>

            <div className="my-7 rounded-2xl border border-[#99f6e4] bg-[#f0fdfa] p-6">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#0d9488] font-heading text-2xl font-extrabold text-white">
                {GROUNDING_STEPS[groundIdx].count}
              </div>
              <p className="m-0 font-heading text-base font-bold text-[var(--text-primary)]">
                {GROUNDING_STEPS[groundIdx].sense}
              </p>
            </div>

            <div className="flex justify-center gap-3">
              {groundIdx < GROUNDING_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setGroundIdx((i) => i + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] px-6 py-2.5 font-heading text-sm font-semibold text-white"
                >
                  <Check size={16} />
                  Next Sense
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0d9488] to-[#2563eb] px-6 py-2.5 font-heading text-sm font-semibold text-white"
                >
                  <Check size={16} />
                  Done Grounding
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw size={15} />
                Restart
              </button>
            </div>
          </div>
        ) : (
          <>
            <Wind className="mx-auto mb-2 text-[var(--primary-color)]" size={38} />
            <h2 className="font-heading text-2xl font-extrabold text-[var(--primary-color)]">
              {activeConfig ? activeConfig.label : protocol?.name}
            </h2>
            <p className="mt-1 font-heading text-sm font-semibold text-[var(--text-secondary)]">
              {activeConfig
                ? `${Math.min(elapsed + 1, activeConfig.duration)} / ${activeConfig.duration}s`
                : protocol?.subtitle}
              {cycles > 0 ? ` · ${cycles} ${cycles === 1 ? "cycle" : "cycles"}` : ""}
            </p>

            <div className="my-10 flex h-44 items-center justify-center">
              <div
                style={{ background: "var(--calm-gradient)" }}
                className={`flex h-28 w-28 items-center justify-center rounded-full font-heading text-sm font-bold text-white shadow-[0_10px_40px_rgba(13,148,136,0.32)] transition-transform duration-1000 ease-in-out ${
                  activeConfig ? activeConfig.scale : "scale-100"
                }`}
              >
                {phase === "Ready"
                  ? "Ready"
                  : `${Math.max(1, (activeConfig?.duration ?? 1) - elapsed)}s`}
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={toggle}
                className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-heading text-sm font-semibold transition ${
                  isActive
                    ? "border border-[var(--border-strong)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                    : "bg-gradient-to-r from-[#2563eb] to-[#4f46e5] text-white shadow-sm hover:opacity-95"
                }`}
              >
                {isActive ? <Pause size={16} /> : <Play size={16} />}
                {isActive ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 font-heading text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw size={16} />
                Reset
              </button>
            </div>

            <p className="mt-6 text-xs leading-relaxed text-[var(--text-secondary)]">
              {protocol?.guide} Focus gently on the circle.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
