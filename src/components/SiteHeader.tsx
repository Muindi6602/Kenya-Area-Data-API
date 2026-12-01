"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, Moon, Sun, Code2, ExternalLink, Compass, BookOpen } from "lucide-react";
import { KenyaFlag } from "./KenyaFlag";
import type { ApiVersion } from "@/lib/config";

interface SiteHeaderProps {
  version?: ApiVersion;
}

export function SiteHeader({ version = "v2" }: SiteHeaderProps) {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("ke-api-theme", next ? "dark" : "light");
    } catch {}
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
      {/* Official Kenyan Flag Top Stripe */}
      <div className="h-[3px] w-full flex">
        <div className="flex-1 bg-black dark:bg-zinc-700" />
        <div className="flex-1 bg-[#BB0000]" />
        <div className="flex-1 bg-[#006600]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group" onClick={closeMobile}>
          <KenyaFlag className="w-7 h-5 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-semibold text-base tracking-tight text-[var(--text-primary)]">
            Kenya Data API
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {version}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          <a
            href="#explorer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Compass className="w-4 h-4 text-[#BB0000]" />
            <span>Explore</span>
          </a>
          <a
            href="#api-docs"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#006600]" />
            <span>API Docs</span>
          </a>
          <Link
            href={version === "v1" ? "/" : "/v1"}
            className="px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
          >
            {version === "v1" ? "Switch to v2" : "v1 Endpoint"}
          </Link>
          <a
            href="/api"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Code2 className="w-4 h-4" />
            <span>/api</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="ml-1 p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          >
            <div className="px-4 py-3 space-y-1.5">
              <a
                href="#explorer"
                onClick={closeMobile}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <Compass className="w-4 h-4 text-[#BB0000]" />
                <span>Explore Areas & Institutions</span>
              </a>
              <a
                href="#api-docs"
                onClick={closeMobile}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <BookOpen className="w-4 h-4 text-[#006600]" />
                <span>API Reference</span>
              </a>
              <Link
                href={version === "v1" ? "/" : "/v1"}
                onClick={closeMobile}
                className="flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <span>{version === "v1" ? "Switch to v2" : "View v1 Endpoint"}</span>
                <span className="text-xs font-mono opacity-75">/{version === "v1" ? "" : "v1"}</span>
              </Link>
              <a
                href="/api"
                target="_blank"
                rel="noreferrer"
                onClick={closeMobile}
                className="flex items-center justify-between px-3 py-2.5 text-sm font-mono rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Code2 className="w-4 h-4" />
                  <span>/api JSON</span>
                </span>
                <ExternalLink className="w-4 h-4 opacity-60" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default SiteHeader;