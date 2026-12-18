"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, Trophy, X } from "lucide-react";
import { useArenaStore } from "@/store/useArenaStore";
import { cn } from "@/lib/cn";

export function ToastContainer() {
  const toasts = useArenaStore((s) => s.toasts);
  const dismiss = useArenaStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2 md:bottom-6"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const styles = {
            info: "border-[#22D3EE]/40 bg-[#11172A]/95 text-[#F8FAFC]",
            success: "border-[#34D399]/50 bg-[#11172A]/95 text-[#F8FAFC]",
            gold: "border-[#FBBF24]/60 bg-[#11172A]/95 text-[#FBBF24]",
            error: "border-[#FB7185]/50 bg-[#11172A]/95 text-[#FB7185]",
          }[t.variant];

          const Icon =
            t.variant === "success"
              ? CheckCircle2
              : t.variant === "gold"
                ? Trophy
                : t.variant === "error"
                  ? AlertCircle
                  : Info;

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-xl backdrop-blur-md",
                styles
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
