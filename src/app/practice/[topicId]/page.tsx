"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BookmarkCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QuestionCard } from "@/components/ui/QuestionCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient, type SubmitAnswerInput } from "@/lib/api";
import type { Badge, Question, TopicSummary } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

function PracticeArenaContent() {
  const params = useParams<{ topicId: string }>();
  const router = useRouter();
  const topicId = params.topicId;

  const setUser = useArenaStore((s) => s.setUser);
  const pushToast = useArenaStore((s) => s.pushToast);
  const setLastTopicSummary = useArenaStore((s) => s.setLastTopicSummary);

  const [topic, setTopic] = useState<TopicSummary | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const [correctCount, setCorrectCount] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionBadges, setSessionBadges] = useState<Badge[]>([]);

  useEffect(() => {
    Promise.all([
      apiClient.getTopic(topicId),
      apiClient.getQuestionsForTopic(topicId),
    ]).then(([t, qs]) => {
      setTopic(t);
      setQuestions(qs);
      setLoading(false);
    });
  }, [topicId]);

  const handleSubmit = async (input: SubmitAnswerInput) => {
    const res = await apiClient.submitAnswer(input);
    setUser(res.updatedUser);
    if (res.isCorrect) {
      setCorrectCount((c) => c + 1);
      setSessionXp((x) => x + res.xpEarned);
    }
    if (res.unlockedBadges.length > 0) {
      setSessionBadges((prev) => [...prev, ...res.unlockedBadges]);
      res.unlockedBadges.forEach((b) =>
        pushToast({
          title: `Badge Unlocked: ${b.name}!`,
          description: b.description,
          variant: "gold",
        })
      );
    }
    return res;
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
    } else {
      setLastTopicSummary({
        topicId,
        topicTitle: topic?.title ?? "Dart Practice",
        correctCount,
        totalCount: questions.length,
        xpEarned: sessionXp,
        unlockedBadges: sessionBadges,
      });
      router.push(`/results/${topicId}`);
    }
  };

  return (
    <AppShell>
      {loading ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          title="No Questions Yet"
          description="This topic has no active Arena questions yet. Jump into Level 1 Dart Fundamentals!"
          action={
            <Link href="/roadmap">
              <Button variant="primary">Back to Roadmap</Button>
            </Link>
          }
        />
      ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Top Arena Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/learn/${topicId}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Review Lesson
            </Link>

            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[#94A3B8]">
                <BookmarkCheck
                  className="h-3.5 w-3.5 text-[#FBBF24]"
                  aria-hidden="true"
                />
                Mistake Notebook Auto-Save Active
              </span>
              <span className="font-mono font-semibold text-[#22D3EE]">
                {index + 1} / {questions.length}
              </span>
            </div>
          </div>

          <ProgressBar
            value={((index + 1) / questions.length) * 100}
            label={topic?.title ?? "Practice Arena"}
            showPercent
            color="violet"
          />

          <QuestionCard
            key={questions[index].id}
            question={questions[index]}
            onSubmit={handleSubmit}
            onNext={handleNext}
            isLast={index === questions.length - 1}
          />
        </div>
      )}
    </AppShell>
  );
}

export default function PracticeArenaPage() {
  return (
    <Suspense fallback={<AppShell><Skeleton className="h-80 w-full" /></AppShell>}>
      <PracticeArenaContent />
    </Suspense>
  );
}
