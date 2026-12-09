import React from "react";
import { KenyaFlag } from "./KenyaFlag";
import { CopyButton } from "./CopyButton";
import { API_BASE } from "@/lib/config";

export function Hero() {
  return (
    <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <KenyaFlag className="w-4 h-3" />
          <span>Free JSON API</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Kenya counties, constituencies, wards and institutions.
        </h1>

        <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
          47 counties, 290 constituencies and 1,450 wards, each with coordinates. Plus universities
          and colleges you can filter by county, category and type.
        </p>

        <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono max-w-full">
          <span className="text-[var(--text-muted)]">Base URL</span>
          <span className="text-[var(--text-primary)] truncate">{API_BASE}</span>
          <CopyButton text={API_BASE} />
        </div>
      </div>
    </section>
  );
}

export default Hero;