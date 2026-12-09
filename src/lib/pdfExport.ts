"use client";

import jsPDF from "jspdf";

export interface ReportMoodRow {
  date: string;
  mood: number;
  energy: number;
  anxiety: number;
  sleepHours: number;
  physicalActivity: number;
  notes?: string;
}

export function exportWellnessPdfReport(params: {
  userName: string;
  entries: ReportMoodRow[];
  forecastSummary?: {
    nextDay?: number;
    threeDay?: number;
    sevenDay?: number;
  };
}) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const { userName, entries, forecastSummary } = params;

  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("MindTrack — Personal Wellness Report", 14, 17);

  doc.setFontSize(10);
  doc.setTextColor(219, 234, 254);
  doc.text(
    `Prepared for ${userName} · Generated ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })}`,
    14,
    25
  );

  let y = 46;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  const avgMood =
    entries.length > 0
      ? (entries.reduce((s, e) => s + e.mood, 0) / entries.length).toFixed(1)
      : "N/A";
  const avgSleep =
    entries.length > 0
      ? (entries.reduce((s, e) => s + e.sleepHours, 0) / entries.length).toFixed(1)
      : "N/A";

  doc.text(`Entries Reviewed: ${entries.length}    |    Avg Mood: ${avgMood}/10    |    Avg Sleep: ${avgSleep}h`, 14, y);
  y += 8;

  if (forecastSummary?.nextDay !== undefined) {
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Mood Outlook — Tomorrow: ${forecastSummary.nextDay}/10 · 3-Day: ${forecastSummary.threeDay}/10 · 7-Day: ${forecastSummary.sevenDay}/10`,
      14,
      y
    );
    y += 10;
  } else {
    y += 4;
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(14, y, 196, y);
  y += 7;

  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("Date", 14, y);
  doc.text("Mood", 48, y);
  doc.text("Energy", 66, y);
  doc.text("Anxiety", 86, y);
  doc.text("Sleep", 106, y);
  doc.text("Notes", 126, y);
  y += 4;
  doc.line(14, y, 196, y);
  y += 6;

  for (const row of entries.slice(0, 28)) {
    if (y > 276) {
      doc.addPage();
      y = 20;
    }
    const dateStr = new Date(row.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "2-digit",
    });
    const noteSnippet = (row.notes || "-").replace(/\s+/g, " ").slice(0, 42);

    doc.setTextColor(30, 41, 59);
    doc.text(dateStr, 14, y);
    doc.text(`${row.mood}/10`, 48, y);
    doc.text(`${row.energy}/10`, 66, y);
    doc.text(`${row.anxiety}/10`, 86, y);
    doc.text(`${row.sleepHours}h`, 106, y);
    doc.text(noteSnippet, 126, y);
    y += 7;
  }

  doc.save("MindTrack-Wellness-Report.pdf");
}
