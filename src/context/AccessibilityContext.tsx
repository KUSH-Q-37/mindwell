"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export interface AccessibilityOptions {
  fontScale: number;
  lineScale: number;
  highContrast: boolean;
  reducedMotion: boolean;
  dyslexicFont: boolean;
}

const DEFAULT_OPTIONS: AccessibilityOptions = {
  fontScale: 1,
  lineScale: 1.6,
  highContrast: false,
  reducedMotion: false,
  dyslexicFont: false,
};

interface AccessibilityContextValue {
  options: AccessibilityOptions;
  updateOption: <K extends keyof AccessibilityOptions>(
    key: K,
    value: AccessibilityOptions[K]
  ) => void;
  resetOptions: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const STORAGE_KEY = "mindwell-a11y-options";

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<AccessibilityOptions>(DEFAULT_OPTIONS);
  const hydratedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setOptions({
          fontScale: typeof parsed.fontScale === "number" ? parsed.fontScale : DEFAULT_OPTIONS.fontScale,
          lineScale: typeof parsed.lineScale === "number" ? parsed.lineScale : DEFAULT_OPTIONS.lineScale,
          highContrast: Boolean(parsed.highContrast),
          reducedMotion: Boolean(parsed.reducedMotion),
          dyslexicFont: Boolean(parsed.dyslexicFont),
        });
      }
    } catch {
      // Ignore malformed storage
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.toggle("high-contrast", options.highContrast);
    root.classList.toggle("reduced-motion", options.reducedMotion);
    root.classList.toggle("dyslexic-font", options.dyslexicFont);
    root.style.setProperty("--font-scale", String(options.fontScale));
    root.style.setProperty("--line-scale", String(options.lineScale));

    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
    } catch {
      // Ignore storage quota errors
    }
  }, [options]);

  const updateOption = <K extends keyof AccessibilityOptions>(
    key: K,
    value: AccessibilityOptions[K]
  ) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const resetOptions = () => setOptions(DEFAULT_OPTIONS);

  return (
    <AccessibilityContext.Provider value={{ options, updateOption, resetOptions }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error("useAccessibility must be used inside AccessibilityProvider");
  return ctx;
}
