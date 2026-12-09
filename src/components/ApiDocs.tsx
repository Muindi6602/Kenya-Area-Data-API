"use client";

import React, { useEffect, useState } from "react";
import { Play, KeyRound } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";
import { API_BASE, SITE_URL, AREAS_API_KEY, INSTITUTIONS_API_KEY } from "@/lib/config";

/* ---------- Loading the dropdown options from the live API ---------- */

const cache = new Map<string, Promise<unknown>>();

function getJson(path: string, key: string): Promise<unknown> {
  const url = `${path}${path.includes("?") ? "&" : "?"}apiKey=${key}`;
  let p = cache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => r.json())
      .catch(() => {
        cache.delete(url);
        return null;
      });
    cache.set(url, p);
  }
  return p;
}

/** Names from an areas endpoint, e.g. every county. Empty until loaded. */
function useNames(path: string | null): string[] {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    if (!path) return;
    let live = true;
    getJson(path, AREAS_API_KEY).then((json) => {
      const rows = (json as { data?: { name: string }[] } | null)?.data;
      if (live) setNames(Array.isArray(rows) ? rows.map((r) => r.name) : []);
    });
    return () => {
      live = false;
    };
  }, [path]);
  return names;
}

interface Filters {
  counties: string[];
  categories: string[];
  types: string[];
}
const NO_FILTERS: Filters = { counties: [], categories: [], types: [] };

function useFilters(): Filters {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  useEffect(() => {
    let live = true;
    getJson("/api/institutions/filters", INSTITUTIONS_API_KEY).then((json) => {
      const data = (json as { data?: Filters } | null)?.data;
      if (live && data) setFilters(data);
    });
    return () => {
      live = false;
    };
  }, []);
  return filters;
}

/* ---------- Small building blocks ---------- */

