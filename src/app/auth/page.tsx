"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Tabs } from "@/components/ui/Tabs";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { ExperienceLevel, LearningGoal } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

const EXPERIENCE_OPTIONS: Array<{
  id: ExperienceLevel;
  label: string;
  desc: string;
}> = [
  {
    id: "complete_beginner",
    label: "Complete Beginner",
    desc: "New to Dart & programming. Start from Level 0.",
  },
  {
    id: "some_programming",
    label: "Some Programming",
    desc: "Know another language (JS, Python, Java). Jump into Dart.",
  },
  {
    id: "mobile_dev",
    label: "Mobile Developer",
    desc: "Built iOS/Android or React Native apps before.",
  },
  {
    id: "flutter_intermediate",
    label: "Flutter Intermediate",
    desc: "Comfortable with widgets; want state, architecture & speed.",
  },
];

const GOAL_OPTIONS: Array<{ id: LearningGoal; label: string }> = [
  { id: "build_apps", label: "Ship my own mobile apps" },
  { id: "get_job", label: "Land a Flutter Engineer role" },
  { id: "win_competitions", label: "Top the Arena Leaderboards" },
  { id: "master_architecture", label: "Master Clean Architecture & Testing" },
];

const MINI_ASSESSMENT = [
  {
    q: "Which keyword makes a Dart variable a compile-time constant?",
    options: ["var", "final", "const"],
    correct: 2,
  },
  {
    q: "What does `String? name` mean in Dart?",
    options: [
      "name can hold a String or null",
      "name is a constant",
      "name is a List of Strings",
    ],
    correct: 0,
  },
];

export default function AuthAndOnboardingPage() {
  const router = useRouter();
  const setUser = useArenaStore((s) => s.setUser);
  const pushToast = useArenaStore((s) => s.pushToast);

  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [step, setStep] = useState<"auth" | "onboarding">("auth");
  const [name, setName] = useState("Aria Vance");
  const [email, setEmail] = useState("aria@flutterarena.dev");
  const [password, setPassword] = useState("arena2026");

  const [experience, setExperience] =
    useState<ExperienceLevel>("some_programming");
  const [goal, setGoal] = useState<LearningGoal>("build_apps");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await apiClient.signIn(
        email,
        mode === "signup" ? name : undefined,
        password
      );
      setUser(user);
      if (mode === "login") {
        pushToast({
          title: `Welcome back, ${user.name}!`,
          variant: "success",
        });
        router.push("/dashboard");
      } else {
        setStep("onboarding");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFinishOnboarding = async () => {
    setLoading(true);
    try {
      const score = MINI_ASSESSMENT.reduce(
        (acc, item, idx) => (answers[idx] === item.correct ? acc + 1 : acc),
        0
      );
      const updated = await apiClient.completeOnboarding({
        experienceLevel: experience,
        learningGoal: goal,
        assessmentScore: score,
      });
      setUser(updated);
      pushToast({
        title: "Arena Profile Calibrated!",
        description:
          score >= 2
            ? "+100 Bonus XP awarded for acing the assessment."
            : "Your roadmap is ready.",
        variant: "gold",
      });
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] font-extrabold text-[#080B16]">
            FA
          </div>
          <span className="font-display text-xl font-bold text-[#F8FAFC]">
            FLUTTER ARENA
          </span>
        </div>

        {step === "auth" ? (
          <GlassCard glow="violet" className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">
                  {mode === "signup" ? "Create Arena Account" : "Player Sign In"}
                </h1>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Phase 1 mock session — instant access, no email verification.
                </p>
              </div>
              <Tabs
                options={[
                  { id: "signup", label: "Sign Up" },
                  { id: "login", label: "Sign In" },
                ]}
                value={mode}
                onChange={setMode}
              />
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {mode === "signup" && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                    Player Name
                  </span>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-4 text-sm text-[#F8FAFC]"
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  Email Address
                </span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-4 text-sm text-[#F8FAFC]"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  Password
                </span>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-4 text-sm text-[#F8FAFC]"
                />
              </label>

              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                {mode === "signup"
                  ? "Continue to Calibration"
                  : "Enter Dashboard"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </GlassCard>
        ) : (
          <GlassCard glow="cyan" className="space-y-6 p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#22D3EE]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  CALIBRATION
                </span>
                <h1 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
                  Tailor Your Arena Path
                </h1>
              </div>
              <Shield className="h-7 w-7 text-[#8B5CF6]" aria-hidden="true" />
            </div>

            {/* Experience Level */}
            <div>
              <h2 className="mb-2.5 text-sm font-semibold text-[#F8FAFC]">
                1. Current Experience Level
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setExperience(opt.id)}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-colors cursor-pointer",
                      experience === opt.id
                        ? "border-[#8B5CF6] bg-[#8B5CF6]/20"
                        : "border-slate-700/70 bg-[#11172A] hover:border-slate-500"
                    )}
                  >
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      {opt.label}
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Learning Goal */}
            <div>
              <h2 className="mb-2.5 text-sm font-semibold text-[#F8FAFC]">
                2. Primary Goal
              </h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={cn(
                      "flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-left text-xs font-medium cursor-pointer",
                      goal === g.id
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#F8FAFC]"
                        : "border-slate-700/70 bg-[#11172A] text-[#94A3B8]"
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0",
                        goal === g.id ? "text-[#22D3EE]" : "text-slate-600"
                      )}
                    />
                    <span>{g.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Skill Check */}
            <div>
              <h2 className="mb-2.5 text-sm font-semibold text-[#F8FAFC]">
                3. Quick Skill Check (+100 Bonus XP)
              </h2>
              <div className="space-y-3">
                {MINI_ASSESSMENT.map((item, qIdx) => (
                  <div
                    key={qIdx}
                    className="solid-surface rounded-xl p-4"
                  >
                    <p className="text-sm font-medium text-[#F8FAFC]">
                      {item.q}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {item.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                          }
                          className={cn(
                            "min-h-[40px] rounded-lg border px-3 text-xs font-medium cursor-pointer",
                            answers[qIdx] === oIdx
                              ? "border-[#8B5CF6] bg-[#8B5CF6]/25 text-[#F8FAFC]"
                              : "border-slate-700 bg-[#0B1020] text-[#94A3B8]"
                          )}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                loading={loading}
                onClick={handleFinishOnboarding}
              >
                Launch Into Arena
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
