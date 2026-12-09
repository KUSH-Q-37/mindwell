"use client";

import React, { useState } from "react";

export interface ChartPoint {
  date: string;
  mood: number;
  notes?: string;
}

export function MoodTrendChart({
  entries,
  height = 260,
}: {
  entries: ChartPoint[];
  height?: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (entries.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[#eef4ff]/60 text-sm text-[var(--text-muted)]">
        Log mood entries to render your trend curve.
      </div>
    );
  }

  const sorted = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const width = 680;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = sorted.map((item, idx) => {
    const x =
      sorted.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (sorted.length - 1)) * plotW;
    const y = padTop + ((10 - item.mood) / 9) * plotH;
    const label = new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    return { x, y, mood: item.mood, label, notes: item.notes };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : "";

  const labelStep = Math.max(1, Math.ceil(points.length / 7));

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Mood level trend line chart"
      >
        <defs>
          <linearGradient id="moodAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
            <stop offset="55%" stopColor="#0d9488" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#99f6e4" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="moodLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>

        {[2, 4, 6, 8, 10].map((tick) => {
          const y = padTop + ((10 - tick) / 9) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#cbdcf7"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#64748b"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#moodAreaGrad)" />}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#moodLineGrad)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p, idx) => (
          <g key={idx}>
            {(idx % labelStep === 0 || idx === points.length - 1) && (
              <text
                x={p.x}
                y={height - 8}
                textAnchor="middle"
                fontSize="11"
                fill="#475569"
              >
                {p.label}
              </text>
            )}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? 6 : 4}
              fill="#ffffff"
              stroke={hoveredIdx === idx ? "#0d9488" : "#2563eb"}
              strokeWidth={3}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          </g>
        ))}
      </svg>

      {hoveredIdx !== null && points[hoveredIdx] && (
        <div className="mt-2 rounded-xl border border-[var(--border-subtle)] bg-[#eef4ff] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
          <span className="font-heading font-bold text-[var(--primary-color)]">
            {points[hoveredIdx].label}:
          </span>{" "}
          Mood {points[hoveredIdx].mood}/10
          {points[hoveredIdx].notes ? ` — ${points[hoveredIdx].notes.slice(0, 80)}` : ""}
        </div>
      )}
    </div>
  );
}
