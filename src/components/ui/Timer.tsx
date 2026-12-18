"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/cn";

export function Timer({
  initialSeconds,
  onExpire,
  onTick,
  paused = false,
  className,
}: {
  initialSeconds: number;
  onExpire?: () => void;
  onTick?: (remaining: number) => void;
  paused?: boolean;
  className?: string;
}) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (paused || seconds <= 0) return;
    const id = setInterval(() => {
      setSeconds((prev) => {
        const next = Math.max(0, prev - 1);
        onTick?.(next);
        if (next === 0) onExpire?.();
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [paused, seconds, onExpire, onTick]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const urgency =
    seconds <= 60
      ? "border-[#FB7185]/60 bg-[#FB7185]/15 text-[#FB7185] animate-pulse"
      : seconds <= 180
        ? "border-[#FBBF24]/50 bg-[#FBBF24]/15 text-[#FBBF24]"
        : "border-[#22D3EE]/35 bg-[#11172A] text-[#22D3EE]";

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={`Time remaining ${mins} minutes ${secs} seconds`}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-semibold tabular-nums",
        urgency,
        className
      )}
    >
      <Clock className="h-4 w-4" aria-hidden="true" />
      <span>{formatted}</span>
    </div>
  );
}
