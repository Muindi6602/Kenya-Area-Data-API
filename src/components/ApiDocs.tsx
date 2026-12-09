"use client";

import { useState } from "react";
import {
  BookOpen,
  MapPin,
  GraduationCap,
  Layers,
  Code2,
  ExternalLink,
  KeyRound,
  Globe,
  Gauge,
} from "lucide-react";
import {
  SITE_URL,
  AREAS_API_KEY,
  INSTITUTIONS_API_KEY,
} from "@/lib/config";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";

interface EndpointSpec {
  method: "GET";
  path: string;
  description: string;
  params?: { name: string; type: string; desc: string }[];
  sampleUrl: string;
}

type LangKey =
  | "curl"
  | "javascript"
  | "php"
  | "python"
  | "ruby"
  | "java"
  | "dart";

const LANG_TABS: { id: LangKey; label: string }[] = [
  { id: "curl", label: "cURL" },
  { id: "javascript", label: "JavaScript" },
  { id: "php", label: "PHP" },
  { id: "python", label: "Python" },
  { id: "ruby", label: "Ruby" },
  { id: "java", label: "Java" },
  { id: "dart", label: "Flutter/Dart" },
];

const AREA_ENDPOINTS: EndpointSpec[] = [
  {
    method: "GET",
    path: "/api/counties",
    description: "Returns all 47 Kenyan counties with codes and coordinates.",
    params: [
      {
        name: "apiKey",
        type: "string (required)",
        desc: `Public areas key: ${AREAS_API_KEY}`,
      },
    ],
    sampleUrl: `${SITE_URL}/api/counties?apiKey=${AREAS_API_KEY}`,
  },
  {
    method: "GET",
    path: "/api/constituencies",
    description: "Returns constituencies for a given county.",
    params: [
      {
        name: "county",
        type: "string (required)",
        desc: "County name (e.g. Machakos)",
      },
      {
        name: "apiKey",
        type: "string (required)",
        desc: `Public areas key: ${AREAS_API_KEY}`,
      },
    ],
    sampleUrl: `${SITE_URL}/api/constituencies?county=Machakos&apiKey=${AREAS_API_KEY}`,
  },
  {
    method: "GET",
    path: "/api/wards",
    description: "Returns wards for a given county and constituency.",
    params: [
      {
        name: "county",
        type: "string (required)",
        desc: "County name (e.g. Machakos)",
      },
      {
        name: "constituency",
        type: "string (required)",
        desc: "Constituency name (e.g. Machakos Town)",
      },
      {
        name: "apiKey",
        type: "string (required)",
        desc: `Public areas key: ${AREAS_API_KEY}`,
      },
    ],
    sampleUrl: `${SITE_URL}/api/wards?county=Machakos&constituency=Machakos%20Town&apiKey=${AREAS_API_KEY}`,
  },
];

const INSTITUTION_ENDPOINTS: EndpointSpec[] = [
  {
    method: "GET",
    path: "/api/institutions",
    description:
      "Returns institutions filtered optionally by county, category (University or College), and type (Public or Private).",
    params: [
      { name: "county", type: "string", desc: "Optional county name (e.g. Machakos)" },
      {
        name: "category",
        type: "University | College",
        desc: "Filter by institution category",
      },
      {
        name: "type",
        type: "Public | Private",
        desc: "Filter by institution type",
      },
      {
        name: "apiKey",
        type: "string (required)",
        desc: `Public institutions key: ${INSTITUTIONS_API_KEY}`,
      },
    ],
    sampleUrl: `${SITE_URL}/api/institutions?county=Machakos&category=University&type=Public&apiKey=${INSTITUTIONS_API_KEY}`,
  },
  {
    method: "GET",
    path: "/api/institutions/filters",
    description: "Returns valid counties, categories, and types for institutions.",
    params: [
      {
        name: "apiKey",
        type: "string (required)",
        desc: `Public institutions key: ${INSTITUTIONS_API_KEY}`,
      },
    ],
    sampleUrl: `${SITE_URL}/api/institutions/filters?apiKey=${INSTITUTIONS_API_KEY}`,
  },
];

