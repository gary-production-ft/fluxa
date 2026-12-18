"use client";

import React from "react";
import { Flame, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

export function XPBadge({
  xp,
  label,
  className,
}: {
  xp: number;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-semibold text-[#F8FAFC] font-mono tabular-nums",
        className
      )}
    >
      <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
      <span>
        {xp.toLocaleString()} {label ?? "XP"}
      </span>
    </span>
  );
}

export function StreakCounter({
  days,
  className,
}: {
  days: number;
  className?: string;
}) {
  return (
    <span
      aria-label={`${days} day streak`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-3 py-1 text-xs font-semibold text-[#FBBF24] font-mono tabular-nums",
        className
      )}
    >
      <Flame className="h-3.5 w-3.5 fill-[#FBBF24]/40" aria-hidden="true" />
      <span>{days}d Streak</span>
    </span>
  );
}

export function RankBadge({
  title,
  level,
  className,
}: {
  title: string;
  level?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1 text-xs font-semibold text-[#22D3EE]",
        className
      )}
    >
      <Shield className="h-3.5 w-3.5" aria-hidden="true" />
      <span>
        {level !== undefined ? `Lv.${level} • ` : ""}
        {title}
      </span>
    </span>
  );
}
