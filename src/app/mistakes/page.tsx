"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { QuestionCard } from "@/components/ui/QuestionCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient, type SubmitAnswerInput } from "@/lib/api";
import type { MistakeEntry, Question } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

export default function MistakeNotebookPage() {
  const setUser = useArenaStore((s) => s.setUser);
  const pushToast = useArenaStore((s) => s.pushToast);

  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [retryTarget, setRetryTarget] = useState<{
    mistake: MistakeEntry;
    question: Question;
  } | null>(null);

  useEffect(() => {
    Promise.all([apiClient.getMistakes(), apiClient.getAllQuestions()]).then(
      ([m, qs]) => {
        setMistakes(m);
        setQuestions(qs);
        setLoading(false);
      }
    );
  }, []);

  const openRetry = (mistake: MistakeEntry) => {
    const q = questions.find((item) => item.id === mistake.questionId);
    if (!q) {
      pushToast({
        title: "Question preview unavailable",
        description: "Navigate to the topic arena to retry.",
        variant: "info",
      });
      return;
    }
    setRetryTarget({ mistake, question: q });
  };

  const handleRetrySubmit = async (input: SubmitAnswerInput) => {
    const res = await apiClient.submitAnswer(input);
    setUser(res.updatedUser);
    if (res.isCorrect && retryTarget) {
      await apiClient.resolveMistake(retryTarget.mistake.id);
      setMistakes((prev) =>
        prev.map((m) =>
          m.id === retryTarget.mistake.id ? { ...m, resolved: true } : m
        )
      );
      pushToast({
        title: "Mistake Resolved!",
        description: "Great recovery — marked as mastered.",
        variant: "success",
      });
    }
    return res;
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#FBBF24]">
            Auto-Captured Review Queue
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F8FAFC]">
            Mistake Notebook
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Every wrong answer is saved with its solution and explanation. Retry
            until zero mistakes remain.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : mistakes.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="Clean Slate!"
            description="You have no unresolved mistakes right now. Keep pushing in the Practice Arena."
            action={
              <Link href="/roadmap">
                <Button variant="primary">Go to Roadmap</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {mistakes.map((m) => (
              <div
                key={m.id}
                className="solid-surface rounded-2xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#8B5CF6]/20 px-2.5 py-1 font-mono text-xs font-semibold text-[#C4B5FD]">
                      {m.topicTitle}
                    </span>
                    <span className="font-mono text-xs text-[#94A3B8]">
                      {m.createdAt}
                    </span>
                  </div>
                  {m.resolved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#34D399]/15 px-3 py-1 text-xs font-semibold text-[#34D399]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolved
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openRetry(m)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry Question
                    </Button>
                  )}
                </div>

                <h2 className="mt-3 text-base font-semibold text-[#F8FAFC]">
                  {m.questionPrompt}
                </h2>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#FB7185]/35 bg-[#24101A] p-3 text-xs">
                    <span className="block font-mono uppercase text-[#FB7185]">
                      Your Answer
                    </span>
                    <span className="mt-1 block text-[#F8FAFC]">
                      {m.userAnswer}
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#34D399]/35 bg-[#0B221D] p-3 text-xs">
                    <span className="block font-mono uppercase text-[#34D399]">
                      Correct Answer
                    </span>
                    <span className="mt-1 block text-[#F8FAFC]">
                      {m.correctAnswer}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                  <strong className="text-[#F8FAFC]">Explanation: </strong>
                  {m.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(retryTarget)}
        onClose={() => setRetryTarget(null)}
        title="Retry Question"
        className="max-w-2xl"
      >
        {retryTarget && (
          <QuestionCard
            key={retryTarget.question.id}
            question={retryTarget.question}
            onSubmit={handleRetrySubmit}
            onNext={() => setRetryTarget(null)}
            nextLabel="Done"
          />
        )}
      </Modal>
    </AppShell>
  );
}
