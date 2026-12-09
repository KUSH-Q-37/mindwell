"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { SafeUser } from "@/lib/auth";

export interface UserStats {
  moodEntries: number;
  averageMood: number;
  exercisesCompleted: number;
  exerciseMinutes: number;
  daysTracked: number;
  journalsCount: number;
  goalsTotal: number;
  goalsCompleted: number;
}

interface AuthContextValue {
  user: SafeUser | null;
  stats: UserStats | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    password: string;
    otp: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setStats(null);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
      setStats(data.stats ?? null);
    } catch {
      setUser(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || "Sign in failed" };
    }
    await refreshUser();
    return { ok: true };
  };

  const register = async (payload: {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    password: string;
    otp: string;
  }) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || "Registration failed" };
    }
    await refreshUser();
    return { ok: true };
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setStats(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, stats, loading, refreshUser, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
