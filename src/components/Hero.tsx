"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Sparkles, Terminal } from "lucide-react";
import { KenyaFlag } from "./KenyaFlag";
import { CopyButton } from "./CopyButton";

export function Hero() {
  const baseEndpoint = "https://kenyaareadata.vercel.app/api/areas";

  return (
    <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-7">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
        >
          {/* Left: Concise Identity & Pitch */}
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <KenyaFlag className="w-4 h-3" />
              <span>Republic of Kenya • Open Civic & Geolocation Dataset</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Structured administrative & institutional data for Kenya.
            </h1>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Query all <strong className="font-semibold text-[var(--text-primary)]">47 counties</strong>,{" "}
              <strong className="font-semibold text-[var(--text-primary)]">290 constituencies</strong>,{" "}
              <strong className="font-semibold text-[var(--text-primary)]">1,450+ wards</strong>, GPS centroids, and universities via zero-auth JSON endpoints or browse directly below.
            </p>
          </div>

          {/* Right: Quick Base URL & Jump Action */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono">
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                GET
              </span>
              <span className="text-[var(--text-primary)] truncate max-w-[230px] sm:max-w-[270px]">
                {baseEndpoint}
              </span>
              <CopyButton text={baseEndpoint} />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Free & CORS-enabled
              </span>
              <span>•</span>
              <a
                href="#api-docs"
                className="inline-flex items-center gap-0.5 font-medium text-[var(--text-primary)] hover:underline"
              >
                <Terminal className="w-3 h-3" /> Endpoints <ArrowDownRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}