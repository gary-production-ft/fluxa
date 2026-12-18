"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Trophy, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { LeaderboardRow } from "@/components/ui/LeaderboardRow";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { apiClient, type LeaderboardScope } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { LeaderboardEntry, Tournament } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

export default function CompetePage() {
  const pushToast = useArenaStore((s) => s.pushToast);

  const [scope, setScope] = useState<LeaderboardScope>("global");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  const handleScopeChange = (next: LeaderboardScope) => {
    setLoading(true);
    setScope(next);
  };

  useEffect(() => {
    let active = true;
    void apiClient.getLeaderboard(scope).then((data) => {
      if (!active) return;
      setEntries(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [scope]);

  useEffect(() => {
    void apiClient.getTournaments().then(setTournaments);
  }, []);

  const handleJoin = async (id: string) => {
    const updated = await apiClient.joinTournament(id);
    setTournaments((prev) => prev.map((t) => (t.id === id ? updated : t)));
    pushToast({
      title: `Joined ${updated.title}!`,
      description: `Compete for +${updated.prizeXp} XP.`,
      variant: "success",
    });
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
              Season 1 • Competitive Arena
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F8FAFC]">
              Leaderboards & Tournaments
            </h1>
          </div>

          <Tabs
            options={[
              { id: "global", label: "Global" },
              { id: "weekly", label: "Weekly" },
              { id: "friends", label: "Friends" },
              { id: "topic", label: "Top Streaks" },
            ]}
            value={scope}
            onChange={handleScopeChange}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-base font-bold text-[#F8FAFC]">
              Rankings ({scope.toUpperCase()})
            </h2>
            {loading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : (
              <div className="space-y-2.5">
                {entries.map((entry) => (
                  <LeaderboardRow key={entry.userId} entry={entry} />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Trophy className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
              Active Tournaments
            </h2>

            {tournaments.map((trn) => (
              <GlassCard key={trn.id} hoverable className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                      trn.status === "live"
                        ? "bg-[#34D399]/20 text-[#34D399]"
                        : trn.status === "upcoming"
                          ? "bg-[#22D3EE]/20 text-[#22D3EE]"
                          : "bg-white/10 text-[#94A3B8]"
                    )}
                  >
                    {trn.status}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#FBBF24]">
                    +{trn.prizeXp} XP Prize
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#F8FAFC]">
                    {trn.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#94A3B8]">{trn.theme}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {trn.participants} coders
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {trn.endsIn}
                  </span>
                </div>

                {trn.status !== "completed" && (
                  <Button
                    variant={trn.joined ? "secondary" : "primary"}
                    size="sm"
                    disabled={trn.joined}
                    onClick={() => void handleJoin(trn.id)}
                    className="w-full"
                  >
                    {trn.joined ? "Registered" : "Join Tournament"}
                  </Button>
                )}
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
