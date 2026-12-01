"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, MapPin, Copy, Check, Navigation } from "lucide-react";
import { MapView } from "./MapView";
import { AREAS_API_KEY, type ApiVersion } from "@/lib/config";

export interface WardItem {
  name: string;
  lat?: number | null;
  lng?: number | null;
}

export interface ConstituencyItem {
  name: string;
  coords?: { lat: number; lng: number } | null;
  wards: (string | WardItem)[];
}

export interface CountyItem {
  code?: number | string;
  name: string;
  coords?: { lat: number; lng: number } | null;
  constituencies: ConstituencyItem[];
}

interface AreaExplorerProps {
  counties?: CountyItem[];
  version?: ApiVersion;
}

export function AreaExplorer({ counties = [], version = "v2" }: AreaExplorerProps) {
  const [selectedCountyName, setSelectedCountyName] = useState<string>(
    counties[0]?.name || "Nairobi"
  );
  const [selectedConstituencyName, setSelectedConstituencyName] = useState<string>("");
  const [selectedWardName, setSelectedWardName] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeCounty = useMemo(
    () => counties.find((c) => c.name === selectedCountyName) || counties[0] || null,
    [counties, selectedCountyName]
  );

  const constituencies = useMemo(
    () => activeCounty?.constituencies || [],
    [activeCounty]
  );

  useEffect(() => {
    if (constituencies.length > 0) {
      if (!constituencies.some((c) => c.name === selectedConstituencyName)) {
        setSelectedConstituencyName(constituencies[0].name);
      }
    } else {
      setSelectedConstituencyName("");
    }
  }, [constituencies, selectedConstituencyName]);

  const activeConstituency = useMemo(
    () =>
      constituencies.find((c) => c.name === selectedConstituencyName) ||
      constituencies[0] ||
      null,
    [constituencies, selectedConstituencyName]
  );

  const wards = useMemo<WardItem[]>(() => {
    if (!activeConstituency) return [];
    return (activeConstituency.wards || []).map((w) =>
      typeof w === "string"
        ? { name: w, lat: null, lng: null }
        : { name: w.name, lat: w.lat ?? null, lng: w.lng ?? null }
    );
  }, [activeConstituency]);

  useEffect(() => {
    if (wards.length > 0) {
      if (!wards.some((w) => w.name === selectedWardName)) {
        setSelectedWardName(wards[0].name);
      }
    } else {
      setSelectedWardName("");
    }
  }, [wards, selectedWardName]);

  const activeWard = useMemo(
    () => wards.find((w) => w.name === selectedWardName) || wards[0] || null,
    [wards, selectedWardName]
  );

  const activeCoords = useMemo(() => {
    if (activeWard?.lat != null && activeWard?.lng != null) {
      return {
        lat: activeWard.lat,
        lng: activeWard.lng,
        label: `${activeWard.name} Ward`,
        sub: `${activeConstituency?.name || ""} • ${activeCounty?.name || ""}`,
      };
    }
    if (activeConstituency?.coords) {
      return {
        lat: activeConstituency.coords.lat,
        lng: activeConstituency.coords.lng,
        label: `${activeConstituency.name} Constituency`,
        sub: activeCounty?.name || "",
      };
    }
    if (activeCounty?.coords) {
      return {
        lat: activeCounty.coords.lat,
        lng: activeCounty.coords.lng,
        label: `${activeCounty.name} County`,
        sub: activeConstituency?.name || "",
      };
    }
    return {
      lat: null,
      lng: null,
      label: activeWard?.name || activeConstituency?.name || activeCounty?.name || "Kenya",
      sub: `${activeCounty?.name || ""} / ${activeConstituency?.name || ""}`,
    };
  }, [activeWard, activeConstituency, activeCounty]);

  const endpointPath = version === "v1" ? "/api/v1/areas" : "/api/areas";
  const requestUrl = useMemo(() => {
    if (!activeCounty) return "";
    const params = new URLSearchParams();
    params.set("api_key", AREAS_API_KEY);
    params.set("county", activeCounty.name);
    if (activeConstituency) params.set("constituency", activeConstituency.name);
    if (activeWard) params.set("ward", activeWard.name);
    return `https://kenyaareadata.vercel.app${endpointPath}?${params.toString()}`;
  }, [endpointPath, activeCounty, activeConstituency, activeWard]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {}
  };

  return (
    <div className="space-y-4">
      {/* Horizontal Selector Bar: County, Constituency, Ward */}
      <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* County Dropdown */}
        <div className="space-y-1">
          <label
            htmlFor="county-dropdown"
            className="block text-xs font-semibold text-[var(--text-secondary)]"
          >
            County
          </label>
          <div className="relative">
            <select
              id="county-dropdown"
              value={activeCounty?.name || ""}
              onChange={(e) => {
                setSelectedCountyName(e.target.value);
                setSelectedConstituencyName("");
                setSelectedWardName("");
              }}
              className="w-full appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
            >
              {counties.map((county) => (
                <option key={county.name} value={county.name}>
                  {county.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Constituency Dropdown */}
        <div className="space-y-1">
          <label
            htmlFor="constituency-dropdown"
            className="block text-xs font-semibold text-[var(--text-secondary)]"
          >
            Constituency
          </label>
          <div className="relative">
            <select
              id="constituency-dropdown"
              value={activeConstituency?.name || ""}
              onChange={(e) => {
                setSelectedConstituencyName(e.target.value);
                setSelectedWardName("");
              }}
              className="w-full appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
            >
              {constituencies.map((con) => (
                <option key={con.name} value={con.name}>
                  {con.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Ward Dropdown */}
        <div className="space-y-1">
          <label
            htmlFor="ward-dropdown"
            className="block text-xs font-semibold text-[var(--text-secondary)]"
          >
            Ward
          </label>
          <div className="relative">
            <select
              id="ward-dropdown"
              value={activeWard?.name || ""}
              onChange={(e) => setSelectedWardName(e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2 text-sm font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
            >
              {wards.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Live API URL with Prefilled Public Key */}
      {requestUrl && (
        <div className="px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
          <span className="text-[var(--text-secondary)] truncate">{requestUrl}</span>
          <button
            type="button"
            onClick={() => handleCopy("url", requestUrl)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors shrink-0 cursor-pointer self-end sm:self-auto"
          >
            {copiedKey === "url" ? (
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
      )}

      {/* Horizontal Panels: Constituencies + Wards + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden flex flex-col h-[340px]">
          <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 text-sm font-semibold text-[var(--text-primary)]">
            Constituencies
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-[var(--border-hairline)]/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCounty?.name || "county"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
              >
                {constituencies.map((con) => {
                  const selected = activeConstituency?.name === con.name;
                  return (
                    <button
                      key={con.name}
                      type="button"
                      onClick={() => {
                        setSelectedConstituencyName(con.name);
                        setSelectedWardName("");
                      }}
                      className={`w-full px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer block truncate ${
                        selected
                          ? "bg-emerald-600 text-white"
                          : "hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                      }`}
                    >
                      {con.name}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden flex flex-col h-[340px]">
          <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 text-sm font-semibold text-[var(--text-primary)]">
            Wards
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-1.5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeConstituency?.name || "constituency"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="space-y-1.5"
              >
                {wards.map((ward) => {
                  const selected = activeWard?.name === ward.name;
                  const coordText =
                    ward.lat != null && ward.lng != null
                      ? `${ward.lat.toFixed(4)}, ${ward.lng.toFixed(4)}`
                      : null;

                  return (
                    <div
                      key={ward.name}
                      onClick={() => setSelectedWardName(ward.name)}
                      className={`p-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        selected
                          ? "border-[var(--text-primary)] bg-[var(--bg-subtle)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#BB0000] shrink-0" />
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {ward.name}
                          </span>
                        </div>
                        {coordText && (
                          <div className="mt-1 flex items-center gap-1 text-xs font-mono text-[var(--text-muted)]">
                            <Navigation className="w-3 h-3" />
                            <span>{coordText}</span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(
                            ward.name,
                            coordText ? `${ward.name} (${coordText})` : ward.name
                          );
                        }}
                        title="Copy ward"
                        className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
                      >
                        {copiedKey === ward.name ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col">
          <MapView
            lat={activeCoords.lat}
            lng={activeCoords.lng}
            title={activeCoords.label}
            subtitle={activeCoords.sub}
          />
        </div>
      </div>
    </div>
  );
}

export default AreaExplorer;