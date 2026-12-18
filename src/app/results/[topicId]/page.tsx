"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AchievementCard } from "@/components/ui/AchievementCard";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/api";
import type { Badge } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

function TopicResultsContent() {
  const params = useParams<{ topicId: string }>();
  const topicId = params.topicId;
  const reduced = useReducedMotion();

  const lastSummary = useArenaStore((s) => s.lastTopicSummary);
  const [allBadges, setAllBadges] = useState<Badge[]>([]);

  useEffect(() => {
    void apiClient.getBadges().then(setAllBadges);
  }, []);

  const summary =
    lastSummary && lastSummary.topicId === topicId
      ? lastSummary
      : {
          topicId,
          topicTitle: "Dart Fundamentals Arena",
          correctCount: 7,
          totalCount: 9,
          xpEarned: 215,
          unlockedBadges: allBadges.filter((b) => b.unlocked).slice(0, 2),
        };

  const accuracy = Math.round(
    (summary.correctCount / Math.max(1, summary.totalCount)) * 100
  );

  return (
    <AppShell>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl space-y-6"
      >
        <GlassCard glow="cyan" className="space-y-6 p-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#34D399]/20 text-[#34D399]">
            <Trophy className="h-8 w-8" aria-hidden="true" />
          </div>

          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
              Arena Complete
            </span>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-[#F8FAFC]">
              {summary.topicTitle}
            </h1>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Accuracy:{" "}
              <strong className="text-[#F8FAFC]">{accuracy}%</strong> (
              {summary.correctCount} of {summary.totalCount} solved)
            </p>
          </div>

          <ProgressBar
            value={accuracy}
            label="Session Accuracy"
            showPercent
            color={accuracy >= 80 ? "success" : "cyan"}
            size="lg"
          />

          <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-5 py-2 font-mono text-sm font-bold text-[#F8FAFC]">
            <Sparkles className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            +{summary.xpEarned} XP Earned
          </div>

          <div className="space-y-3 text-left">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#FBBF24]">
              Arena Achievements
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {(summary.unlockedBadges.length > 0
                ? summary.unlockedBadges
                : allBadges.slice(0, 4)
              ).map((b) => (
                <AchievementCard key={b.id} badge={b} />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href={`/practice/${topicId}`}>
              <Button variant="secondary">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Practice Again
              </Button>
            </Link>
            <Link href="/roadmap">
              <Button variant="primary">
                Continue Roadmap
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </GlassCard>
      </motion.div>
    </AppShell>
  );
}

export default function TopicResultsPage() {
  return (
    <Suspense fallback={<AppShell><Skeleton className="h-64 w-full" /></AppShell>}>
      <TopicResultsContent />
    </Suspense>
  );
}
