"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Code2,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  ShieldAlert,
  Swords,
  Trophy,
  UserCircle2,
  Wrench,
  X,
} from "lucide-react";
import { RankBadge, StreakCounter, XPBadge } from "@/components/ui/Badges";
import { cn } from "@/lib/cn";
import { useArenaStore } from "@/store/useArenaStore";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/playground", label: "Playground", icon: Code2 },
  { href: "/boss/boss-dart-guardian", label: "Boss Arena", icon: Swords },
  { href: "/compete", label: "Compete", icon: Trophy },
  { href: "/mistakes", label: "Mistakes", icon: BookOpen },
  { href: "/projects", label: "Project Lab", icon: FolderGit2 },
  { href: "/profile", label: "Profile", icon: UserCircle2 },
  { href: "/admin", label: "Admin", icon: Wrench },
];

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useArenaStore((s) => s.user);
  const hydrateUser = useArenaStore((s) => s.hydrateUser);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      void hydrateUser();
    }
  }, [user, hydrateUser]);

  return (
    <div className="relative z-10 flex min-h-screen flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className="glass-panel hidden w-60 shrink-0 flex-col justify-between border-r border-white/10 p-4 md:flex md:sticky md:top-0 md:h-screen"
      >
        <div>
          <Link
            href="/"
            className="mb-6 flex items-center gap-2.5 rounded-xl px-2 py-1.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-[#080B16] font-extrabold">
              FA
            </div>
            <div>
              <span className="block font-display text-sm font-bold tracking-tight text-[#F8FAFC]">
                FLUTTER ARENA
              </span>
              <span className="block text-[10px] font-mono uppercase tracking-widest text-[#22D3EE]">
                Learn. Code. Compete.
              </span>
            </div>
          </Link>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#8B5CF6]/20 text-[#F8FAFC] border border-[#8B5CF6]/40"
                      : "text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F8FAFC]"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-[#22D3EE]" : "text-[#94A3B8]"
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {user && (
          <div className="rounded-xl border border-white/10 bg-[#11172A]/80 p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-xs font-bold text-[#080B16]">
                {user.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#F8FAFC]">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-[#94A3B8]">
                  Lv.{user.level} {user.rankTitle}
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        {/* Top HUD Bar */}
        <header className="glass-panel sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-[#F8FAFC] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/dashboard"
              className="font-display text-sm font-bold text-[#F8FAFC]"
            >
              FLUTTER ARENA
            </Link>
          </div>

          <div className="hidden text-xs font-mono text-[#94A3B8] md:flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
            <span>Season 1 • Dart & Flutter Arena</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user && (
              <>
                <StreakCounter days={user.streakDays} />
                <XPBadge xp={user.xp} />
                <RankBadge
                  title={user.rankTitle}
                  level={user.level}
                  className="hidden sm:inline-flex"
                />
              </>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="glass-panel relative z-10 flex h-full w-72 flex-col p-5 bg-[#0B1020]">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-base font-bold text-[#F8FAFC]">
                FLUTTER ARENA
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#94A3B8] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium",
                      active
                        ? "bg-[#8B5CF6]/20 text-[#F8FAFC]"
                        : "text-[#94A3B8] hover:bg-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="glass-panel fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-white/10 py-1.5 md:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[10px] font-medium",
                active ? "text-[#22D3EE]" : "text-[#94A3B8]"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080B16]" />}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
