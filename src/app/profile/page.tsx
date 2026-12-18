"use client";

import React, { useEffect, useState } from "react";
import { Award, History, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AchievementCard } from "@/components/ui/AchievementCard";
import { RankBadge, StreakCounter, XPBadge } from "@/components/ui/Badges";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/api";
import type { ActivityItem, Badge } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

export default function ProfilePage() {
  const user = useArenaStore((s) => s.user);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [history, setHistory] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiClient.getBadges(), apiClient.getRecentActivity()]).then(
      ([b, h]) => {
        setBadges(b);
        setHistory(h);
        setLoading(false);
      }
    );
  }, []);

  if (loading || !user) {
    return (
      <AppShell>
        <Skeleton className="h-64 w-full" />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <GlassCard glow="violet" className="p-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-xl font-extrabold text-[#080B16]">
                {user.avatarInitials}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">
                  {user.name}
                </h1>
                <p className="text-xs font-mono text-[#94A3B8]">
                  {user.handle} • {user.email}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <RankBadge title={user.rankTitle} level={user.level} />
                  <XPBadge xp={user.xp} />
                  <StreakCounter days={user.streakDays} />
                </div>
              </div>
            </div>

            <div className="w-full max-w-xs">
              <ProgressBar
                value={user.masteryPercent}
                label="Curriculum Mastery"
                showPercent
                color="cyan"
              />
            </div>
          </div>
        </GlassCard>

        {/* Badges */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#F8FAFC]">
            <Award className="h-5 w-5 text-[#FBBF24]" aria-hidden="true" />
            Achievements & Badges ({badges.filter((b) => b.unlocked).length}/
            {badges.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((b) => (
              <AchievementCard key={b.id} badge={b} />
            ))}
          </div>
        </section>

        {/* Certificates & Learning History */}
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard>
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <ShieldCheck
                className="h-4 w-4 text-[#34D399]"
                aria-hidden="true"
              />
              Earned Certificates
            </h2>
            <div className="space-y-3">
              {user.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="flex items-center justify-between rounded-xl border border-[#34D399]/35 bg-[#0D1A1A] p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#F8FAFC]">
                      {cert.title}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#94A3B8]">
                      Issued {cert.issuedAt}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#34D399]/20 px-2.5 py-1 font-mono text-xs font-semibold text-[#34D399]">
                    L{cert.levelNumber}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <History className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
              Learning History
            </h2>
            <div className="space-y-2.5">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#11172A]/80 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#F8FAFC]">{item.label}</p>
                    <p className="text-xs text-[#94A3B8]">{item.timestamp}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#34D399]">
                    +{item.xpDelta} XP
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </AppShell>
  );
}
