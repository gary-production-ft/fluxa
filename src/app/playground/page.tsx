"use client";

import React, { useEffect, useState } from "react";
import { Play, Send, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { CodeEditorPanel } from "@/components/ui/CodeEditorPanel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TestCaseList, type TestCaseView } from "@/components/ui/TestCaseList";
import { apiClient, type PlaygroundRunResult } from "@/lib/api";
import type { PlaygroundChallenge } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

export default function PlaygroundPage() {
  const pushToast = useArenaStore((s) => s.pushToast);

  const [challenges, setChallenges] = useState<PlaygroundChallenge[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<PlaygroundRunResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiClient.getPlaygroundChallenges().then((data) => {
      setChallenges(data);
      if (data[0]) {
        setSelectedId(data[0].id);
        setCode(data[0].starterCode);
      }
      setLoading(false);
    });
  }, []);

  const current = challenges.find((c) => c.id === selectedId) ?? null;

  const handleSelectChallenge = (id: string) => {
    const next = challenges.find((c) => c.id === id);
    if (!next) return;
    setSelectedId(id);
    setCode(next.starterCode);
    setRunResult(null);
  };

  const handleRun = async (isSubmit = false) => {
    if (!current) return;
    setRunning(true);
    try {
      const res = await apiClient.runPlaygroundCode(current.id, code);
      setRunResult(res);
      if (isSubmit) {
        pushToast({
          title: res.passed
            ? "All Test Cases Passed!"
            : "Some Test Cases Failed",
          description: res.consoleLog,
          variant: res.passed ? "success" : "error",
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const testCaseViews: TestCaseView[] = current
    ? current.testCases.map((tc) => {
        const matched = runResult?.results.find(
          (r) => r.testCaseId === tc.id
        );
        return {
          id: tc.id,
          name: tc.name,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          status: matched
            ? matched.passed
              ? "passed"
              : "failed"
            : "pending",
          actualOutput: matched?.actualOutput,
        };
      })
    : [];

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
              Monaco Dart Sandbox (Mock Runner)
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
              Code Playground
            </h1>
          </div>

          {challenges.length > 0 && (
            <label className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <span>Challenge:</span>
              <select
                value={selectedId}
                onChange={(e) => handleSelectChallenge(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-700 bg-[#11172A] px-3 text-sm text-[#F8FAFC]"
              >
                {challenges.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.difficulty})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {loading || !current ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Problem Statement & Test Cases */}
            <div className="space-y-5 lg:col-span-5">
              <div className="solid-surface rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {current.title}
                  </h2>
                  <span className="rounded-full bg-[#8B5CF6]/20 px-2.5 py-0.5 font-mono text-xs uppercase text-[#C4B5FD]">
                    {current.difficulty}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0]">
                  {current.description}
                </p>
              </div>

              <div className="solid-surface rounded-2xl p-5">
                <h3 className="mb-3 text-sm font-bold text-[#F8FAFC]">
                  Test Cases
                </h3>
                <TestCaseList cases={testCaseViews} />
              </div>

              {runResult && (
                <div className="rounded-2xl border border-slate-700/70 bg-[#0B1020] p-4 font-mono text-xs">
                  <div className="mb-1.5 flex items-center gap-2 text-[#94A3B8]">
                    <Terminal className="h-3.5 w-3.5 text-[#22D3EE]" />
                    <span>Console Output</span>
                  </div>
                  <p
                    className={
                      runResult.passed ? "text-[#34D399]" : "text-[#FB7185]"
                    }
                  >
                    {runResult.consoleLog}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Monaco Editor + Run/Submit */}
            <div className="space-y-4 lg:col-span-7">
              <CodeEditorPanel
                value={code}
                onChange={setCode}
                starterCode={current.starterCode}
                height="420px"
              />
              <div className="flex flex-wrap items-center justify-end gap-3">
                <Button
                  variant="secondary"
                  loading={running}
                  onClick={() => void handleRun(false)}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Run Tests
                </Button>
                <Button
                  variant="primary"
                  loading={running}
                  onClick={() => void handleRun(true)}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit Solution
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
