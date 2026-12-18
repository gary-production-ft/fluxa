"use client";

import React from "react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LeaderboardEntry } from "@/lib/schemas";

export function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const rankBadge =
    entry.rank === 1
      ? "bg-[#FBBF24]/20 text-[#FBBF24] border-[#FBBF24]/50"
      : entry.rank === 2
        ? "bg-slate-300/20 text-slate-200 border-slate-300/40"
        : entry.rank === 3
          ? "bg-amber-700/25 text-amber-300 border-amber-600/40"
          : "bg-white/[0.06] text-[#94A3B8] border-white/10";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors",
        entry.isCurrentUser
          ? "border-[#8B5CF6]/60 bg-[#8B5CF6]/12"
          : "border-white/10 bg-[#11172A]/80 hover:bg-[#17203A]/80"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold",
            rankBadge
          )}
        >
          #{entry.rank}
        </span>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-xs font-bold text-[#080B16]">
          {entry.avatarInitials}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-[#F8FAFC]">
              {entry.name}
            </p>
            {entry.isCurrentUser && (
              <span className="rounded-full bg-[#8B5CF6]/30 px-2 py-0.5 text-[10px] font-semibold text-[#C4B5FD]">
                YOU
              </span>
            )}
          </div>
          <p className="truncate text-xs text-[#94A3B8]">
            Lv.{entry.level} {entry.rankTitle} • {entry.handle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4 text-right">
        <span className="hidden items-center gap-1 font-mono text-xs text-[#FBBF24] sm:inline-flex">
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          {entry.streakDays}d
        </span>
        <span className="font-mono text-sm font-bold tabular-nums text-[#F8FAFC]">
          {entry.xp.toLocaleString()} XP
        </span>
      </div>
    </div>
  );
}
