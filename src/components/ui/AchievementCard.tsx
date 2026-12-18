"use client";

import React from "react";
import { Award, Bug, Code2, Cpu, Crown, Lock, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Badge } from "@/lib/schemas";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Cpu,
  Zap,
  Bug,
  Code2,
  Crown,
};

export function AchievementCard({
  badge,
  className,
}: {
  badge: Badge;
  className?: string;
}) {
  const Icon = ICON_MAP[badge.iconName] ?? Award;

  const rarityStyles = {
    common: "border-slate-400/30 text-slate-200",
    rare: "border-[#22D3EE]/45 text-[#22D3EE]",
    epic: "border-[#8B5CF6]/55 text-[#C4B5FD]",
    legendary: "border-[#FBBF24]/60 text-[#FBBF24]",
  }[badge.rarity];

  return (
    <div
      className={cn(
        "glass-panel relative flex items-start gap-3.5 rounded-2xl p-4 transition-all",
        badge.unlocked
          ? rarityStyles
          : "opacity-55 border-white/10 text-[#94A3B8]",
        className
      )}
    >
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
          badge.unlocked
            ? "bg-white/[0.08] border-current/30"
            : "bg-white/[0.03] border-white/10"
        )}
      >
        {badge.unlocked ? (
          <Icon className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Lock className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h4 className="truncate text-sm font-semibold text-[#F8FAFC]">
            {badge.name}
          </h4>
          <span className="shrink-0 rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
            {badge.rarity}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
          {badge.description}
        </p>
        {badge.unlocked && badge.unlockedAt && (
          <p className="mt-1.5 text-[11px] font-mono text-[#34D399]">
            Unlocked {badge.unlockedAt}
          </p>
        )}
      </div>
    </div>
  );
}