export function ApiDocs() {
  const [activeLang, setActiveLang] = useState<LangKey>("javascript");

  const snippets: Record<LangKey, string> = {
    curl: `curl -G "${SITE_URL}/api/wards" \\
  --data-urlencode "county=Machakos" \\
  --data-urlencode "constituency=Machakos Town" \\
  --data-urlencode "apiKey=${AREAS_API_KEY}"`,

    javascript: `const url = new URL("${SITE_URL}/api/institutions");
url.searchParams.set("county", "Machakos");
url.searchParams.set("category", "University");
url.searchParams.set("type", "Public");
url.searchParams.set("apiKey", "${INSTITUTIONS_API_KEY}");

const res = await fetch(url.toString());
const data = await res.json();
console.log(data);`,

    php: `<?php
$query = http_build_query([
    "county" => "Machakos",
    "category" => "University",
    "type" => "Public",
    "apiKey" => "${INSTITUTIONS_API_KEY}",
]);

$json = file_get_contents("${SITE_URL}/api/institutions?" . $query);
$data = json_decode($json, true);
print_r($data);`,

    python: `import requests

res = requests.get(
    "${SITE_URL}/api/constituencies",
    params={
        "county": "Machakos",
        "apiKey": "${AREAS_API_KEY}",
    },
)
print(res.json())`,

    ruby: `require "net/http"
require "json"

uri = URI("${SITE_URL}/api/counties")
uri.query = URI.encode_www_form(apiKey: "${AREAS_API_KEY}")
data = JSON.parse(Net::HTTP.get(uri))
puts data`,

    java: `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${SITE_URL}/api/counties?apiKey=${AREAS_API_KEY}"))
    .GET()
    .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());`,

    dart: `import 'dart:convert';
import 'package:http/http.dart' as http;

Future<void> fetchWards() async {
  final uri = Uri.parse('${SITE_URL}/api/wards').replace(
    queryParameters: {
      'county': 'Machakos',
      'constituency': 'Machakos Town',
      'apiKey': '${AREAS_API_KEY}',
    },
  );
  final res = await http.get(uri);
  final data = jsonDecode(res.body);
  print(data);
}`,
  };

  return (
    <div className="space-y-12 pt-4">
      {/* GETTING STARTED */}
      <section id="getting-started" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800/40 pb-3">
          <BookOpen className="w-5 h-5 text-emerald-500" />
          <h2 className="text-2xl font-bold tracking-tight">Getting Started</h2>
        </div>

        <p className="text-sm opacity-85 leading-relaxed">
          Pass <code className="font-mono text-emerald-500">apiKey</code> in
          the query string or <code className="font-mono text-sky-400">x-api-key</code>{" "}
          header. All routes support <strong className="text-emerald-500">CORS (*)</strong>{" "}
          from any origin with <strong className="text-sky-400">no rate limits</strong>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#0d1320] text-slate-100 border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
              <KeyRound className="w-3.5 h-3.5" />
              PUBLIC API KEYS
            </div>
            <p className="text-[11px] font-mono text-slate-300 break-all">
              Areas: {AREAS_API_KEY}
            </p>
            <p className="text-[11px] font-mono text-sky-300 break-all">
              Institutions: {INSTITUTIONS_API_KEY}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d1320] text-slate-100 border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono text-sky-400">
              <Globe className="w-3.5 h-3.5" />
              CORS ENABLED
            </div>
            <p className="text-xs text-slate-300">
              Freely callable from any website, frontend app, server, or mobile client.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d1320] text-slate-100 border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-mono text-purple-400">
              <Gauge className="w-3.5 h-3.5" />
              NO RATE LIMITS
            </div>
            <p className="text-xs text-slate-300">
              No artificial throttling or per-minute request caps on public endpoints.
            </p>
          </div>
        </div>
      </section>

      {/* AREAS ENDPOINTS */}
      <section id="areas-endpoints" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800/40 pb-3">
          <MapPin className="w-5 h-5 text-emerald-500" />
          <h2 className="text-2xl font-bold tracking-tight">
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
        <div className="flex items-center gap-2.5 border-b border-slate-800/40 pb-3">
          <GraduationCap className="w-5 h-5 text-sky-500" />
          <h2 className="text-2xl font-bold tracking-tight">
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
        <div className="flex items-center gap-2.5 border-b border-slate-800/40 pb-3">
          <Layers className="w-5 h-5 text-purple-500" />
          <h2 className="text-2xl font-bold tracking-tight">
            Response Schemas
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-mono opacity-75 mb-2">
              Area / Coordinate Record
            </div>
            <CodeBlock
              language="json"
              code={`{
  "name": "Mua",
  "constituency": "Machakos Town",
  "county": "Machakos",
  "coordinates": {
    "lat": -1.4833,
    "lng": 37.2333
  }
}`}
            />
          </div>

          <div>
            <div className="text-xs font-mono opacity-75 mb-2">
              Institution Record
            </div>
            <CodeBlock
              language="json"
              code={`{
  "name": "Machakos University",
  "category": "University",
  "type": "Public",
  "county": "Machakos"
}`}
            />
          </div>
        </div>
      </section>

      {/* CODE EXAMPLES (7 LANGUAGES) */}
      <section id="code-examples" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/40 pb-3">
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-amber-500" />
            <h2 className="text-2xl font-bold tracking-tight">Code Examples</h2>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-900 p-1 border border-slate-800">
            {LANG_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveLang(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                  activeLang === tab.id
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {tab.label}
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
    <div className="rounded-xl bg-[#0d1320] text-slate-100 border border-slate-800 p-5 space-y-3">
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
          <CopyButton text={endpoint.sampleUrl} label="Copy URL" />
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
                    <td className="py-2 px-3 font-mono text-emerald-400">
                      {p.name}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-400">
                      {p.type}
                    </td>
                    <td className="py-2 px-3 text-slate-300 break-all">
                      {p.desc}
                    </td>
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