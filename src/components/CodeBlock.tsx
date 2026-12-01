"use client";

import React from "react";
import { Terminal } from "lucide-react";
import { CopyButton } from "./CopyButton";

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

export function CodeBlock({ code, language = "bash", title }: CodeBlockProps) {
  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[#0d0d10] text-zinc-100 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900/90 border-b border-zinc-800">
        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>{title || language}</span>
        </div>
        <CopyButton
          text={code}
          label="Copy"
          className="!bg-zinc-800/80 !border-zinc-700 !text-zinc-300 hover:!text-white hover:!bg-zinc-700"
        />
      </div>
      <pre className="p-3.5 text-xs font-mono leading-relaxed overflow-x-auto text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}