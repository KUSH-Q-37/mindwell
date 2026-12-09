"use client";

import React, { useMemo, useState } from "react";

interface HeatmapEntry {
  mood: number;
  date: string;
}

function toLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function MoodCalendarHeatmap({ moods }: { moods: HeatmapEntry[] }) {
  const [hovered, setHovered] = useState<{ date: string; avg: number; count: number } | null>(
    null
  );

  const { weeks, dayMap } = useMemo(() => {
    const grouped = new Map<string, { sum: number; count: number }>();
    for (const m of moods) {
      const ymd = toLocalYmd(new Date(m.date));
      const cur = grouped.get(ymd) ?? { sum: 0, count: 0 };
      cur.sum += m.mood;
      cur.count += 1;
      grouped.set(ymd, cur);
    }

    const averaged = new Map<string, { avg: number; count: number }>();
    grouped.forEach((v, k) => {
      averaged.set(k, { avg: Number((v.sum / v.count).toFixed(1)), count: v.count });
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalDays = 26 * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - (totalDays - 1));

    const cols: Array<Array<{ ymd: string; avg: number | null; count: number }>> = [];
    let currentWeek: Array<{ ymd: string; avg: number | null; count: number }> = [];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const ymd = toLocalYmd(d);
      const val = averaged.get(ymd);
      currentWeek.push({
        ymd,
        avg: val ? val.avg : null,
        count: val ? val.count : 0,
      });

      if (currentWeek.length === 7) {
        cols.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) cols.push(currentWeek);

    return { weeks: cols, dayMap: averaged };
  }, [moods]);

  const getCellStyle = (avg: number | null): React.CSSProperties => {
    if (avg === null) return { backgroundColor: "var(--heatmap-empty)" };
    if (avg >= 8) return { backgroundColor: "#0d9488" };
    if (avg >= 6) return { backgroundColor: "#3b82f6" };
    if (avg >= 4) return { backgroundColor: "#f59e0b" };
    return { backgroundColor: "#f87171" };
  };

  return (
    <div className="daylight-card p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-bold text-[var(--text-primary)]">
            Daily Mood Calendar ({dayMap.size} {dayMap.size === 1 ? "day" : "days"} logged)
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Last 6 months of check-ins
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-heading text-[11px] font-semibold tracking-wide text-[var(--text-muted)] uppercase">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: "#f87171" }} /> Low
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: "#f59e0b" }} /> Okay
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: "#3b82f6" }} /> Good
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px]" style={{ backgroundColor: "#0d9488" }} /> Great
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1.5">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <button
                  key={day.ymd}
                  type="button"
                  onMouseEnter={() =>
                    day.avg !== null &&
                    setHovered({ date: day.ymd, avg: day.avg, count: day.count })
                  }
                  onMouseLeave={() => setHovered(null)}
                  title={
                    day.avg !== null
                      ? `${day.ymd}: avg ${day.avg}/10 (${day.count} ${day.count === 1 ? "entry" : "entries"})`
                      : `${day.ymd}: No entry`
                  }
                  style={getCellStyle(day.avg)}
                  className="h-3.5 w-3.5 rounded-[4px] transition hover:ring-2 hover:ring-[var(--primary-color)]"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {hovered && (
        <p className="mt-3 text-xs text-[var(--text-secondary)]">
          <strong className="text-[var(--text-primary)]">{hovered.date}:</strong> Average mood{" "}
          {hovered.avg}/10 ({hovered.count} {hovered.count === 1 ? "check-in" : "check-ins"})
        </p>
      )}
    </div>
  );
}
