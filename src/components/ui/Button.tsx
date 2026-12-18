"use client";

import React from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "gold";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] text-[#F8FAFC] hover:brightness-110 shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)] border border-[#8B5CF6]/50",
    secondary:
      "bg-[#11172A] text-[#22D3EE] border border-[#22D3EE]/40 hover:bg-[#22D3EE]/10",
    ghost:
      "bg-transparent text-[#F8FAFC] hover:bg-white/[0.08] border border-transparent hover:border-white/15",
    danger:
      "bg-[#FB7185]/15 text-[#FB7185] border border-[#FB7185]/40 hover:bg-[#FB7185]/25",
    gold: "bg-gradient-to-r from-[#FBBF24] to-[#D97706] text-[#080B16] font-semibold hover:brightness-110 shadow-[0_0_24px_-6px_rgba(251,191,36,0.6)] border border-[#FBBF24]/50",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-[40px] px-3.5 text-sm rounded-xl",
    md: "min-h-[44px] px-5 text-sm font-medium rounded-xl",
    lg: "min-h-[48px] px-6 text-base font-semibold rounded-xl",
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
