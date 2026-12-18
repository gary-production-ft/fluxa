"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, GitBranch, Lock, Swords } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { SkillNode } from "@/components/ui/SkillNode";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { CourseLevel } from "@/lib/schemas";

export default function RoadmapPage() {
  const [levels, setLevels] = useState<CourseLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    "lvl-0": true,
    "lvl-1": true,
    "lvl-2": true,
  });

  useEffect(() => {
    void apiClient.getRoadmap().then((data) => {
      setLevels(data);
      setLoading(false);
    });
  }, []);

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
              Skill Tree • 15 Levels
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F8FAFC]">
              Flutter Mastery Roadmap
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Complete prerequisite topics and defeat each Boss Gate to unlock
              higher tiers.
            </p>
          </div>
          <Link href="/boss/boss-dart-guardian">
            <Button variant="gold" size="sm">
              <Swords className="h-4 w-4" aria-hidden="true" />
              Level 1 Boss: The Dart Guardian
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : (
          <div className="relative space-y-5">
            {levels.map((lvl) => {
              const isOpen = Boolean(expanded[lvl.id]);
              return (
                <GlassCard
                  key={lvl.id}
                  glow={lvl.isUnlocked ? "violet" : "none"}
                  className={cn(!lvl.isUnlocked && "opacity-75")}
                >
                  <button
                    type="button"
                    onClick={() => toggle(lvl.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold",
                          lvl.isUnlocked
                            ? "bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-[#080B16]"
                            : "bg-white/[0.06] text-[#94A3B8]"
                        )}
                      >
                        L{lvl.levelNumber}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                            Level {lvl.levelNumber}: {lvl.title}
                          </h2>
                          {!lvl.isUnlocked && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-[#94A3B8]">
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              Locked
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">
                          {lvl.subtitle} • Badge: {lvl.badgeName}
                        </p>
                      </div>
                    </div>

                    {isOpen ? (
                      <ChevronDown className="h-5 w-5 shrink-0 text-[#94A3B8]" />
                    ) : (
                      <ChevronRight className="h-5 w-5 shrink-0 text-[#94A3B8]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-5 space-y-5 border-t border-white/10 pt-5">
                      {lvl.chapters.length === 0 ? (
                        <p className="text-xs font-mono text-[#94A3B8]">
                          Curriculum chapters unlock after clearing earlier
                          levels.
                        </p>
                      ) : (
                        lvl.chapters.map((ch) => (
                          <div key={ch.id} className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#22D3EE]">
                              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                              {ch.title}
                            </h3>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                              {ch.topics.map((topic) => (
                                <div key={topic.id} className="space-y-1.5">
                                  {topic.prerequisites.length > 0 && (
                                    <p className="text-[11px] font-mono text-[#94A3B8]">
                                      Requires:{" "}
                                      {topic.prerequisites.join(", ")}
                                    </p>
                                  )}
                                  <SkillNode topic={topic} />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}

                      {lvl.bossBattleId && (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#FBBF24]/40 bg-[#FBBF24]/10 p-4">
                          <div className="flex items-center gap-3">
                            <Swords
                              className="h-5 w-5 text-[#FBBF24]"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-bold text-[#F8FAFC]">
                                Level {lvl.levelNumber} Boss Gate: The Dart
                                Guardian
                              </p>
                              <p className="text-xs text-[#FDE68A]">
                                15 questions • 20 min • 85% pass • +500 XP
                              </p>
                            </div>
                          </div>
                          <Link href={`/boss/${lvl.bossBattleId}`}>
                            <Button variant="gold" size="sm">
                              Enter Boss Battle
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
