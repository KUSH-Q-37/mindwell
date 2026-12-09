"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BookOpen,
  Bot,
  Dumbbell,
  HeartHandshake,
  Home,
  Menu,
  ShieldAlert,
  Sparkles,
  Target,
  UserCog,
  Users,
  Wind,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { FloatingControls } from "@/components/layout/FloatingControls";
import { MindTrackLogoMark } from "@/components/icons/WellnessIllustrations";

const MAIN_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/mood-tracker", label: "Mood Tracker", icon: Activity },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/community", label: "Community", icon: Users },
];

const ACTIVITY_LINKS = [
  { href: "/exercises", label: "Exercises", icon: Dumbbell },
  { href: "/exercises?category=Meditation", label: "Meditation", icon: Sparkles },
  { href: "/exercises?category=Breathing", label: "Breathing", icon: Wind },
];

const SUPPORT_LINKS = [
  { href: "/resources", label: "Resources", icon: HeartHandshake },
  { href: "/ai-chat", label: "AI Assistant", icon: Bot },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const isPublicRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/privacy-policy";

  const showSidebar = Boolean(user) && !isPublicRoute;

  useEffect(() => {
    const syncWidth = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    syncWidth();
    window.addEventListener("resize", syncWidth);
    return () => window.removeEventListener("resize", syncWidth);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileNavOpen(false);
    router.push("/login");
  };

  const isRouteActive = (href: string) => {
    const baseHref = href.split("?")[0];
    if (baseHref === "/dashboard") return pathname === "/dashboard";
    if (href.includes("?")) return false;
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  };

  return (
    <div className="flex min-h-screen flex-col pt-[72px] text-[var(--text-primary)]">
      {/* Fixed Serene Daylight Navbar */}
      <nav className="fixed top-0 right-0 left-0 z-40 flex h-[72px] items-center justify-between border-b border-[var(--border-subtle)] bg-white/95 px-6 shadow-[0_2px_16px_rgba(30,64,175,0.05)] backdrop-blur-md">
        <div className="flex items-center">
          {showSidebar && (
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle sidebar navigation"
              className="mr-3 flex items-center rounded-xl p-2 text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <Menu size={20} />
            </button>
          )}
          <Link href="/" className="flex items-center gap-2.5">
            <MindTrackLogoMark className="h-10 w-11" />
            <span className="font-heading text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Mind<span className="text-[var(--primary-color)]">Track</span>
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          aria-label="Toggle mobile header menu"
          className="flex items-center rounded-xl p-2 text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] md:hidden"
        >
          {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Desktop NavActions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href="/ai-chat"
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-heading text-sm font-semibold ${
                  pathname === "/ai-chat"
                    ? "bg-[#e5effe] text-[var(--primary-color)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Bot size={16} className="text-[var(--accent-indigo)]" />
                AI Assistant
              </Link>

              <span className="text-sm font-medium text-[var(--text-secondary)]">
                Hello, <strong className="text-[var(--text-primary)]">{user.firstName || user.username}</strong>
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[var(--border-strong)] bg-white px-4 py-1.5 font-heading text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 font-heading text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--primary-color)]"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-5 py-2 font-heading text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.28)] hover:opacity-95"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Mobile Dropdown Actions */}
      {mobileNavOpen && (
        <div className="border-b border-[var(--border-subtle)] bg-white/95 px-6 py-4 backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileNavOpen(false)}
                  className="font-heading text-sm font-semibold text-[var(--text-primary)]"
                >
                  Dashboard
                </Link>
                <Link
                  href="/ai-chat"
                  onClick={() => setMobileNavOpen(false)}
                  className="font-heading text-sm font-semibold text-[var(--primary-color)]"
                >
                  AI Assistant
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-fit rounded-full border border-[var(--border-strong)] bg-white px-4 py-1.5 font-heading text-xs font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileNavOpen(false)}
                  className="font-heading text-sm font-semibold text-[var(--text-secondary)]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileNavOpen(false)}
                  className="w-fit rounded-full bg-gradient-to-r from-[#2563eb] to-[#4f46e5] px-4 py-2 font-heading text-xs font-semibold text-white"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1">
        {/* Fixed Left Sidebar */}
        {showSidebar && (
          <>
            {sidebarOpen && (
              <div
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 top-[72px] z-30 bg-slate-900/30 backdrop-blur-[2px] md:hidden"
              />
            )}

            {sidebarOpen && (
              <aside className="fixed top-[72px] bottom-0 left-0 z-30 flex w-[256px] flex-col overflow-y-auto border-r border-[var(--border-subtle)] bg-white/95 px-3.5 py-3.5 backdrop-blur-md">
                <div className="flex flex-1 flex-col">
                  <div className="mb-3.5">
                    <h3 className="mb-1.5 border-b border-[var(--border-subtle)] px-2 pb-1 font-heading text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      Main
                    </h3>
                    <div className="space-y-0.5">
                      {MAIN_LINKS.map((item) => {
                        const Icon = item.icon;
                        const active = isRouteActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-1.5 font-heading text-sm ${
                              active
                                ? "bg-gradient-to-r from-[#2563eb] to-[#4f46e5] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.22)]"
                                : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--primary-color)]"
                            }`}
                          >
                            <Icon size={16} className={active ? "text-white" : "text-[#2563eb]"} />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mb-3.5">
                    <h3 className="mb-1.5 border-b border-[var(--border-subtle)] px-2 pb-1 font-heading text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      Activities
                    </h3>
                    <div className="space-y-0.5">
                      {ACTIVITY_LINKS.map((item) => {
                        const Icon = item.icon;
                        const active = isRouteActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-1.5 font-heading text-sm ${
                              active
                                ? "bg-gradient-to-r from-[#0d9488] to-[#0284c7] font-semibold text-white shadow-[0_4px_12px_rgba(13,148,136,0.22)]"
                                : "font-medium text-[var(--text-secondary)] hover:bg-[#e8f5f3] hover:text-[#0d9488]"
                            }`}
                          >
                            <Icon size={16} className={active ? "text-white" : "text-[#0d9488]"} />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mb-3.5">
                    <h3 className="mb-1.5 border-b border-[var(--border-subtle)] px-2 pb-1 font-heading text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      Support
                    </h3>
                    <div className="space-y-0.5">
                      {SUPPORT_LINKS.map((item) => {
                        const Icon = item.icon;
                        const active = isRouteActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-1.5 font-heading text-sm ${
                              active
                                ? "bg-gradient-to-r from-[#4f46e5] to-[#2563eb] font-semibold text-white shadow-[0_4px_12px_rgba(79,70,229,0.22)]"
                                : "font-medium text-[var(--text-secondary)] hover:bg-[#f1eeff] hover:text-[#4f46e5]"
                            }`}
                          >
                            <Icon size={16} className={active ? "text-white" : "text-[#4f46e5]"} />
                            {item.label}
                          </Link>
                        );
                      })}
                      {user?.isAdmin && (
                        <Link
                          href="/community/moderation"
                          onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                          className={`flex items-center gap-3 rounded-xl px-3 py-1.5 font-heading text-sm ${
                            pathname.startsWith("/community/moderation")
                              ? "bg-gradient-to-r from-[#d97706] to-[#ea580c] font-semibold text-white"
                              : "font-medium text-[var(--text-secondary)] hover:bg-amber-50 hover:text-amber-700"
                          }`}
                        >
                          <ShieldAlert
                            size={16}
                            className={
                              pathname.startsWith("/community/moderation")
                                ? "text-white"
                                : "text-amber-600"
                            }
                          />
                          Moderation Queue
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* User Footer */}
                  <div className="mt-auto border-t border-[var(--border-subtle)] pt-3">
                    <div className="mb-2 rounded-xl border border-[var(--border-subtle)] bg-[#eef4ff]/90 px-3 py-2 text-center">
                      <div className="font-heading text-xs font-bold text-[var(--text-primary)]">
                        {user?.firstName} {user?.lastName}
                      </div>
                      <div className="truncate text-[11px] text-[var(--text-secondary)]">
                        {user?.email}
                      </div>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-1.5 font-heading text-sm ${
                        pathname === "/profile"
                          ? "bg-gradient-to-r from-[#2563eb] to-[#4f46e5] font-semibold text-white"
                          : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--primary-color)]"
                      }`}
                    >
                      <UserCog size={16} className={pathname === "/profile" ? "text-white" : "text-[#2563eb]"} />
                      Profile Settings
                    </Link>
                  </div>
                </div>
              </aside>
            )}
          </>
        )}

        <main
          className={`min-w-0 flex-1 ${
            showSidebar && sidebarOpen ? "md:ml-[256px]" : "ml-0"
          }`}
        >
          {isPublicRoute ? (
            children
          ) : (
            <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
              {children}
            </div>
          )}
        </main>
      </div>

      {!isPublicRoute && (
        <footer
          className={`border-t border-[var(--border-subtle)] bg-[#e8f1ff]/80 py-7 text-center text-xs text-[var(--text-secondary)] backdrop-blur-sm ${
            showSidebar && sidebarOpen ? "md:ml-[256px]" : "ml-0"
          }`}
        >
          <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-3 px-6">
            <span className="font-heading text-lg font-bold text-[var(--primary-color)]">
              MindTrack Wellness
            </span>
            <div className="flex flex-wrap justify-center gap-6 font-heading font-medium">
              <Link href="/" className="hover:text-[var(--primary-color)]">
                Home
              </Link>
              <Link href="/resources" className="hover:text-[var(--primary-color)]">
                Resources
              </Link>
              <Link href="/privacy-policy" className="hover:text-[var(--primary-color)]">
                Privacy Policy
              </Link>
            </div>
            <p className="m-0 text-[var(--text-secondary)]">
              &copy; {new Date().getFullYear()} MindTrack. All rights reserved.
            </p>
            <p className="m-0 text-[var(--text-muted)]">
              This application is for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment.
            </p>
          </div>
        </footer>
      )}

      <FloatingControls />
    </div>
  );
}
