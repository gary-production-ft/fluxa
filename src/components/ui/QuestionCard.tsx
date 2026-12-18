"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Lightbulb,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CodeEditorPanel } from "@/components/ui/CodeEditorPanel";
import type { SubmitAnswerInput, SubmitAnswerResult } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Question } from "@/lib/schemas";

const TYPE_LABELS: Record<Question["type"], string> = {
  mcq: "Multiple Choice",
  predict_output: "Predict Output",
  find_error: "Find the Error",
  fill_code: "Fill the Code",
  debugging: "Debugging",
  code_writing: "Code Writing",
  ui_challenge: "UI Challenge",
  practical_task: "Practical Task",
  conceptual: "Conceptual",
};

export function QuestionCard({
  question,
  onSubmit,
  onNext,
  isLast = false,
  nextLabel,
}: {
  question: Question;
  onSubmit: (input: SubmitAnswerInput) => Promise<SubmitAnswerResult>;
  onNext?: () => void;
  isLast?: boolean;
  nextLabel?: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [blankAnswers, setBlankAnswers] = useState<Record<string, string>>({});
  const [codeAnswer, setCodeAnswer] = useState<string>(() =>
    question.type === "debugging" ||
    question.type === "code_writing" ||
    question.type === "ui_challenge" ||
    question.type === "practical_task"
      ? question.starterCode
      : ""
  );
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitAnswerResult | null>(null);

  const canSubmit = (() => {
    if (result) return false;
    switch (question.type) {
      case "mcq":
      case "predict_output":
      case "conceptual":
        return selectedIndex !== null;
      case "find_error":
        return selectedLine !== null;
      case "fill_code":
        return question.blanks.every(
          (b) => (blankAnswers[b.id] ?? "").trim().length > 0
        );
      case "debugging":
      case "code_writing":
      case "ui_challenge":
      case "practical_task":
        return codeAnswer.trim().length > 0;
    }
  })();

  const handleSubmit = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    try {
      let submittedAnswer = "";
      if (
        question.type === "mcq" ||
        question.type === "predict_output" ||
        question.type === "conceptual"
      ) {
        submittedAnswer =
          selectedIndex !== null ? question.options[selectedIndex] ?? "" : "";
      } else if (question.type === "find_error") {
        submittedAnswer = selectedLine !== null ? `Line ${selectedLine}` : "";
      } else if (question.type === "fill_code") {
        submittedAnswer = question.blanks
          .map((b) => blankAnswers[b.id] ?? "")
          .join(" | ");
      } else {
        submittedAnswer = codeAnswer;
      }

      const res = await onSubmit({
        questionId: question.id,
        topicId: question.topicId,
        submittedAnswer,
        selectedIndex: selectedIndex ?? undefined,
        selectedLine: selectedLine ?? undefined,
        blankAnswers,
      });
      setResult(res);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="solid-surface rounded-2xl p-5 shadow-xl sm:p-7">
      {/* Header Badges */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[#8B5CF6]/20 px-2.5 py-1 font-mono text-xs font-semibold text-[#C4B5FD]">
            {TYPE_LABELS[question.type]}
          </span>
          <span
            className={cn(
              "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold uppercase",
              question.difficulty === "easy"
                ? "bg-[#34D399]/15 text-[#34D399]"
                : question.difficulty === "medium"
                  ? "bg-[#FBBF24]/15 text-[#FBBF24]"
                  : "bg-[#FB7185]/15 text-[#FB7185]"
            )}
          >
            {question.difficulty}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[#22D3EE]">
            +{question.xpValue} XP
          </span>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-3 text-xs font-medium text-[#FBBF24] hover:bg-[#FBBF24]/20 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showHint ? "Hide Hint" : "Hint"}</span>
          </button>
        </div>
      </div>

      {/* Prompt (Solid high contrast) */}
      <h2 className="text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl">
        {question.prompt}
      </h2>

      {showHint && (
        <div className="mt-3 rounded-xl border border-[#FBBF24]/35 bg-[#1B1810] p-3.5 text-sm text-[#FDE68A]">
          <strong className="font-semibold">Hint: </strong>
          {question.hint}
        </div>
      )}

      {/* Optional Static Code Block */}
      {question.code && question.type !== "find_error" && (
        <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-700/70 bg-[#0B1020] p-4 font-mono text-sm leading-relaxed text-[#E2E8F0]">
          <code>{question.code}</code>
        </pre>
      )}

      {/* Question Type Specific Interactive Body */}
      <div className="mt-5">
        {(question.type === "mcq" ||
          question.type === "predict_output" ||
          question.type === "conceptual") && (
          <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
            {question.options.map((opt, idx) => {
              const isSelected = selectedIndex === idx;
              const isRight = result && idx === question.correctIndex;
              const isWrongSelected =
                result && isSelected && !result.isCorrect;

              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={Boolean(result)}
                  onClick={() => setSelectedIndex(idx)}
                  className={cn(
                    "flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer",
                    isRight
                      ? "border-[#34D399] bg-[#34D399]/15 text-[#F8FAFC]"
                      : isWrongSelected
                        ? "border-[#FB7185] bg-[#FB7185]/15 text-[#F8FAFC]"
                        : isSelected
                          ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]"
                          : "border-slate-700/70 bg-[#0D1324] text-[#E2E8F0] hover:border-slate-500"
                  )}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] font-mono text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {question.type === "find_error" && (
          <div className="space-y-2">
            <pre className="overflow-x-auto rounded-xl border border-slate-700/70 bg-[#0B1020] p-4 font-mono text-xs leading-relaxed text-[#94A3B8]">
              <code>{question.code}</code>
            </pre>
            <div className="mt-3 space-y-2">
              {question.errorLines.map((line) => {
                const isSelected = selectedLine === line.lineNumber;
                const isRight =
                  result && line.lineNumber === question.correctLineNumber;
                const isWrong = result && isSelected && !result.isCorrect;

                return (
                  <button
                    key={line.lineNumber}
                    type="button"
                    disabled={Boolean(result)}
                    onClick={() => setSelectedLine(line.lineNumber)}
                    className={cn(
                      "flex min-h-[44px] w-full items-center rounded-xl border px-4 py-2.5 text-left font-mono text-xs sm:text-sm cursor-pointer",
                      isRight
                        ? "border-[#34D399] bg-[#34D399]/15 text-[#F8FAFC]"
                        : isWrong
                          ? "border-[#FB7185] bg-[#FB7185]/15 text-[#F8FAFC]"
                          : isSelected
                            ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#F8FAFC]"
                            : "border-slate-700/70 bg-[#0D1324] text-[#E2E8F0] hover:border-slate-500"
                    )}
                  >
                    {line.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {question.type === "fill_code" && (
          <div className="space-y-4">
            <pre className="overflow-x-auto rounded-xl border border-slate-700/70 bg-[#0B1020] p-4 font-mono text-sm leading-relaxed text-[#E2E8F0]">
              <code>{question.codeTemplate}</code>
            </pre>
            <div className="grid gap-3 sm:grid-cols-2">
              {question.blanks.map((blank, i) => (
                <label key={blank.id} className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                    Blank #{i + 1} ({blank.placeholder})
                  </span>
                  <input
                    type="text"
                    disabled={Boolean(result)}
                    value={blankAnswers[blank.id] ?? ""}
                    onChange={(e) =>
                      setBlankAnswers((prev) => ({
                        ...prev,
                        [blank.id]: e.target.value,
                      }))
                    }
                    placeholder={`Enter ${blank.placeholder}...`}
                    className="min-h-[44px] w-full rounded-xl border border-slate-600 bg-[#0B1020] px-3.5 font-mono text-sm text-[#F8FAFC] placeholder:text-slate-500"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {(question.type === "debugging" ||
          question.type === "code_writing" ||
          question.type === "ui_challenge" ||
          question.type === "practical_task") && (
          <div className="space-y-3">
            {question.type === "ui_challenge" && (
              <div className="rounded-xl border border-[#22D3EE]/30 bg-[#0D1A26] p-3 text-xs text-[#BAE6FD]">
                <strong>Target Spec: </strong>
                {question.targetSpec}
              </div>
            )}
            {question.type === "practical_task" && (
              <ul className="space-y-1.5 rounded-xl border border-slate-700/70 bg-[#0D1324] p-3.5 text-xs text-[#E2E8F0]">
                {question.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            <CodeEditorPanel
              value={codeAnswer}
              onChange={setCodeAnswer}
              starterCode={question.starterCode}
              readOnly={Boolean(result)}
              height="240px"
            />
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {result && (
        <div
          aria-live="polite"
          className={cn(
            "mt-5 rounded-xl border p-4",
            result.isCorrect
              ? "border-[#34D399]/50 bg-[#0B221D]"
              : "border-[#FB7185]/50 bg-[#24101A]"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {result.isCorrect ? (
                <CheckCircle2
                  className="h-5 w-5 text-[#34D399]"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="h-5 w-5 text-[#FB7185]"
                  aria-hidden="true"
                />
              )}
              <span className="text-sm font-bold text-[#F8FAFC]">
                {result.isCorrect
                  ? `Correct! +${result.xpEarned} XP`
                  : "Not quite right"}
              </span>
            </div>

            {result.mistakeSaved && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/15 px-2.5 py-1 text-[11px] font-semibold text-[#FBBF24]">
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Saved to Mistake Notebook
              </span>
            )}
          </div>

          {!result.isCorrect && (
            <p className="mt-2 font-mono text-xs text-[#FDE68A]">
              <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />
              Expected: {result.correctAnswerDisplay}
            </p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-[#E2E8F0]">
            {result.explanation}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {!result ? (
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            loading={submitting}
          >
            Check Answer
          </Button>
        ) : (
          onNext && (
            <Button onClick={onNext} variant="primary">
              {nextLabel ?? (isLast ? "Finish & View Results" : "Next Question")}
            </Button>
          )
        )}
      </div>
    </div>
  );
}
