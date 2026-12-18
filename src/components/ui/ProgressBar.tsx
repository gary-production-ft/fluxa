"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface ProgressBarProps {
  value: number; // 0 to 100
  label?: string;
  showPercent?: boolean;
  color?: "violet" | "cyan" | "success" | "gold" | "error";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showPercent = false,
  color = "violet",
  size = "md",
  className,
}: ProgressBarProps) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, value));

  const fills = {
    violet: "from-[#8B5CF6] to-[#22D3EE]",
    cyan: "from-[#22D3EE] to-[#34D399]",
    success: "from-[#34D399] to-[#10B981]",
    gold: "from-[#FBBF24] to-[#F59E0B]",
    error: "from-[#FB7185] to-[#E11D48]",
  }[color];

  const heights = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-3.5",
  }[size];

  return (
    <div className={cn("w-full", className)}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#94A3B8]">
          <span>{label}</span>
          {showPercent && (
            <span className="font-mono tabular-nums text-[#F8FAFC]">
              {Math.round(clamped)}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
        className={cn(
          "w-full overflow-hidden rounded-full bg-white/[0.08] border border-white/[0.06]",
          heights
        )}
      >
        <motion.div
          className={cn("h-full rounded-full bg-gradient-to-r", fills)}
          initial={reduced ? false : { width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 220, damping: 26 }
          }
        />
      </div>
    </div>
  );
}
