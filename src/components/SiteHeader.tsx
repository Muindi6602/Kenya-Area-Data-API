"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { KenyaFlag } from "./KenyaFlag";

export function SiteHeader() {
  const [dark, setDark] = useState(false);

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

  const link =
    "px-2.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-subtle)] transition-colors";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
      {/* Kenyan flag stripe */}
      <div className="h-[3px] w-full flex">
        <div className="flex-1 bg-black dark:bg-zinc-700" />
        <div className="flex-1 bg-[#BB0000]" />
        <div className="flex-1 bg-[#006600]" />
      </div>

      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          <KenyaFlag className="w-7 h-5" />
          <span className="font-semibold text-base tracking-tight text-[var(--text-primary)]">
            Kenya Data API
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <a href="#areas" className={link}>Areas</a>
          <a href="#institutions" className={link}>Institutions</a>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="ml-1 p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}

export default SiteHeader;