const q = (params: Record<string, string>) =>
  Object.entries(params)
    .filter(([, v]) => v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");

function Select({
  label,
  value,
  options,
  onChange,
  anyLabel,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  anyLabel?: string;
}) {
  // Keep the current value visible while the list is still loading.
  const list = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <label className="block space-y-1">
      <span className="block text-xs font-semibold text-[var(--text-secondary)]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] cursor-pointer"
      >
        {anyLabel !== undefined && <option value="">{anyLabel}</option>}
        {list.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

interface Param {
  name: string;
  required?: boolean;
  note: string;
}

function Endpoint({
  title,
  path,
  apiKey,
  query,
  description,
  params,
  children,
}: {
  title: string;
  path: string;
  apiKey: string;
  query: Record<string, string>;
  description: string;
  params?: Param[];
  children?: React.ReactNode;
}) {
  const [result, setResult] = useState<{ title: string; body: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const url = `${API_BASE}${path}?${q({ apiKey, ...query })}`;

  const run = async () => {
    setLoading(true);
    const started = performance.now();
    try {
      const res = await fetch(url.replace(SITE_URL, ""));
      const text = await res.text();
      let body = text;
      try {
        body = JSON.stringify(JSON.parse(text), null, 2);
      } catch {}
      const limit = 3000;
      if (body.length > limit) {
        body = `${body.slice(0, limit)}\n… (${(body.length - limit).toLocaleString()} more characters)`;
      }
      setResult({ title: `${res.status} · ${Math.round(performance.now() - started)} ms`, body });
    } catch (err) {
      setResult({ title: "Request failed", body: String(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            GET
          </span>
          <code className="text-sm font-semibold text-[var(--text-primary)]">/api{path}</code>
          <span className="text-sm text-[var(--text-secondary)]">{title}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{description}</p>
      </div>

      {params && params.length > 0 && (
        <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
          {params.map((p) => (
            <li key={p.name}>
              <code className="font-mono text-[var(--text-primary)]">{p.name}</code>{" "}
              <span className="text-[var(--text-muted)]">{p.required ? "required" : "optional"}</span> · {p.note}
            </li>
          ))}
        </ul>
      )}

      {children && <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">{children}</div>}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-subtle)] text-xs font-mono">
        <span className="text-[var(--text-primary)] break-all">{url}</span>
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <CopyButton text={url} label="Copy" />
          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{loading ? "Running..." : "Run"}</span>
          </button>
        </div>
      </div>

      {result && <CodeBlock code={result.body} language="json" title={result.title} />}
    </div>
  );
}

function KeyBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5" style={{ color }} />
          {label}
        </div>
        <div className="mt-1 text-xs font-mono text-[var(--text-primary)] truncate">{value}</div>
      </div>
      <CopyButton text={value} label="Copy" />
    </div>
  );
}

const H2 = "text-xl font-bold tracking-tight text-[var(--text-primary)]";

/* ---------- The page ---------- */

type Lang = "js" | "python" | "php" | "curl";

export function ApiDocs() {
  // Areas
  const [county, setCounty] = useState("Machakos");
  const [constituency, setConstituency] = useState("Machakos Town");
  const counties = useNames("/api/counties");
  const constituencies = useNames(county ? `/api/constituencies?county=${encodeURIComponent(county)}` : null);

  useEffect(() => {
    if (constituencies.length > 0 && !constituencies.includes(constituency)) {
      setConstituency(constituencies[0]);
    }
  }, [constituencies, constituency]);

  // Institutions
  const filters = useFilters();
  const [instCounty, setInstCounty] = useState("Machakos");
  const [instCategory, setInstCategory] = useState("University");
  const [instType, setInstType] = useState("");

  // Code example
  const [lang, setLang] = useState<Lang>("js");
  const exampleUrl = `${API_BASE}/wards?${q({ apiKey: AREAS_API_KEY, county: "Machakos", constituency: "Machakos Town" })}`;
  const examples: Record<Lang, string> = {
    js: `const res = await fetch("${exampleUrl}");
const { data, meta } = await res.json();

for (const ward of data) {
  console.log(ward.name, ward.coordinates); // { lat, lng } or null
}`,
    python: `import requests

res = requests.get("${exampleUrl}", timeout=10)
res.raise_for_status()

for ward in res.json()["data"]:
    print(ward["name"], ward["coordinates"])  # {"lat", "lng"} or None`,
    php: `<?php
$body = json_decode(file_get_contents("${exampleUrl}"), true);

foreach ($body["data"] as $ward) {
    echo $ward["name"] . " " . json_encode($ward["coordinates"]) . "\\n";
}`,
    curl: `curl "${exampleUrl}"`,
  };

  return (
    <main id="docs" className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-10">
      {/* Getting started */}
      <section className="space-y-3">
        <h2 className={H2}>Getting started</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Add your key to every request as <code className="font-mono">?apiKey=KEY</code> or in the{" "}
          <code className="font-mono">x-api-key</code> header. Every response looks like{" "}
          <code className="font-mono">{"{ data, meta }"}</code>.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <KeyBox label="Areas key" value={AREAS_API_KEY} color="#006600" />
          <KeyBox label="Institutions key" value={INSTITUTIONS_API_KEY} color="#BB0000" />
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          If we do not have coordinates for an area, its <code className="font-mono">coordinates</code> is{" "}
          <code className="font-mono">null</code> and <code className="font-mono">meta.missing_coordinates</code> counts them.
        </p>
        <CodeBlock
          language="json"
          title="Example item"
          code={`{ "name": "Kola", "constituency": "Machakos Town", "county": "Machakos",
  "coordinates": { "lat": -1.66983, "lng": 37.3242 } }

{ "name": "Marakwet West", "county": "Elgeyo/Marakwet",
  "coordinates": null }`}
        />
      </section>

      {/* Areas */}
      <section id="areas" className="space-y-3 scroll-mt-20">
        <h2 className={H2}>Areas (with coordinates)</h2>

        <Endpoint
          title="All counties"
          path="/counties"
          apiKey={AREAS_API_KEY}
          query={{}}
          description="All 47 counties, with their code and coordinates."
        />

        <Endpoint
          title="Constituencies in a county"
          path="/constituencies"
          apiKey={AREAS_API_KEY}
          query={{ county }}
          description="The constituencies of the county you choose, with coordinates."
          params={[{ name: "county", required: true, note: "County name, e.g. Machakos" }]}
        >
          <Select label="County" value={county} options={counties} onChange={setCounty} />
        </Endpoint>

        <Endpoint
          title="Wards in a constituency"
          path="/wards"
          apiKey={AREAS_API_KEY}
          query={{ county, constituency }}
          description="The wards of one constituency, with coordinates. Both parameters are needed because ward names repeat across Kenya."
          params={[
            { name: "county", required: true, note: "County name" },
            { name: "constituency", required: true, note: "Constituency name inside that county" },
          ]}
        >
          <Select label="County" value={county} options={counties} onChange={setCounty} />
          <Select label="Constituency" value={constituency} options={constituencies} onChange={setConstituency} />
        </Endpoint>
      </section>

      {/* Institutions */}
      <section id="institutions" className="space-y-3 scroll-mt-20">
        <h2 className={H2}>Institutions (no coordinates)</h2>

        <Endpoint
          title="All institutions"
          path="/institutions"
          apiKey={INSTITUTIONS_API_KEY}
          query={{}}
          description="Every university and college. Leave the filters out to get them all."
        />

        <Endpoint
          title="Filter institutions"
          path="/institutions"
          apiKey={INSTITUTIONS_API_KEY}
          query={{ county: instCounty, category: instCategory, type: instType }}
          description="Use any filter on its own or combine them."
          params={[
            { name: "county", note: "County name" },
            { name: "category", note: "University or College" },
            { name: "type", note: "Public or Private" },
          ]}
        >
          <Select label="County" value={instCounty} options={filters.counties} onChange={setInstCounty} anyLabel="Any" />
          <Select label="Category" value={instCategory} options={filters.categories} onChange={setInstCategory} anyLabel="Any" />
          <Select label="Type" value={instType} options={filters.types} onChange={setInstType} anyLabel="Any" />
        </Endpoint>

        <Endpoint
          title="Available filters"
          path="/institutions/filters"
          apiKey={INSTITUTIONS_API_KEY}
          query={{}}
          description="Every value you can use for county, category and type."
        />
      </section>

      {/* Code */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={H2}>Use it in code</h2>
          <div className="flex items-center gap-1 p-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            {(["js", "python", "php", "curl"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-2.5 py-1 text-xs font-mono uppercase rounded-md transition-colors cursor-pointer ${
                  lang === l
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <CodeBlock code={examples[lang]} language={lang} />
      </section>

      {/* Errors */}
      <section className="space-y-3">
        <h2 className={H2}>Errors</h2>
        <ul className="text-sm text-[var(--text-secondary)] space-y-1">
          <li><code className="font-mono">401</code> · INVALID_API_KEY</li>
          <li><code className="font-mono">400</code> · MISSING_PARAMETER or INVALID_PARAMETER</li>
          <li><code className="font-mono">404</code> · COUNTY_NOT_FOUND or CONSTITUENCY_NOT_FOUND, with <code className="font-mono">did_you_mean</code> suggestions</li>
        </ul>
        <CodeBlock
          language="json"
          title="Example"
          code={`{ "error": { "code": "COUNTY_NOT_FOUND", "message": "County \\"Machak\\" not found.", "did_you_mean": ["Machakos"] } }`}
        />
      </section>
    </main>
  );
}

export default ApiDocs;