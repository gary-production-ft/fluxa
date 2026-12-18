"use client";

import React from "react";
import { cn } from "@/lib/cn";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: "none" | "violet" | "cyan" | "gold";
  hoverable?: boolean;
}

export function GlassCard({
  className,
  glow = "none",
  hoverable = false,
  children,
  ...props
}: GlassCardProps) {
  const glowClasses = {
    none: "",
    violet: "shadow-[0_0_30px_-10px_rgba(139,92,246,0.35)]",
    cyan: "shadow-[0_0_30px_-10px_rgba(34,211,238,0.3)]",
    gold: "shadow-[0_0_30px_-10px_rgba(251,191,36,0.35)]",
  }[glow];

  return (
    <div
      className={cn(
        "glass-panel rounded-2xl p-5 transition-colors duration-200",
        hoverable &&
          "hover:border-white/25 hover:bg-white/[0.09] focus-within:border-[#22D3EE]/50",
        glowClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
