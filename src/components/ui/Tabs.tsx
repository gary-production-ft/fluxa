"use client";

import React from "react";
import { cn } from "@/lib/cn";

export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#11172A] p-1",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-all cursor-pointer sm:text-sm",
              active
                ? "bg-[#8B5CF6] text-[#F8FAFC] shadow-sm"
                : "text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F8FAFC]"
            )}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span className="ml-1.5 rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] font-mono">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
