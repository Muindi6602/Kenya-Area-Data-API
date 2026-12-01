"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { GraduationCap, Search, MapPin, Copy, Check, Building } from "lucide-react";

export interface InstitutionItem {
  name: string;
  category?: string;
  type?: string;
  county?: string;
  location?: string;
}

interface InstitutionExplorerProps {
  institutions?: InstitutionItem[];
}

export function InstitutionExplorer({ institutions = [] }: InstitutionExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    institutions.forEach((inst) => {
      const cat = inst.category || inst.type;
      if (cat) set.add(cat);
    });
    return Array.from(set).slice(0, 7);
  }, [institutions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return institutions.filter((inst) => {
      const cat = inst.category || inst.type || "";
      if (selectedCategory !== "All" && cat !== selectedCategory) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        (inst.county || "").toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [institutions, search, selectedCategory]);

  const handleCopy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedName(name);
      setTimeout(() => setCopiedName(null), 1500);
    } catch {}
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[var(--accent-primary)] text-[var(--accent-fg)]"
                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search university, college, county..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[440px] overflow-y-auto pr-0.5">
        {filtered.slice(0, 90).map((inst, idx) => (
          <motion.div
            key={`${inst.name}-${idx}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, delay: Math.min(idx * 0.01, 0.2) }}
            className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors flex items-start justify-between gap-2"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h4 className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {inst.name}
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                {(inst.category || inst.type) && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <Building className="w-2.5 h-2.5" />
                    {inst.category || inst.type}
                  </span>
                )}
                {inst.county && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5 text-[#BB0000]" />
                    {inst.county}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(inst.name)}
              className="p-1.5 rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0 cursor-pointer"
              title="Copy institution name"
            >
              {copiedName === inst.name ? (
                <Check className="w-3 h-3 text-emerald-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </motion.div>
        ))}
      </div>

      <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between px-1">
        <span>
          Showing {Math.min(filtered.length, 90)} of {filtered.length} institutions
        </span>
        <span className="font-mono">GET /api/institutions</span>
      </div>
    </div>
  );
}

export default InstitutionExplorer;