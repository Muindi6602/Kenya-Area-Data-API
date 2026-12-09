"use client";

import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  GraduationCap,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Terminal,
  RotateCcw,
  Building2,
  KeyRound,
} from "lucide-react";
import {
  SITE_URL,
  AREAS_API_KEY,
  INSTITUTIONS_API_KEY,
} from "@/lib/config";

const AreaMap = dynamic(() => import("./AreaMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-75 sm:h-85 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-center text-xs font-mono text-slate-400">
      <Loader2 className="w-4 h-4 animate-spin mr-2 text-emerald-400" />
      Initializing interactive map...
    </div>
  ),
});

interface AreaRecord {
  name?: string;
  county?: string;
  constituency?: string;
  ward?: string;
  code?: number | string;
  lat?: number | null;
  lng?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  coordinates?: { lat?: number; lng?: number } | null;
  [key: string]: unknown;
}

interface InstitutionRecord {
  name: string;
  county?: string;
  type?: string;
  category?: string;
  ownership?: string;
  [key: string]: unknown;
}

const PREVIEW_LIMIT = 8;

function summarizePayloadForDisplay(payload: unknown): {
  preview: unknown;
  totalCount: number | null;
  truncated: boolean;
} {
  if (Array.isArray(payload)) {
    const truncated = payload.length > PREVIEW_LIMIT;
    return {
      totalCount: payload.length,
      truncated,
      preview: truncated
        ? {
            total: payload.length,
            showing: PREVIEW_LIMIT,
            note: "Truncated for readability in playground",
            items: payload.slice(0, PREVIEW_LIMIT),
          }
        : payload,
    };
  }

  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "counties", "constituencies", "wards", "institutions", "areas", "results"]) {
      if (Array.isArray(obj[key])) {
        const arr = obj[key] as unknown[];
        const truncated = arr.length > PREVIEW_LIMIT;
        return {
          totalCount: arr.length,
          truncated,
          preview: {
            ...obj,
            [key]: truncated ? arr.slice(0, PREVIEW_LIMIT) : arr,
            ...(truncated
              ? {
                  _previewNote: `Showing ${PREVIEW_LIMIT} of ${arr.length} records`,
                }
              : {}),
          },
        };
      }
    }
  }

  return { preview: payload, totalCount: null, truncated: false };
}

function extractCoords(item: AreaRecord | null): { lat: number; lng: number } | null {
  if (!item) return null;
  if (
    item.coordinates &&
    typeof item.coordinates.lat === "number" &&
    typeof item.coordinates.lng === "number"
  ) {
    return { lat: item.coordinates.lat, lng: item.coordinates.lng };
  }
  const lat =
    typeof item.lat === "number"
      ? item.lat
      : typeof item.latitude === "number"
      ? item.latitude
      : null;
  const lng =
    typeof item.lng === "number"
      ? item.lng
      : typeof item.longitude === "number"
      ? item.longitude
      : null;

  if (lat !== null && lng !== null && !Number.isNaN(lat) && !Number.isNaN(lng)) {
    return { lat, lng };
  }
  return null;
}

