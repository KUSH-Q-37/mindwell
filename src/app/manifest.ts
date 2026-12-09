import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MindTrack — Daily Emotional Clarity & Mental Wellness",
    short_name: "MindTrack",
    description:
      "Track your mood, spot simple daily habit patterns, practice guided breathing, and connect with supportive care — 100% free.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#eef4ff",
    theme_color: "#2563eb",
    icons: [
      {
        src: "/icon.png",
        sizes: "263x237",
        type: "image/png",
      },
      {
        src: "/logo.png",
        sizes: "263x237",
        type: "image/png",
      },
    ],
  };
}
