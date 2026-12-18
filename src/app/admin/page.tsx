"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { apiClient } from "@/lib/api";
import type { Lesson, Question } from "@/lib/schemas";
import { useArenaStore } from "@/store/useArenaStore";

export default function AdminPage() {
  const pushToast = useArenaStore((s) => s.pushToast);

  const [tab, setTab] = useState<"questions" | "lessons">("questions");
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState("[]");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [topicId, setTopicId] = useState("dart-variables-types");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
    "medium"
  );
  const [optionsText, setOptionsText] = useState(
    "Option A\nOption B\nOption C\nOption D"
  );
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");

  useEffect(() => {
    Promise.all([
      apiClient.getAllLessons(),
      apiClient.getAllQuestions(),
    ]).then(([l, q]) => {
      setLessons(l);
      setQuestions(q);
      setLoading(false);
    });
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setPrompt("");
    setTopicId("dart-variables-types");
    setDifficulty("medium");
    setOptionsText("const\nfinal\nvar\nlate");
    setCorrectIndex(0);
    setExplanation("Explain why this answer is correct.");
    setModalOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditingId(q.id);
    setPrompt(q.prompt);
    setTopicId(q.topicId);
    setDifficulty(q.difficulty);
    if ("options" in q) {
      setOptionsText(q.options.join("\n"));
      setCorrectIndex(q.correctIndex);
    } else {
      setOptionsText("Option A\nOption B");
      setCorrectIndex(0);
    }
    setExplanation(q.explanation);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = optionsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const newQuestion: Question = {
      id: editingId ?? `q-custom-${Date.now()}`,
      topicId,
      type: "mcq",
      difficulty,
      prompt,
      options: opts.length >= 2 ? opts : ["Option A", "Option B"],
      correctIndex: Math.min(correctIndex, Math.max(0, opts.length - 1)),
      hint: "Review the Level 1 lesson notes.",
      explanation,
      xpValue: 25,
    };

    const saved = await apiClient.upsertQuestion(newQuestion);
    setQuestions((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      return exists
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...prev];
    });
    setModalOpen(false);
    pushToast({
      title: editingId ? "Question Updated" : "Question Created",
      description: "Saved via ApiClient.",
      variant: "success",
    });
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(bulkJson) as Question[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error("Provide a non-empty JSON array.");
      }
      for (const item of parsed) {
        const saved = await apiClient.upsertQuestion(item);
        setQuestions((prev) => [saved, ...prev]);
      }
      setBulkOpen(false);
      pushToast({
        title: `Imported ${parsed.length} Questions`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Bulk Import Failed",
        description: err instanceof Error ? err.message : "Invalid JSON",
        variant: "error",
      });
    }
  };

  const filteredQuestions = questions.filter(
    (q) =>
      q.prompt.toLowerCase().includes(search.toLowerCase()) ||
      q.type.toLowerCase().includes(search.toLowerCase()) ||
      q.topicId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#8B5CF6]">
              Content Studio Shell (UI Only)
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F8FAFC]">
              Admin Panel
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Tabs
              options={[
                { id: "questions", label: "Question Bank", count: questions.length },
                { id: "lessons", label: "Lessons", count: lessons.length },
              ]}
              value={tab}
              onChange={setTab}
            />
            {tab === "questions" && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setBulkOpen(true)}
                >
                  Bulk Import JSON
                </Button>
                <Button variant="primary" size="sm" onClick={openCreate}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New Question
                </Button>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : tab === "questions" ? (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by prompt, type, or topic..."
                aria-label="Search questions"
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#11172A] pl-10 pr-4 text-sm text-[#F8FAFC] placeholder:text-slate-500"
              />
            </div>

            <div className="solid-surface overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700/70 bg-[#0D1324] text-xs font-mono uppercase text-[#94A3B8]">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Topic</th>
                    <th className="px-4 py-3">Prompt</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredQuestions.map((q) => (
                    <tr key={q.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-mono text-xs text-[#22D3EE]">
                        {q.type}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#94A3B8]">
                        {q.topicId}
                      </td>
                      <td className="max-w-md truncate px-4 py-3 text-[#F8FAFC]">
                        {q.prompt}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs uppercase text-[#FBBF24]">
                        {q.difficulty}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(q)}
                          aria-label={`Edit question ${q.id}`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {lessons.map((les) => (
              <div key={les.id} className="solid-surface rounded-2xl p-5">
                <span className="font-mono text-xs text-[#22D3EE]">
                  {les.topicId}
                </span>
                <h2 className="mt-1 text-base font-bold text-[#F8FAFC]">
                  {les.title}
                </h2>
                <p className="mt-1 text-xs text-[#94A3B8]">{les.subtitle}</p>
                <div className="mt-4 flex items-center justify-between font-mono text-xs text-[#94A3B8]">
                  <span>{les.sections.length} sections</span>
                  <span className="text-[#34D399]">+{les.xpReward} XP</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Question" : "Create MCQ Question"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs text-[#94A3B8]">Topic ID</span>
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3 text-sm text-[#F8FAFC]"
            >
              <option value="dart-variables-types">dart-variables-types</option>
              <option value="dart-control-flow">dart-control-flow</option>
              <option value="dart-functions-null-safety">
                dart-functions-null-safety
              </option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[#94A3B8]">Prompt</span>
            <textarea
              required
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0B1020] p-3 text-sm text-[#F8FAFC]"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-[#94A3B8]">
                Difficulty
              </span>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as "easy" | "medium" | "hard")
                }
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3 text-sm text-[#F8FAFC]"
              >
                <option value="easy">easy</option>
                <option value="medium">medium</option>
                <option value="hard">hard</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[#94A3B8]">
                Correct Option Index (0-based)
              </span>
              <input
                type="number"
                min={0}
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3 text-sm text-[#F8FAFC]"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs text-[#94A3B8]">
              Options (one per line)
            </span>
            <textarea
              rows={3}
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0B1020] p-3 font-mono text-xs text-[#F8FAFC]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[#94A3B8]">
              Explanation
            </span>
            <input
              required
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3 text-sm text-[#F8FAFC]"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Question
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Bulk Import Questions (JSON)"
      >
        <form onSubmit={handleBulkImport} className="space-y-4">
          <textarea
            rows={8}
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            placeholder='[{"id":"q-bulk-1","topicId":"dart-variables-types","type":"mcq","difficulty":"easy","prompt":"...","options":["A","B"],"correctIndex":0,"hint":"...","explanation":"...","xpValue":20}]'
            className="w-full rounded-xl border border-slate-700 bg-[#0B1020] p-3 font-mono text-xs text-[#F8FAFC]"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setBulkOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Import Questions
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
