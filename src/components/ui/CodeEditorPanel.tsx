"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Check, Copy, RotateCcw } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <Skeleton className="h-[320px] w-full rounded-none" />,
});

export function CodeEditorPanel({
  value,
  onChange,
  starterCode,
  height = "320px",
  readOnly = false,
  title = "main.dart",
}: {
  value: string;
  onChange: (next: string) => void;
  starterCode?: string;
  height?: string;
  readOnly?: boolean;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0B1020] shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F1629] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE]" aria-hidden="true" />
          <span className="font-mono text-xs font-medium text-[#F8FAFC]">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {starterCode !== undefined && !readOnly && (
            <button
              type="button"
              onClick={() => onChange(starterCode)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC] cursor-pointer"
              aria-label="Reset code to starter template"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC] cursor-pointer"
            aria-label="Copy code"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                <span className="text-[#34D399]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div style={{ height }} className="w-full bg-[#0B1020]">
        <MonacoEditor
          height={height}
          defaultLanguage="dart"
          theme="vs-dark"
          value={value}
          onChange={(v) => onChange(v ?? "")}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "var(--font-jetbrains-mono), monospace",
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            padding: { top: 14, bottom: 14 },
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
}
