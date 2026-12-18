"use client";

import React from "react";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TestCaseView {
  id: string;
  name: string;
  input: string;
  expectedOutput: string;
  status?: "pending" | "passed" | "failed";
  actualOutput?: string;
}

export function TestCaseList({ cases }: { cases: TestCaseView[] }) {
  return (
    <div className="space-y-2.5">
      {cases.map((tc) => {
        const status = tc.status ?? "pending";
        return (
          <div
            key={tc.id}
            className={cn(
              "rounded-xl border p-3.5 transition-colors",
              status === "passed"
                ? "border-[#34D399]/40 bg-[#0D1A1A]"
                : status === "failed"
                  ? "border-[#FB7185]/45 bg-[#1D1018]"
                  : "border-slate-700/60 bg-[#11172A]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {status === "passed" ? (
                  <CheckCircle2
                    className="h-4 w-4 text-[#34D399]"
                    aria-hidden="true"
                  />
                ) : status === "failed" ? (
                  <XCircle
                    className="h-4 w-4 text-[#FB7185]"
                    aria-hidden="true"
                  />
                ) : (
                  <CircleDashed
                    className="h-4 w-4 text-[#94A3B8]"
                    aria-hidden="true"
                  />
                )}
                <span className="text-sm font-medium text-[#F8FAFC]">
                  {tc.name}
                </span>
              </div>
              <span className="font-mono text-[11px] uppercase text-[#94A3B8]">
                {status}
              </span>
            </div>
            <div className="mt-2 grid gap-1.5 font-mono text-xs text-[#94A3B8] sm:grid-cols-2">
              <div>
                <span className="text-slate-400">Input: </span>
                <span className="text-[#F8FAFC]">{tc.input}</span>
              </div>
              <div>
                <span className="text-slate-400">Expected: </span>
                <span className="text-[#22D3EE]">{tc.expectedOutput}</span>
              </div>
            </div>
            {tc.actualOutput && status === "failed" && (
              <p className="mt-1.5 font-mono text-xs text-[#FB7185]">
                Actual: {tc.actualOutput}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
