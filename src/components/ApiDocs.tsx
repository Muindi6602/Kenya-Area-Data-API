"use client";

import { useState } from "react";
import {
  BookOpen,
  MapPin,
  GraduationCap,
  Layers,
  Code2,
  ExternalLink,
} from "lucide-react";
import { SITE_URL } from "@/lib/config";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";

interface EndpointSpec {
  method: "GET";
  path: string;
  description: string;
  params?: { name: string; type: string; desc: string }[];
  sampleUrl: string;
}

const AREA_ENDPOINTS: EndpointSpec[] = [
  {
    method: "GET",
    path: "/api/counties",
    description: "Returns all 47 Kenyan counties with county codes and centroid coordinates.",
    sampleUrl: `${SITE_URL}/api/counties`,
  },
  {
    method: "GET",
    path: "/api/constituencies",
    description: "Returns all 290 constituencies, optionally filtered by county name or code.",
    params: [
      { name: "county", type: "string", desc: "Filter by county name (e.g. Machakos)" },
      { name: "search", type: "string", desc: "Case-insensitive partial name match" },
    ],
    sampleUrl: `${SITE_URL}/api/constituencies?county=Machakos`,
  },
  {
    method: "GET",
    path: "/api/wards",
    description: "Returns county assembly wards filtered by county and/or constituency.",
    params: [
      { name: "county", type: "string", desc: "County name (e.g. Nairobi)" },
      { name: "constituency", type: "string", desc: "Constituency name (e.g. Westlands)" },
    ],
    sampleUrl: `${SITE_URL}/api/wards?county=Nairobi&constituency=Westlands`,
  },
  {
    method: "GET",
    path: "/api/areas",
    description: "Unified search endpoint across counties, constituencies, wards, and GPS coordinates.",
    params: [
      { name: "county", type: "string", desc: "County name" },
      { name: "constituency", type: "string", desc: "Constituency name" },
      { name: "ward", type: "string", desc: "Ward name" },
      { name: "q", type: "string", desc: "Global keyword search" },
    ],
    sampleUrl: `${SITE_URL}/api/areas?county=Machakos&constituency=Machakos%20Town`,
  },
];

const INSTITUTION_ENDPOINTS: EndpointSpec[] = [
  {
    method: "GET",
    path: "/api/institutions",
    description: "Returns Kenyan universities and colleges with county, category, and ownership metadata.",
    params: [
      { name: "county", type: "string", desc: "Filter by county (e.g. Kiambu)" },
      { name: "type", type: "string", desc: "university | college" },
      { name: "ownership", type: "string", desc: "public | private" },
      { name: "search", type: "string", desc: "Search by institution name" },
    ],
    sampleUrl: `${SITE_URL}/api/institutions?county=Nairobi&type=university&ownership=public`,
  },
  {
    method: "GET",
    path: "/api/institutions/filters",
    description: "Returns distinct available filter values (counties, types, ownership categories) and counts.",
    sampleUrl: `${SITE_URL}/api/institutions/filters`,
  },
];

