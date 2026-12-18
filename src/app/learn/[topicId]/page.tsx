"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Sparkles,
  Terminal,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Lesson } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

function LessonContent() {
  const params = useParams<{ topicId: string }>();
  const router = useRouter();
  const topicId = params.topicId;

  const user = useArenaStore((s) => s.user);
  const setUser = useArenaStore((s) => s.setUser);
  const pushToast = useArenaStore((s) => s.pushToast);

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPredict, setSelectedPredict] = useState<number | null>(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    void apiClient.getLesson(topicId).then((data) => {
      setLesson(data);
      setLoading(false);
    });
  }, [topicId]);

  const isCompleted = user?.completedLessons.includes(topicId) ?? false;

  const handleCompleteAndPractice = async () => {
    setCompleting(true);
    try {
      const res = await apiClient.completeLesson(topicId);
      setUser(res.user);
      if (res.xpEarned > 0) {
        pushToast({
          title: `Lesson Complete! +${res.xpEarned} XP`,
          description: "Entering Practice Arena...",
          variant: "success",
        });
      }
      router.push(`/practice/${topicId}`);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <AppShell>
      {loading ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : !lesson ? (
        <EmptyState
          title="Lesson Coming Soon"
          description="This topic's interactive lesson is scheduled for the next content drop. Try Level 1 Dart Fundamentals!"
          action={
            <Link href="/roadmap">
              <Button variant="primary">Back to Roadmap</Button>
            </Link>
          }
        />
      ) : (
        <article className="mx-auto max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Roadmap
            </Link>
            <span className="font-mono text-xs text-[#22D3EE]">
              {lesson.estimatedMinutes} min • +{lesson.xpReward} XP
            </span>
          </div>

          {/* Solid High-Contrast Reading Header */}
          <header className="solid-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#8B5CF6]/20 px-3 py-1 font-mono text-xs font-semibold text-[#C4B5FD]">
                CONCEPT LESSON
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#34D399]/15 px-3 py-1 text-xs font-semibold text-[#34D399]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="mt-2 text-base text-[#94A3B8]">{lesson.subtitle}</p>
          </header>

          {/* Lesson Sections (Solid Surface for readability) */}
          {lesson.sections.map((sec) => (
            <section
              key={sec.id}
              className="solid-surface space-y-4 rounded-2xl p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                {sec.heading}
              </h2>
              <p className="text-base leading-relaxed text-[#E2E8F0]">
                {sec.body}
              </p>

              {sec.codeSnippet && (
                <div className="overflow-hidden rounded-xl border border-slate-700/70 bg-[#0B1020]">
                  <div className="flex items-center gap-2 border-b border-slate-800 bg-[#0F1629] px-4 py-2 text-xs font-mono text-[#94A3B8]">
                    <Terminal className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                    <span>snippet.dart</span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-[#E2E8F0]">
                    <code>{sec.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {sec.diagramNodes && (
                <div className="rounded-xl border border-[#22D3EE]/30 bg-[#0B1324] p-4">
                  <p className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                    <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                    {sec.diagramLabel ?? "Architecture Diagram"}
                  </p>
                  <div className="space-y-2">
                    {sec.diagramNodes.map((node, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-700/70 bg-[#11172A] px-3.5 py-2.5 font-mono text-xs text-[#F8FAFC]"
                      >
                        {node}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sec.callout && (
                <div
                  className={cn(
                    "rounded-xl border p-4 text-sm leading-relaxed",
                    sec.callout.type === "warning"
                      ? "border-[#FB7185]/40 bg-[#24101A] text-[#FECDD3]"
                      : sec.callout.type === "arena"
                        ? "border-[#8B5CF6]/45 bg-[#1B1333] text-[#DDD6FE]"
                        : "border-[#22D3EE]/35 bg-[#0D1E2A] text-[#BAE6FD]"
                  )}
                >
                  <strong className="font-semibold uppercase">
                    {sec.callout.type}:{" "}
                  </strong>
                  {sec.callout.text}
                </div>
              )}
            </section>
          ))}

          {/* Interactive Predict-the-Output Check */}
          <section className="solid-surface space-y-4 rounded-2xl border-[#8B5CF6]/40 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#22D3EE]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              INTERACTIVE CHECK • PREDICT THE OUTPUT
            </div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">
              {lesson.predictExample.prompt}
            </h2>
            <pre className="overflow-x-auto rounded-xl border border-slate-700/70 bg-[#0B1020] p-4 font-mono text-sm text-[#E2E8F0]">
              <code>{lesson.predictExample.code}</code>
            </pre>

            <div className="space-y-2">
              {lesson.predictExample.options.map((opt, idx) => {
                const chosen = selectedPredict === idx;
                const isCorrect = idx === lesson.predictExample.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPredict(idx)}
                    className={cn(
                      "flex min-h-[44px] w-full items-center rounded-xl border px-4 py-2.5 text-left text-sm cursor-pointer",
                      selectedPredict !== null && isCorrect
                        ? "border-[#34D399] bg-[#34D399]/15 text-[#F8FAFC]"
                        : chosen && !isCorrect
                          ? "border-[#FB7185] bg-[#FB7185]/15 text-[#F8FAFC]"
                          : "border-slate-700 bg-[#0D1324] text-[#E2E8F0] hover:border-slate-500"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selectedPredict !== null && (
              <div
                aria-live="polite"
                className="rounded-xl border border-slate-700 bg-[#0B1020] p-4 text-sm text-[#E2E8F0]"
              >
                <strong
                  className={
                    selectedPredict === lesson.predictExample.correctIndex
                      ? "text-[#34D399]"
                      : "text-[#FB7185]"
                  }
                >
                  {selectedPredict === lesson.predictExample.correctIndex
                    ? "Spot on! "
                    : "Not quite — "}
                </strong>
                {lesson.predictExample.explanation}
              </div>
            )}
          </section>

          {/* Footer CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
            <Link href={`/practice/${topicId}`}>
              <Button variant="secondary">Skip to Practice Arena</Button>
            </Link>
            <Button
              variant="primary"
              size="lg"
              loading={completing}
              onClick={handleCompleteAndPractice}
            >
              Complete Lesson & Enter Arena
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </article>
      )}
    </AppShell>
  );
}

export default function LessonPage() {
  return (
    <Suspense fallback={<AppShell><Skeleton className="h-64 w-full" /></AppShell>}>
      <LessonContent />
    </Suspense>
  );
}
