"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Map, GraduationCap } from "lucide-react";
import { Hero } from "./Hero";
import AreaExplorer, { type CountyItem } from "./AreaExplorer";
import InstitutionExplorer, { type InstitutionItem } from "./InstitutionExplorer";
import ApiDocs from "./ApiDocs";
import type { ApiVersion } from "@/lib/config";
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

      <main id="explorer" className="max-w-6xl w-full mx-auto px-4 py-6 space-y-8">
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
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
                <span className="relative z-10">Explore Institutions</span>
              </button>
            </div>

            <div className="text-xs text-[var(--text-muted)]">
              {activeTab === "areas"
                ? "Pick a county from the dropdown, choose a constituency, and click a ward to inspect on the map."
                : "Filter accredited universities, colleges, and TVETs."}
            </div>
          </div>

          {activeTab === "areas" ? (
            <AreaExplorer counties={counties} version={version} />
          ) : (
            <InstitutionExplorer institutions={institutions} />
          )}
        </section>

        <ApiDocs version={version} />
      </main>
    </div>
  );
}

export default HomeView;