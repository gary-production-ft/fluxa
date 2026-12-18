"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Crown,
  ShieldAlert,
  Sparkles,
  Swords,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AchievementCard } from "@/components/ui/AchievementCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QuestionCard } from "@/components/ui/QuestionCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Timer } from "@/components/ui/Timer";
import {
  apiClient,
  type BossBattleResult,
  type SubmitAnswerInput,
  type SubmitAnswerResult,
} from "@/lib/api";
import type { BossBattle } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

function BossBattleContent() {
  const params = useParams<{ battleId: string }>();
  const battleId = params.battleId;
  const reduced = useReducedMotion();

  const setUser = useArenaStore((s) => s.setUser);
  const pushToast = useArenaStore((s) => s.pushToast);

  const [battle, setBattle] = useState<BossBattle | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<"briefing" | "combat" | "result">(
    "briefing"
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, SubmitAnswerInput>>({});
  const [remainingSec, setRemainingSec] = useState(1200);
  const [bossResult, setBossResult] = useState<BossBattleResult | null>(null);

  useEffect(() => {
    void apiClient.getBossBattle(battleId).then((b) => {
      setBattle(b);
      if (b) setRemainingSec(b.durationSeconds);
      setLoading(false);
    });
  }, [battleId]);

  const finishBattle = useCallback(
    async (finalAnswers: Record<string, SubmitAnswerInput>) => {
      if (!battle) return;
      const res = await apiClient.submitBossBattle({
        battleId: battle.id,
        answers: finalAnswers,
        timeRemainingSeconds: remainingSec,
      });
      setBossResult(res);
      setUser(res.updatedUser);
      setPhase("result");
      if (res.passed) {
        pushToast({
          title: `Victory! +${res.xpEarned} XP`,
          description: "Level 2: Object-Oriented Dart is now unlocked!",
          variant: "gold",
        });
      }
    },
    [battle, remainingSec, setUser, pushToast]
  );

  const handleQuestionSubmit = async (
    input: SubmitAnswerInput
  ): Promise<SubmitAnswerResult> => {
    const res = await apiClient.submitAnswer(input);
    setAnswers((prev) => ({ ...prev, [input.questionId]: input }));
    return res;
  };

  const handleNext = () => {
    if (!battle) return;
    if (index + 1 < battle.questions.length) {
      setIndex((i) => i + 1);
    } else {
      void finishBattle(answers);
    }
  };

  return (
    <AppShell>
      {loading ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="h-48 w-full" />
        </div>
      ) : !battle ? (
        <EmptyState
          title="Boss Not Found"
          description="This Boss Gate is not available yet."
          action={
            <Link href="/roadmap">
              <Button variant="primary">Return to Roadmap</Button>
            </Link>
          }
        />
      ) : phase === "briefing" ? (
        <div className="mx-auto max-w-2xl">
          <GlassCard glow="gold" className="space-y-6 p-7 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBBF24]/20 text-[#FBBF24]">
              <Swords className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#FBBF24]">
                Level {battle.levelNumber} Boss Gate
              </span>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-[#F8FAFC]">
                {battle.title}
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8]">{battle.subtitle}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="solid-surface rounded-xl p-3">
                <p className="font-mono text-lg font-bold text-[#F8FAFC]">
                  {battle.questions.length}
                </p>
                <p className="text-xs text-[#94A3B8]">Questions</p>
              </div>
              <div className="solid-surface rounded-xl p-3">
                <p className="font-mono text-lg font-bold text-[#22D3EE]">
                  {Math.round(battle.durationSeconds / 60)} min
                </p>
                <p className="text-xs text-[#94A3B8]">Time Limit</p>
              </div>
              <div className="solid-surface rounded-xl p-3">
                <p className="font-mono text-lg font-bold text-[#FBBF24]">
                  {battle.passScorePercent}%
                </p>
                <p className="text-xs text-[#94A3B8]">Pass Score</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-3.5 text-sm text-[#FDE68A]">
              Reward on Victory: <strong>+{battle.xpReward} XP</strong> +{" "}
              <strong>Dart Guardian Slayer</strong> Badge + Unlock Level 2
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/roadmap">
                <Button variant="ghost">Retreat to Roadmap</Button>
              </Link>
              <Button
                variant="gold"
                size="lg"
                onClick={() => setPhase("combat")}
              >
                Begin Boss Battle
              </Button>
            </div>
          </GlassCard>
        </div>
      ) : phase === "combat" ? (
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Boss HUD */}
          <GlassCard glow="gold" className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert
                  className="h-5 w-5 text-[#FBBF24]"
                  aria-hidden="true"
                />
                <div>
                  <h1 className="text-sm font-bold text-[#F8FAFC]">
                    {battle.title}
                  </h1>
                  <p className="font-mono text-xs text-[#94A3B8]">
                    Question {index + 1} of {battle.questions.length} • Target{" "}
                    {battle.passScorePercent}%
                  </p>
                </div>
              </div>

              <Timer
                initialSeconds={battle.durationSeconds}
                onTick={setRemainingSec}
                onExpire={() => void finishBattle(answers)}
              />
            </div>
            <div className="mt-3">
              <ProgressBar
                value={((index + 1) / battle.questions.length) * 100}
                color="gold"
                size="sm"
              />
            </div>
          </GlassCard>

          <QuestionCard
            key={battle.questions[index].id}
            question={battle.questions[index]}
            onSubmit={handleQuestionSubmit}
            onNext={handleNext}
            isLast={index === battle.questions.length - 1}
            nextLabel={
              index === battle.questions.length - 1
                ? "Finish Boss Battle"
                : "Next Boss Strike"
            }
          />
        </div>
      ) : (
        bossResult && (
          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto max-w-2xl"
          >
            <GlassCard
              glow={bossResult.passed ? "gold" : "violet"}
              className="space-y-6 p-7 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.08]">
                {bossResult.passed ? (
                  <Crown
                    className="h-9 w-9 text-[#FBBF24]"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="h-9 w-9 text-[#FB7185]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl font-extrabold text-[#F8FAFC]">
                  {bossResult.passed
                    ? "Boss Defeated!"
                    : "The Dart Guardian Held the Gate"}
                </h1>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  You scored{" "}
                  <strong className="text-[#F8FAFC]">
                    {bossResult.scorePercent}%
                  </strong>{" "}
                  ({bossResult.correctCount}/{bossResult.totalQuestions}{" "}
                  correct). Required: {battle.passScorePercent}%.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/20 px-4 py-2 font-mono text-sm font-bold text-[#F8FAFC]">
                <Sparkles
                  className="h-4 w-4 text-[#FBBF24]"
                  aria-hidden="true"
                />
                +{bossResult.xpEarned} XP Earned
              </div>

              {bossResult.unlockedBadges.length > 0 && (
                <div className="space-y-2 text-left">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#FBBF24]">
                    Rewards Unlocked
                  </p>
                  {bossResult.unlockedBadges.map((b) => (
                    <AchievementCard key={b.id} badge={b} />
                  ))}
                </div>
              )}

              {bossResult.passed && (
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#34D399]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Level 2: Object-Oriented Dart Unlocked!
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {!bossResult.passed && (
                  <Button
                    variant="gold"
                    onClick={() => {
                      setIndex(0);
                      setAnswers({});
                      setPhase("combat");
                    }}
                  >
                    Retry Boss Battle
                  </Button>
                )}
                <Link href="/roadmap">
                  <Button variant="primary">Return to Roadmap</Button>
                </Link>
                <Link href="/mistakes">
                  <Button variant="secondary">Review Mistake Notebook</Button>
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        )
      )}
    </AppShell>
  );
}

export default function BossBattlePage() {
  return (
    <Suspense fallback={<AppShell><Skeleton className="h-48 w-full" /></AppShell>}>
      <BossBattleContent />
    </Suspense>
  );
}
