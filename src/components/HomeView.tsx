"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Map, GraduationCap, KeyRound, BookOpen, Compass } from "lucide-react";
import { Hero } from "./Hero";
import AreaExplorer, { type CountyItem } from "./AreaExplorer";
import InstitutionExplorer, { type InstitutionItem } from "./InstitutionExplorer";
import ApiDocs from "./ApiDocs";
import { AREAS_API_KEY, INSTITUTIONS_API_KEY, type ApiVersion } from "@/lib/config";
import areasJson from "../../public/data/areas.json";
import coordinatesJson from "../../public/data/coordinates.json";
import institutionsJson from "../../public/data/institutions.json";

interface HomeViewProps {
  version?: ApiVersion;
  counties?: CountyItem[];
  institutions?: InstitutionItem[];
}

export function HomeView({
  version = "v2",
  counties: propCounties,
  institutions: propInstitutions,
}: HomeViewProps) {
  const [activeTab, setActiveTab] = useState<"areas" | "institutions">("areas");

  const counties = useMemo<CountyItem[]>(() => {
    if (propCounties && propCounties.length > 0) return propCounties;

    const raw = areasJson as Record<string, any>;
    const coordsRaw = (coordinatesJson || {}) as Record<string, any>;

    return Object.entries(raw).map(([countyName, countyVal], idx) => {
      const countyCoordObj = coordsRaw[countyName];
      const countyCoords =
        countyCoordObj?.coords &&
        typeof countyCoordObj.coords.lat === "number" &&
        typeof countyCoordObj.coords.lng === "number"
          ? countyCoordObj.coords
          : null;

      const constituenciesObj =
        countyVal && typeof countyVal === "object" && "constituencies" in countyVal
          ? countyVal.constituencies
          : countyVal;

      const constituencies = Object.entries(constituenciesObj || {}).map(
        ([conName, conVal]: [string, any]) => {
          const conCoordObj = countyCoordObj?.constituencies?.[conName];
          const conCoords =
            conCoordObj?.coords &&
            typeof conCoordObj.coords.lat === "number" &&
            typeof conCoordObj.coords.lng === "number"
              ? conCoordObj.coords
              : null;

          const wardList: string[] = Array.isArray(conVal)
            ? conVal
            : Object.keys(conVal?.wards || {});

          const wards = wardList.map((wName) => {
            const wCoord = conCoordObj?.wards?.[wName];
            return {
              name: wName,
              lat: version === "v2" && typeof wCoord?.lat === "number" ? wCoord.lat : null,
              lng: version === "v2" && typeof wCoord?.lng === "number" ? wCoord.lng : null,
            };
          });

          return {
            name: conName,
            coords: version === "v2" ? conCoords : null,
            wards,
          };
        }
      );

      return {
        code: idx + 1,
        name: countyName,
        coords: version === "v2" ? countyCoords : null,
        constituencies,
      };
    });
  }, [propCounties, version]);

  const institutions = useMemo<InstitutionItem[]>(() => {
    if (propInstitutions && propInstitutions.length > 0) return propInstitutions;
    const raw = Array.isArray(institutionsJson)
      ? institutionsJson
      : (institutionsJson as any)?.institutions || (institutionsJson as any)?.data || [];

    return raw.map((item: any) => ({
      name: item.Name || item.name || "Unknown Institution",
      category: item.Category || item.category,
      type: item["Institution Type"] || item.type,
      county: item.Location || item.county,
    }));
  }, [propInstitutions]);

  return (
    <div className="flex-1 flex flex-col">
      <Hero />

      <div className="max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
          <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1">
            <div className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Navigation
            </div>
            <a
              href="#explorer"
              onClick={() => setActiveTab("areas")}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <Compass className="w-4 h-4 text-[#BB0000]" />
              <span>Explore Areas</span>
            </a>
            <a
              href="#explorer"
              onClick={() => setActiveTab("institutions")}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-[#006600]" />
              <span>Institutions</span>
            </a>
            <a
              href="#api-docs"
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>API & Filters</span>
            </a>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <KeyRound className="w-3.5 h-3.5 text-[#006600]" />
              <span>Public Keys</span>
            </div>
            <div className="space-y-2 text-xs">
              <div>
                <div className="font-medium text-[var(--text-secondary)]">Areas Key</div>
                <div className="mt-0.5 px-2 py-1 rounded bg-[var(--bg-subtle)] font-mono text-[var(--text-primary)] break-all">
                  {AREAS_API_KEY}
                </div>
              </div>
              <div>
                <div className="font-medium text-[var(--text-secondary)]">Institutions Key</div>
                <div className="mt-0.5 px-2 py-1 rounded bg-[var(--bg-subtle)] font-mono text-[var(--text-primary)] break-all">
                  {INSTITUTIONS_API_KEY}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main id="explorer" className="lg:col-span-9 w-full space-y-8 min-w-0">
          <section className="space-y-3">
            <div className="inline-flex p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => setActiveTab("areas")}
                className={`relative px-3.5 py-1.5 text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === "areas"
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {activeTab === "areas" && (
                  <motion.div
                    layoutId="explorer-active-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[var(--bg-surface)] rounded-lg shadow-2xs border border-[var(--border-hairline)]"
                  />
                )}
                <span className="relative z-10">Explore Areas</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("institutions")}
                className={`relative px-3.5 py-1.5 text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === "institutions"
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {activeTab === "institutions" && (
                  <motion.div
                    layoutId="explorer-active-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[var(--bg-surface)] rounded-lg shadow-2xs border border-[var(--border-hairline)]"
                  />
                )}
                <GraduationCap className="w-4 h-4 relative z-10 text-[#006600]" />
                <span className="relative z-10">Institutions</span>
              </button>
            </div>

            {activeTab === "areas" ? (
              <AreaExplorer counties={counties} version={version} />
            ) : (
              <InstitutionExplorer institutions={institutions} />
            )}
          </section>

          <ApiDocs version={version} dataset={activeTab} />
        </main>
      </div>
    </div>
  );
}

export default HomeView;