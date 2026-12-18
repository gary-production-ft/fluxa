"use client";

import React, { useEffect, useState } from "react";
import { CheckSquare, FolderGit2, Square } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/api";
import type { ProjectTask } from "@/lib/schemas";

export default function ProjectLabPage() {
  const [projects, setProjects] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiClient.getProjects().then((data) => {
      setProjects(data);
      setLoading(false);
    });
  }, []);

  const handleToggle = async (projectId: string, milestoneId: string) => {
    const updated = await apiClient.toggleProjectMilestone(
      projectId,
      milestoneId
    );
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? updated : p))
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#22D3EE]">
            Hands-On Capstone Builds
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#F8FAFC]">
            Project Lab
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Apply Dart & Flutter skills to real milestone-driven builds.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((prj) => {
              const done = prj.milestones.filter((m) => m.completed).length;
              const pct = Math.round(
                (done / Math.max(1, prj.milestones.length)) * 100
              );

              return (
                <GlassCard key={prj.id} glow="violet" className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs text-[#22D3EE]">
                        {prj.levelRange}
                      </span>
                      <h2 className="mt-1 flex items-center gap-2 font-display text-xl font-bold text-[#F8FAFC]">
                        <FolderGit2
                          className="h-5 w-5 text-[#8B5CF6]"
                          aria-hidden="true"
                        />
                        {prj.title}
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#FBBF24]/15 px-3 py-1 font-mono text-xs font-semibold text-[#FBBF24]">
                      +{prj.xpReward} XP
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#94A3B8]">
                    {prj.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {prj.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <ProgressBar
                    value={pct}
                    label="Build Milestones"
                    showPercent
                    color="cyan"
                  />

                  <div className="space-y-2 pt-1">
                    {prj.milestones.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => void handleToggle(prj.id, m.id)}
                        className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-white/10 bg-[#11172A]/85 px-3.5 py-2 text-left text-sm text-[#F8FAFC] hover:border-white/25 cursor-pointer"
                      >
                        {m.completed ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-[#34D399]" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                        )}
                        <span
                          className={
                            m.completed ? "line-through text-[#94A3B8]" : ""
                          }
                        >
                          {m.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