export function LivePlayground() {
  // --- AREAS DEMO STATE ---
  const [counties, setCounties] = useState<AreaRecord[]>([]);
  const [constituencies, setConstituencies] = useState<AreaRecord[]>([]);
  const [wards, setWards] = useState<AreaRecord[]>([]);

  const [selectedCounty, setSelectedCounty] = useState<string>("");
  const [selectedConstituency, setSelectedConstituency] = useState<string>("");
  const [selectedWard, setSelectedWard] = useState<string>("");

  const [areaApiUrl, setAreaApiUrl] = useState<string>(
    `${SITE_URL}/api/counties?apiKey=${AREAS_API_KEY}`
  );
  const [areaResponse, setAreaResponse] = useState<unknown>(null);
  const [areaLoading, setAreaLoading] = useState<boolean>(false);
  const [copiedAreaUrl, setCopiedAreaUrl] = useState<boolean>(false);

  const [mapState, setMapState] = useState<{
    lat: number;
    lng: number;
    label: string;
    subtitle: string;
    zoom: number;
  }>({
    lat: -1.286389,
    lng: 36.817223,
    label: "Republic of Kenya (Nairobi)",
    subtitle: "Select a county, constituency, or ward above to fly to coordinates",
    zoom: 6,
  });

  // --- INSTITUTIONS DEMO STATE ---
  const [instCounty, setInstCounty] = useState<string>("All");
  const [instOwnership, setInstOwnership] = useState<string>("All");

  const [instApiUrl, setInstApiUrl] = useState<string>(
    `${SITE_URL}/api/institutions?apiKey=${INSTITUTIONS_API_KEY}`
  );
  const [instResponse, setInstResponse] = useState<unknown>(null);
  const [instList, setInstList] = useState<InstitutionRecord[]>([]);
  const [instLoading, setInstLoading] = useState<boolean>(false);
  const [copiedInstUrl, setCopiedInstUrl] = useState<boolean>(false);

  const fetchLiveOrLocal = async (liveFullUrl: string) => {
    const parsed = new URL(liveFullUrl);
    const localRelative = `${parsed.pathname}${parsed.search}`;
    try {
      const res = await fetch(liveFullUrl);
      if (res.ok) return await res.json();
    } catch {
      // Fallback to relative route during local development
    }
    const fallbackRes = await fetch(localRelative);
    return await fallbackRes.json();
  };

  useEffect(() => {
    let active = true;
    async function loadInitialCounties() {
      setAreaLoading(true);
      const url = `${SITE_URL}/api/counties?apiKey=${AREAS_API_KEY}`;
      setAreaApiUrl(url);
      try {
        const json = await fetchLiveOrLocal(url);
        if (!active) return;
        setAreaResponse(json);
        const list: AreaRecord[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.counties)
          ? json.counties
          : [];
        setCounties(list);
      } catch (err) {
        if (active)
          setAreaResponse({ error: "Failed to fetch counties", details: String(err) });
      } finally {
        if (active) setAreaLoading(false);
      }
    }
    loadInitialCounties();
    return () => {
      active = false;
    };
  }, []);

  const handleCountyChange = async (countyName: string) => {
    setSelectedCounty(countyName);
    setSelectedConstituency("");
    setSelectedWard("");
    setConstituencies([]);
    setWards([]);

    if (!countyName) {
      const url = `${SITE_URL}/api/counties?apiKey=${AREAS_API_KEY}`;
      setAreaApiUrl(url);
      setAreaLoading(true);
      try {
        const json = await fetchLiveOrLocal(url);
        setAreaResponse(json);
        setMapState({
          lat: -1.286389,
          lng: 36.817223,
          label: "Republic of Kenya",
          subtitle: "47 Counties Overview",
          zoom: 6,
        });
      } finally {
        setAreaLoading(false);
      }
      return;
    }

    setAreaLoading(true);
    const constUrl = `${SITE_URL}/api/constituencies?county=${encodeURIComponent(
      countyName
    )}&apiKey=${AREAS_API_KEY}`;
    const areaLookupUrl = `${SITE_URL}/api/areas?county=${encodeURIComponent(
      countyName
    )}&apiKey=${AREAS_API_KEY}`;
    setAreaApiUrl(constUrl);

    try {
      const [constJson, areaJson] = await Promise.all([
        fetchLiveOrLocal(constUrl),
        fetchLiveOrLocal(areaLookupUrl).catch(() => null),
      ]);

      setAreaResponse(constJson);
      const constList: AreaRecord[] = Array.isArray(constJson)
        ? constJson
        : Array.isArray(constJson?.data)
        ? constJson.data
        : Array.isArray(constJson?.constituencies)
        ? constJson.constituencies
        : [];
      setConstituencies(constList);

      const matchedCounty =
        counties.find(
          (c) => (c.name || c.county || "").toLowerCase() === countyName.toLowerCase()
        ) ||
        (Array.isArray(areaJson?.data) ? areaJson.data[0] : areaJson?.data || areaJson);

      const coords =
        extractCoords(matchedCounty) ||
        (constList.length > 0 ? extractCoords(constList[0]) : null);

      if (coords) {
        setMapState({
          lat: coords.lat,
          lng: coords.lng,
          label: `${countyName} County`,
          subtitle: `${constList.length} Constituencies`,
          zoom: 9,
        });
      }
    } finally {
      setAreaLoading(false);
    }
  };

  const handleConstituencyChange = async (constituencyName: string) => {
    setSelectedConstituency(constituencyName);
    setSelectedWard("");
    setWards([]);

    if (!constituencyName) {
      await handleCountyChange(selectedCounty);
      return;
    }

    setAreaLoading(true);
    const wardsUrl = `${SITE_URL}/api/wards?county=${encodeURIComponent(
      selectedCounty
    )}&constituency=${encodeURIComponent(
      constituencyName
    )}&apiKey=${AREAS_API_KEY}`;
    setAreaApiUrl(wardsUrl);

    try {
      const wardsJson = await fetchLiveOrLocal(wardsUrl);
      setAreaResponse(wardsJson);

      const wardList: AreaRecord[] = Array.isArray(wardsJson)
        ? wardsJson
        : Array.isArray(wardsJson?.data)
        ? wardsJson.data
        : Array.isArray(wardsJson?.wards)
        ? wardsJson.wards
        : [];
      setWards(wardList);

      const matchedConst = constituencies.find(
        (c) =>
          (c.name || c.constituency || "").toLowerCase() ===
          constituencyName.toLowerCase()
      );
      const coords =
        extractCoords(matchedConst || null) ||
        (wardList.length > 0 ? extractCoords(wardList[0]) : null);

      if (coords) {
        setMapState({
          lat: coords.lat,
          lng: coords.lng,
          label: `${constituencyName} Constituency`,
          subtitle: `${selectedCounty} County • ${wardList.length} Wards`,
          zoom: 11,
        });
      }
    } finally {
      setAreaLoading(false);
    }
  };

  const handleWardChange = async (wardName: string) => {
    setSelectedWard(wardName);

    if (!wardName) {
      await handleConstituencyChange(selectedConstituency);
      return;
    }

    setAreaLoading(true);
    const areaDetailUrl = `${SITE_URL}/api/areas?county=${encodeURIComponent(
      selectedCounty
    )}&constituency=${encodeURIComponent(
      selectedConstituency
    )}&ward=${encodeURIComponent(wardName)}&apiKey=${AREAS_API_KEY}`;
    setAreaApiUrl(areaDetailUrl);

    try {
      const detailJson = await fetchLiveOrLocal(areaDetailUrl);
      setAreaResponse(detailJson);

      const matchedWard = wards.find(
        (w) => (w.name || w.ward || "").toLowerCase() === wardName.toLowerCase()
      );
      const payloadRecord: AreaRecord | null = Array.isArray(detailJson?.data)
        ? detailJson.data[0]
        : detailJson?.data || detailJson;

      const coords =
        extractCoords(payloadRecord) || extractCoords(matchedWard || null);

      if (coords) {
        setMapState({
          lat: coords.lat,
          lng: coords.lng,
          label: `${wardName} Ward`,
          subtitle: `${selectedConstituency}, ${selectedCounty} County`,
          zoom: 13,
        });
      }
    } finally {
      setAreaLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function loadInstitutions() {
      setInstLoading(true);
      const params = new URLSearchParams();
      if (instCounty && instCounty !== "All") params.set("county", instCounty);
      if (instOwnership && instOwnership !== "All") {
        params.set("ownership", instOwnership);
      }
      params.set("apiKey", INSTITUTIONS_API_KEY);

      const fullUrl = `${SITE_URL}/api/institutions?${params.toString()}`;
      setInstApiUrl(fullUrl);

      try {
        const json = await fetchLiveOrLocal(fullUrl);
        if (!active) return;
        setInstResponse(json);
        const list: InstitutionRecord[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.institutions)
          ? json.institutions
          : [];
        setInstList(list);
      } catch (err) {
        if (active) {
          setInstResponse({
            error: "Failed to fetch institutions",
            details: String(err),
          });
          setInstList([]);
        }
      } finally {
        if (active) setInstLoading(false);
      }
    }
    loadInstitutions();
    return () => {
      active = false;
    };
  }, [instCounty, instOwnership]);

  const countyNames = useMemo(() => {
    return counties
      .map((c) => c.name || c.county || "")
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [counties]);

  const areaSummary = useMemo(
    () => summarizePayloadForDisplay(areaResponse),
    [areaResponse]
  );
  const instSummary = useMemo(
    () => summarizePayloadForDisplay(instResponse),
    [instResponse]
  );

  const copyText = (text: string, which: "area" | "inst") => {
    navigator.clipboard.writeText(text);
    if (which === "area") {
      setCopiedAreaUrl(true);
      setTimeout(() => setCopiedAreaUrl(false), 1800);
    } else {
      setCopiedInstUrl(true);
      setTimeout(() => setCopiedInstUrl(false), 1800);
    }
  };

  return (
    <section id="playground" className="scroll-mt-20 space-y-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/40 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-xs font-mono mb-2">
            <Terminal className="w-3.5 h-3.5" />
            INTERACTIVE LIVE SANDBOX
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Live API Explorer
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Queries{" "}
            <code className="text-emerald-500 font-mono text-xs">
              kenyaareadata.vercel.app
            </code>{" "}
            using dedicated public API keys. CORS enabled • No rate limits.
          </p>
        </div>
      </div>

      {/* PART 1: AREAS DEMO */}
      <div className="rounded-2xl bg-slate-900/90 dark:bg-[#0d1320] text-slate-100 border border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 py-4 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                1. Administrative Boundaries &amp; Coordinates Demo
              </h3>
              <p className="text-xs text-slate-400">
                Select County → Constituency → Ward to run the live call and inspect the map pin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-[11px] font-mono text-emerald-400">
              <KeyRound className="w-3 h-3" />
              Areas Key Active
            </span>
            {selectedCounty && (
              <button
                type="button"
                onClick={() => handleCountyChange("")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Horizontal Selectors Div */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                County (47)
              </label>
              <select
                value={selectedCounty}
                onChange={(e) => handleCountyChange(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700/90 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="">Select County...</option>
                {countyNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Constituency{" "}
                {constituencies.length > 0 ? `(${constituencies.length})` : ""}
              </label>
              <select
                value={selectedConstituency}
                disabled={!selectedCounty || constituencies.length === 0}
                onChange={(e) => handleConstituencyChange(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700/90 text-sm text-slate-100 disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="">
                  {selectedCounty ? "Select Constituency..." : "Choose County first"}
                </option>
                {constituencies.map((c, idx) => {
                  const val = c.name || c.constituency || "";
                  return (
                    <option key={`${val}-${idx}`} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Ward {wards.length > 0 ? `(${wards.length})` : ""}
              </label>
              <select
                value={selectedWard}
                disabled={!selectedConstituency || wards.length === 0}
                onChange={(e) => handleWardChange(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700/90 text-sm text-slate-100 disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="">
                  {selectedConstituency ? "Select Ward..." : "Choose Constituency first"}
                </option>
                {wards.map((w, idx) => {
                  const val = w.name || w.ward || "";
                  return (
                    <option key={`${val}-${idx}`} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Live API Call Shown BELOW the selector div */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="shrink-0 px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                GET
              </span>
              <code className="text-xs font-mono text-sky-300 truncate">
                {areaApiUrl}
              </code>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyText(areaApiUrl, "area")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
              >
                {copiedAreaUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy URL
                  </>
                )}
              </button>
              <a
                href={areaApiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-colors"
              >
                Open
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Map View + Truncated JSON Result */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            <div className="xl:col-span-7 flex flex-col">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono">
                  MAP PREVIEW —{" "}
                  <strong className="text-slate-200">{mapState.label}</strong>
                </span>
                <span className="text-[11px] text-slate-500">
                  {mapState.subtitle}
                </span>
              </div>
              <AreaMap
                lat={mapState.lat}
                lng={mapState.lng}
                label={mapState.label}
                subtitle={mapState.subtitle}
                zoom={mapState.zoom}
              />
            </div>

            <div className="xl:col-span-5 flex flex-col">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono">
                  RESULT{" "}
                  {areaSummary.totalCount !== null
                    ? `(${areaSummary.totalCount} total${
                        areaSummary.truncated ? `, showing ${PREVIEW_LIMIT}` : ""
                      })`
                    : ""}
                </span>
                {areaLoading ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-mono text-[11px]">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Fetching...
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-emerald-400">
                    200 OK
                  </span>
                )}
              </div>
              <pre className="flex-1 h-75 sm:h-85 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-auto leading-relaxed">
                {JSON.stringify(areaSummary.preview, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: INSTITUTIONS DEMO */}
      <div className="rounded-2xl bg-slate-900/90 dark:bg-[#0d1320] text-slate-100 border border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 py-4 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/25 text-sky-400">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                2. Institutions Filter Demo
              </h3>
              <p className="text-xs text-slate-400">
                Filter by All or a specific County, and All, Public, or Private
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-[11px] font-mono text-sky-400">
              <KeyRound className="w-3 h-3" />
              Institutions Key Active
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
              Total: <strong className="text-emerald-400">{instList.length}</strong>
            </span>
            {(instCounty !== "All" || instOwnership !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setInstCounty("All");
                  setInstOwnership("All");
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Horizontal Filter Div: County (All / County) + Ownership (All / Public / Private) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                County (All or Specific)
              </label>
              <select
                value={instCounty}
                onChange={(e) => setInstCounty(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700/90 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
              >
                <option value="All">All Counties</option>
                {countyNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Sector / Ownership (All / Public / Private)
              </label>
              <select
                value={instOwnership}
                onChange={(e) => setInstOwnership(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-slate-950 border border-slate-700/90 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
              >
                <option value="All">All</option>
                <option value="Public">Public</option>
                <option value="Private">Private</option>
              </select>
            </div>
          </div>

          {/* Live Call Shown BELOW the filter selector div */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="shrink-0 px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-sky-500/15 text-sky-400 border border-sky-500/30">
                GET
              </span>
              <code className="text-xs font-mono text-sky-300 truncate">
                {instApiUrl}
              </code>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyText(instApiUrl, "inst")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
              >
                {copiedInstUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy URL
                  </>
                )}
              </button>
              <a
                href={instApiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 transition-colors"
              >
                Open
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Truncated Preview List + Truncated JSON */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-6 h-65 rounded-xl bg-slate-950 border border-slate-800 p-3 overflow-y-auto space-y-2">
              {instLoading ? (
                <div className="h-full flex items-center justify-center text-xs font-mono text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin mr-2 text-sky-400" />
                  Querying institutions...
                </div>
              ) : instList.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No institutions matched the selected filters.
                </div>
              ) : (
                <>
                  {instList.length > PREVIEW_LIMIT && (
                    <div className="text-[11px] font-mono text-slate-400 px-1 pb-1">
                      Showing first {PREVIEW_LIMIT} of {instList.length} results
                    </div>
                  )}
                  {instList.slice(0, PREVIEW_LIMIT).map((inst, idx) => (
                    <div
                      key={`${inst.name}-${idx}`}
                      className="flex items-start justify-between gap-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Building2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-100 truncate">
                            {inst.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {inst.county || "Kenya"}
                          </p>
                        </div>
                      </div>
                      {inst.ownership && (
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-mono border capitalize ${
                            inst.ownership.toLowerCase() === "public"
                              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                          }`}
                        >
                          {inst.ownership}
                        </span>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>

            <pre className="xl:col-span-6 h-65 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-auto leading-relaxed">
              {JSON.stringify(instSummary.preview, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}