"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, GraduationCap, MapPin, Copy, Check } from "lucide-react";
import { INSTITUTIONS_API_KEY } from "@/lib/config";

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
  const [selectedCounty, setSelectedCounty] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedOwnership, setSelectedOwnership] = useState<string>("All");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const counties = useMemo(() => {
    const set = new Set<string>();
    institutions.forEach((inst) => {
      const loc = (inst.county || inst.location || "").trim();
      if (loc) set.add(loc);
    });
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [institutions]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    institutions.forEach((inst) => {
      const cat = (inst.category || "").trim();
      if (cat) set.add(cat);
    });
    const list = Array.from(set).sort((a, b) => a.localeCompare(b));
    return ["All", ...list];
  }, [institutions]);

  const ownerships = useMemo(() => {
    const set = new Set<string>();
    institutions.forEach((inst) => {
      const own = (inst.type || "").trim();
      if (own) set.add(own);
    });
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [institutions]);

  const filtered = useMemo(() => {
    return institutions.filter((inst) => {
      const loc = (inst.county || inst.location || "").trim();
      const cat = (inst.category || "").trim();
      const own = (inst.type || "").trim();

      if (selectedCounty !== "All" && loc.toLowerCase() !== selectedCounty.toLowerCase()) {
        return false;
      }
      if (selectedCategory !== "All" && cat.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (
        selectedOwnership !== "All" &&
        own.toLowerCase() !== selectedOwnership.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [institutions, selectedCounty, selectedCategory, selectedOwnership]);

  const apiUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("apiKey", INSTITUTIONS_API_KEY);
    if (selectedCounty !== "All") params.set("county", selectedCounty);
    if (selectedCategory !== "All") params.set("category", selectedCategory);
    if (selectedOwnership !== "All") params.set("type", selectedOwnership);
    return `https://kenyaareadata.vercel.app/api/institutions?${params.toString()}`;
  }, [selectedCounty, selectedCategory, selectedOwnership]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {}
  };

  return (
    <div className="space-y-4">
      {/* Horizontal Dropdowns: County, University or College, Private or Public */}
      <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* County Dropdown */}
        <div className="space-y-1">
          <label
            htmlFor="inst-county-dropdown"
            className="block text-xs font-semibold text-[var(--text-secondary)]"
          >
            County
          </label>
          <div className="relative">
            <select
              id="inst-county-dropdown"
              value={selectedCounty}
              onChange={(e) => setSelectedCounty(e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
            >
              {counties.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Counties" : c}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* University or College Dropdown */}
        <div className="space-y-1">
          <label
            htmlFor="inst-category-dropdown"
            className="block text-xs font-semibold text-[var(--text-secondary)]"
          >
            University or College
          </label>
          <div className="relative">
            <select
              id="inst-category-dropdown"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All (University / College)" : cat}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Private or Public Dropdown */}
        <div className="space-y-1">
          <label
            htmlFor="inst-type-dropdown"
            className="block text-xs font-semibold text-[var(--text-secondary)]"
          >
            Private or Public
          </label>
          <div className="relative">
            <select
              id="inst-type-dropdown"
              value={selectedOwnership}
              onChange={(e) => setSelectedOwnership(e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
            >
              {ownerships.map((own) => (
                <option key={own} value={own}>
                  {own === "All" ? "All (Private / Public)" : own}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Live Filtered API URL with Prefilled Public Key */}
      <div className="px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--text-secondary)] truncate">{apiUrl}</span>
        <button
          type="button"
          onClick={() => handleCopy("inst-url", apiUrl)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors shrink-0 cursor-pointer self-end sm:self-auto"
        >
          {copiedKey === "inst-url" ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy URL</span>
            </>
          )}
        </button>
      </div>

      {/* Matching Institutions List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-0.5">
        {filtered.length === 0 ? (
          <div className="col-span-full p-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-center text-sm text-[var(--text-muted)]">
            No institutions match this combination.
          </div>
        ) : (
          filtered.slice(0, 120).map((inst, idx) => (
            <motion.div
              key={`${inst.name}-${idx}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, delay: Math.min(idx * 0.008, 0.2) }}
              className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors flex items-start justify-between gap-2"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {inst.name}
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  {inst.category && (
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                      {inst.category}
                    </span>
                  )}
                  {inst.type && (
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                      {inst.type}
                    </span>
                  )}
                  {(inst.county || inst.location) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#BB0000]" />
                      {inst.county || inst.location}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(inst.name, inst.name)}
                className="p-1.5 rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0 cursor-pointer"
                title="Copy institution name"
              >
                {copiedKey === inst.name ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

export default InstitutionExplorer;