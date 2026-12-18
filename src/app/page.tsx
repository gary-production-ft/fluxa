"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Code2,
  Cpu,
  Flame,
  Layers,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { LeaderboardRow } from "@/components/ui/LeaderboardRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { RankBadge, StreakCounter, XPBadge } from "@/components/ui/Badges";
import { apiClient } from "@/lib/api";
import type { CourseLevel, LeaderboardEntry } from "@/lib/schemas";

const FEATURES = [
  {
    icon: Layers,
    title: "15-Level Skill Tree",
    desc: "Progress from Level 0 Developer Foundation to Level 14 Professional Projects with crystal-clear prerequisites.",
    accent: "text-[#8B5CF6]",
  },
  {
    icon: Code2,
    title: "9 Interactive Question Modes",
    desc: "Master Dart & Flutter via Predict Output, Find the Error, Fill Code, Debugging, UI Challenges, and Monaco Code Writing.",
    accent: "text-[#22D3EE]",
  },
  {
    icon: Swords,
    title: "Timed Boss Battles",
    desc: "Face gatekeepers like The Dart Guardian—15 questions, 20 minutes, 85% pass threshold, and +500 XP rewards.",
    accent: "text-[#FBBF24]",
  },
  {
    icon: ShieldCheck,
    title: "Auto Mistake Notebook",
    desc: "Every wrong answer is captured with the exact solution and explanation so you can retry and lock in mastery.",
    accent: "text-[#34D399]",
  },
];

export default function LandingPage() {
  const reduced = useReducedMotion();
  const [levels, setLevels] = useState<CourseLevel[]>([]);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    void apiClient.getRoadmap().then(setLevels);
    void apiClient.getLeaderboard("global").then((list) => setLeaders(list.slice(0, 4)));
  }, []);

  return (
    <div className="min-h-screen bg-[#080B16] text-[#F8FAFC]">
      {/* Subtle radial arena glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_65%)]"
      />

      {/* Top Navigation */}
      <header className="glass-panel sticky top-0 z-30 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] font-extrabold text-[#080B16]">
              FA
            </div>
            <div>
              <span className="font-display text-base font-bold tracking-tight">
                FLUTTER ARENA
              </span>
              <span className="hidden text-[11px] font-mono text-[#22D3EE] sm:block">
                Learn. Code. Compete.
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-[#94A3B8] md:flex">
            <a href="#features" className="hover:text-[#F8FAFC]">
              Features
            </a>
            <a href="#curriculum" className="hover:text-[#F8FAFC]">
              Curriculum
            </a>
            <a href="#rankings" className="hover:text-[#F8FAFC]">
              Rankings
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/auth">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                Enter Arena
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3.5 py-1 text-xs font-semibold text-[#22D3EE]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Season 1 • Dart 3 & Flutter Engineering
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
              Master Flutter in a{" "}
              <span className="bg-gradient-to-r from-[#8B5CF6] via-[#22D3EE] to-[#34D399] bg-clip-text text-transparent">
                Futuristic Coding Arena
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              Forget passive video playlists. Learn Dart & Flutter through
              bite-sized concept breakdowns, 9 interactive challenge types, a
              built-in Monaco code playground, timed Boss Battles, and live
              XP leaderboards.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/auth">
                <Button variant="primary" size="lg">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/roadmap">
                <Button variant="secondary" size="lg">
                  Explore 15-Level Roadmap
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-xs font-mono text-[#94A3B8]">
              <span className="flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
                15 Structured Levels
              </span>
              <span className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                Daily Streaks & Missions
              </span>
              <span className="flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                Global & Weekly Arenas
              </span>
            </div>
          </motion.div>

          {/* Hero Live HUD Preview */}
          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <GlassCard glow="violet" className="space-y-5 p-6">
              <div className="flex items-center justify-between">
                <RankBadge title="Dart Tactician" level={1} />
                <StreakCounter days={5} />
              </div>

              <div className="rounded-xl border border-slate-700/70 bg-[#0B1020] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                <div className="mb-2 flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span>boss_guardian.dart</span>
                  <span className="text-[#34D399]">Sound Null Safety</span>
                </div>
                <pre className="overflow-x-auto">
                  <code>{`String? rank;
rank ??= 'Widget Apprentice';
final bonus = switch (rank) {
  'Dart Tactician' => 500,
  _ => 150,
};`}</code>
                </pre>
              </div>

              <ProgressBar
                value={72}
                label="Level 1 • Dart Fundamentals"
                showPercent
                color="cyan"
              />

              <div className="flex items-center justify-between pt-1">
                <XPBadge xp={420} />
                <Link
                  href="/boss/boss-dart-guardian"
                  className="text-xs font-semibold text-[#FBBF24] hover:underline"
                >
                  Challenge The Dart Guardian →
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        </section>

        {/* Features Grid */}
        <section id="features" className="mt-20">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Built for Active Mastery
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Every screen is engineered to turn syntax into muscle memory.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <GlassCard key={f.title} hoverable className="flex flex-col">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06]">
                    <Icon className={`h-5 w-5 ${f.accent}`} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[#F8FAFC]">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                    {f.desc}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* Course Preview (15 Levels) */}
        <section id="curriculum" className="mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                The 15-Level Flutter Skill Tree
              </h2>
              <p className="mt-2 text-sm text-[#94A3B8]">
                From Level 0 Developer Foundation to Level 14 Professional Projects.
              </p>
            </div>
            <Link href="/roadmap">
              <Button variant="secondary" size="sm">
                View Full Skill Tree
              </Button>
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {levels.slice(0, 6).map((lvl) => (
              <div
                key={lvl.id}
                className="solid-surface flex items-start gap-3.5 rounded-2xl p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/20 font-mono text-sm font-bold text-[#C4B5FD]">
                  L{lvl.levelNumber}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-[#F8FAFC]">
                      {lvl.title}
                    </h3>
                    {lvl.isUnlocked && (
                      <span className="rounded-full bg-[#34D399]/15 px-2 py-0.5 text-[10px] font-semibold text-[#34D399]">
                        OPEN
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#94A3B8]">{lvl.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Rankings Preview */}
        <section id="rankings" className="mt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Live Arena Rankings
              </h2>
              <p className="mt-2 text-sm text-[#94A3B8]">
                Earn XP from lessons, zero-hint streaks, and Boss Battles.
              </p>
            </div>
            <Link href="/compete">
              <Button variant="ghost" size="sm">
                Full Leaderboards →
              </Button>
            </Link>
          </div>
          <div className="space-y-2.5">
            {leaders.map((entry) => (
              <LeaderboardRow key={entry.userId} entry={entry} />
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mt-20">
          <GlassCard
            glow="cyan"
            className="flex flex-col items-center justify-between gap-6 p-8 text-center md:flex-row md:text-left"
          >
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                Ready to defeat The Dart Guardian?
              </h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Jump straight into Level 1 Dart Fundamentals or take the 60-second
                onboarding assessment.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth">
                <Button variant="gold" size="lg">
                  Create Player Profile
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="secondary" size="lg">
                  Open Dashboard
                </Button>
              </Link>
            </div>
          </GlassCard>
        </section>
      </main>
    </div>
  );
}
