"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Lock, Play, Swords } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TopicSummary } from "@/lib/schemas";

export function SkillNode({
  topic,
  isBoss = false,
  bossHref,
}: {
  topic: TopicSummary;
  isBoss?: boolean;
  bossHref?: string;
}) {
  const statusStyles = {
    locked:
      "border-white/10 bg-[#0D1324]/70 text-[#94A3B8] opacity-60 cursor-not-allowed",
    unlocked:
      "border-[#22D3EE]/40 bg-[#11172A] text-[#F8FAFC] hover:border-[#22D3EE]",
    in_progress:
      "border-[#8B5CF6]/60 bg-[#11172A] text-[#F8FAFC] shadow-[0_0_24px_-8px_rgba(139,92,246,0.65)]",
    mastered:
      "border-[#34D399]/50 bg-[#11172A] text-[#F8FAFC] shadow-[0_0_20px_-8px_rgba(52,211,153,0.45)]",
  }[topic.status];

  const isLocked = topic.status === "locked";

  const content = (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl border p-4 transition-all",
        statusStyles
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
            {topic.estimatedMinutes} min • +{topic.xpReward} XP
          </span>
          <h4 className="mt-1 text-base font-semibold text-[#F8FAFC]">
            {topic.title}
          </h4>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
          {isBoss ? (
            <Swords className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
          ) : isLocked ? (
            <Lock className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
          ) : topic.status === "mastered" ? (
            <CheckCircle2
              className="h-4 w-4 text-[#34D399]"
              aria-hidden="true"
            />
          ) : (
            <Play className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
          )}
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
        {topic.description}
      </p>

      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="font-mono text-[#94A3B8]">
          {topic.questionCount} Arena Questions
        </span>
        <span
          className={cn(
            "font-semibold",
            topic.status === "mastered"
              ? "text-[#34D399]"
              : topic.status === "in_progress"
                ? "text-[#8B5CF6]"
                : topic.status === "unlocked"
                  ? "text-[#22D3EE]"
                  : "text-[#94A3B8]"
          )}
        >
          {topic.masteryPercent}% Mastery
        </span>
      </div>
    </div>
  );

  if (isLocked) {
    return (
      <div aria-disabled="true" title="Complete prerequisites to unlock">
        {content}
      </div>
    );
  }

  const href = bossHref ?? `/learn/${topic.id}`;
  return (
    <Link href={href} className="block rounded-2xl">
      {content}
    </Link>
  );
}
