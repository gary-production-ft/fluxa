"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Play,
  Swords,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AchievementCard } from "@/components/ui/AchievementCard";
import { RankBadge, StreakCounter, XPBadge } from "@/components/ui/Badges";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/api";
import type { ActivityItem, Badge, Mission } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

export default function DashboardPage() {
  const user = useArenaStore((s) => s.user);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient.getDailyMissions(),
      apiClient.getRecentActivity(),
      apiClient.getBadges(),
    ]).then(([m, a, b]) => {
      setMissions(m);
      setActivity(a);
      setBadges(b);
      setLoading(false);
    });
  }, []);

  if (loading || !user) {
    return (
      <AppShell>
        <div className="space-y-6">
          <Skeleton className="h-36 w-full" />
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-64 lg:col-span-2" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </AppShell>
    );
  }

  const xpPercent = Math.round((user.xp / user.xpToNextLevel) * 100);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Player Profile Banner */}
        <GlassCard glow="violet" className="p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-xl font-extrabold text-[#080B16] shadow-lg">
                {user.avatarInitials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">
                    {user.name}
                  </h1>
                  <RankBadge title={user.rankTitle} level={user.level} />
                </div>
                <p className="mt-1 text-xs font-mono text-[#94A3B8]">
                  {user.handle} • {user.masteryPercent}% Overall Curriculum Mastery
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <XPBadge xp={user.xp} label={`/ ${user.xpToNextLevel} XP`} />
                  <StreakCounter days={user.streakDays} />
                </div>
              </div>
            </div>

            <div className="w-full max-w-sm space-y-2">
              <ProgressBar
                value={xpPercent}
                label={`Level ${user.level} Progress`}
                showPercent
                color="violet"
                size="lg"
              />
              <ProgressBar
                value={user.masteryPercent}
                label="Curriculum Mastery"
                showPercent
                color="cyan"
                size="sm"
              />
            </div>
          </div>
        </GlassCard>

        {/* Next Task + Daily Missions */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {/* Recommended Next Task */}
            <div className="solid-surface rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 px-3 py-1 text-xs font-semibold text-[#22D3EE]">
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  NEXT RECOMMENDED TASK
                </span>
                <span className="font-mono text-xs text-[#94A3B8]">
                  Level 1 • Dart Fundamentals
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-[#F8FAFC]">
                Control Flow & Collections
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
                Learn Dart 3 switch expressions, collection-if, spread operators,
                and solve 9 interactive Arena challenges.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/learn/dart-control-flow">
                  <Button variant="primary">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Start Lesson
                  </Button>
                </Link>
                <Link href="/practice/dart-variables-types">
                  <Button variant="secondary">
                    Practice Topic 1 Arena
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Boss Battle Teaser */}
            <GlassCard
              glow="gold"
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#FBBF24]">
                  <Swords className="h-4 w-4" aria-hidden="true" />
                  LEVEL 1 BOSS GATE
                </div>
                <h3 className="mt-1 text-lg font-bold text-[#F8FAFC]">
                  The Dart Guardian
                </h3>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  15 Questions • 20 Min Timer • 85% Pass • +500 XP Reward
                </p>
              </div>
              <Link href="/boss/boss-dart-guardian">
                <Button variant="gold">Challenge Boss</Button>
              </Link>
            </GlassCard>

            {/* Recent Activity */}
            <GlassCard>
              <h2 className="mb-4 text-base font-bold text-[#F8FAFC]">
                Recent Activity
              </h2>
              <div className="space-y-2.5">
                {activity.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#11172A]/75 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F8FAFC]">
                        {act.label}
                      </p>
                      <p className="text-xs text-[#94A3B8]">{act.timestamp}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#34D399]">
                      +{act.xpDelta} XP
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Right Column: Daily Missions & Badges */}
          <div className="space-y-6 lg:col-span-5">
            <GlassCard>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
                  <Target className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                  Daily Missions
                </h2>
                <span className="flex items-center gap-1 font-mono text-xs text-[#FBBF24]">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  Resets 00:00
                </span>
              </div>

              <div className="space-y-3.5">
                {missions.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-white/10 bg-[#11172A]/80 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2
                          className={
                            m.completed
                              ? "h-4 w-4 text-[#34D399]"
                              : "h-4 w-4 text-slate-500"
                          }
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-[#F8FAFC]">
                          {m.title}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#8B5CF6]">
                        +{m.xpReward} XP
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      {m.description}
                    </p>
                    <div className="mt-2.5">
                      <ProgressBar
                        value={(m.progress / m.target) * 100}
                        color={m.completed ? "success" : "cyan"}
                        size="sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Arena Badges
                </h2>
                <Link
                  href="/profile"
                  className="text-xs font-semibold text-[#22D3EE] hover:underline"
                >
                  View All →
                </Link>
              </div>
              <div className="space-y-3">
                {badges.slice(0, 3).map((b) => (
                  <AchievementCard key={b.id} badge={b} />
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