export function ApiDocs() {
  const [activeLang, setActiveLang] = useState<"curl" | "js" | "python">("js");

  const snippets = {
    curl: `curl -X GET "${SITE_URL}/api/wards?county=Machakos&constituency=Kangundo" \\
  -H "Accept: application/json"`,
    js: `const res = await fetch(
  "${SITE_URL}/api/institutions?county=Nairobi&type=university&ownership=public"
);
const data = await res.json();
console.log(data);`,
    python: `import requests

response = requests.get(
    "${SITE_URL}/api/areas",
    params={"county": "Machakos", "constituency": "Machakos Town"}
)
print(response.json())`,
  };

  return (
    <div className="space-y-12 pt-4">
      {/* GETTING STARTED */}
      <section id="getting-started" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Getting Started
          </h2>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          All endpoints return standard <code className="text-emerald-400 font-mono">application/json</code>{" "}
          payloads over HTTPS with permissive CORS headers enabled. No API tokens, headers, or registration are needed.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
            <div className="text-xs font-mono text-emerald-400 mb-1">01. BASE ENDPOINT</div>
            <p className="text-xs text-slate-300 font-mono break-all">
              {SITE_URL}/api
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
            <div className="text-xs font-mono text-sky-400 mb-1">02. HTTP METHODS</div>
            <p className="text-xs text-slate-300">
              Read-only <code className="text-white font-mono">GET</code> requests with URL query parameters.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#0d1320] border border-slate-800">
            <div className="text-xs font-mono text-purple-400 mb-1">03. COORDINATES</div>
            <p className="text-xs text-slate-300">
              WGS84 decimal degrees (<code className="text-white font-mono">lat</code>,{" "}
              <code className="text-white font-mono">lng</code>) ready for Leaflet &amp; Mapbox.
            </p>
          </div>
        </div>
      </section>

      {/* AREAS ENDPOINTS */}
      <section id="areas-endpoints" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <MapPin className="w-5 h-5 text-emerald-400" />
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Areas &amp; Boundaries Endpoints
          </h2>
        </div>

        <div className="space-y-4">
          {AREA_ENDPOINTS.map((ep) => (
            <EndpointCard key={ep.path} endpoint={ep} />
          ))}
        </div>
      </section>

      {/* INSTITUTIONS ENDPOINTS */}
      <section id="institutions-endpoints" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <GraduationCap className="w-5 h-5 text-sky-400" />
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Institutions Endpoints
          </h2>
        </div>

        <div className="space-y-4">
          {INSTITUTION_ENDPOINTS.map((ep) => (
            <EndpointCard key={ep.path} endpoint={ep} />
          ))}
        </div>
      </section>

      {/* SCHEMA REFERENCE */}
      <section id="schema-reference" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <Layers className="w-5 h-5 text-purple-400" />
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Response Schemas
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-mono text-slate-400 mb-2">
              Area / Ward Coordinate Object
            </div>
            <CodeBlock
              language="json"
              code={`{
  "county": "Machakos",
  "constituency": "Machakos Town",
  "ward": "Mua",
  "coordinates": {
    "lat": -1.4833,
    "lng": 37.2333
  }
}`}
            />
          </div>

          <div>
            <div className="text-xs font-mono text-slate-400 mb-2">
              Institution Object
            </div>
            <CodeBlock
              language="json"
              code={`{
  "name": "Machakos University",
  "county": "Machakos",
  "type": "university",
  "ownership": "public"
}`}
            />
          </div>
        </div>
      </section>

      {/* CODE EXAMPLES */}
      <section id="code-examples" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-amber-400" />
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Quick Integration Snippets
            </h2>
          </div>

          <div className="inline-flex rounded-lg bg-slate-900 p-1 border border-slate-800">
            {(["js", "python", "curl"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveLang(lang)}
                className={`px-3 py-1 rounded-md text-xs font-mono uppercase transition-colors ${
                  activeLang === lang
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <CodeBlock language={activeLang} code={snippets[activeLang]} />
      </section>
    </div>
  );
}

function EndpointCard({ endpoint }: { endpoint: EndpointSpec }) {
  return (
    <div className="rounded-xl bg-[#0d1320] border border-slate-800/90 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            {endpoint.method}
          </span>
          <code className="text-sm font-mono font-semibold text-white">
            {endpoint.path}
          </code>
        </div>

        <div className="flex items-center gap-2">
          <CopyButton text={endpoint.sampleUrl} label="Copy Example" />
          <a
            href={endpoint.sampleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors"
          >
            Test
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-400">{endpoint.description}</p>

      {endpoint.params && endpoint.params.length > 0 && (
        <div className="pt-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-2">
            Query Parameters
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 font-mono">
                <tr>
                  <th className="py-2 px-3">Parameter</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                {endpoint.params.map((p) => (
                  <tr key={p.name}>
                    <td className="py-2 px-3 font-mono text-emerald-400">{p.name}</td>
                    <td className="py-2 px-3 font-mono text-slate-500">{p.type}</td>
                    <td className="py-2 px-3 text-slate-300">{p.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}