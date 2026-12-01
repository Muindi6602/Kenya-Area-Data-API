"use client";

import React, { useState } from "react";
import { Play, Code2, Server, Sparkles } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";
import type { ApiVersion } from "@/lib/config";

interface ApiDocsProps {
  version?: ApiVersion;
  dataset?: "areas" | "institutions";
}

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/areas",
    summary: "List all 47 counties with nested constituencies and wards.",
    query: "?county=Machakos&constituency=Machakos%20Town",
  },
  {
    method: "GET",
    path: "/api/v2/areas",
    summary: "Enhanced v2 schema including ward GPS centroid coordinates.",
    query: "?county=Nairobi",
  },
  {
    method: "GET",
    path: "/api/institutions",
    summary: "Query accredited universities, colleges, and technical institutes.",
    query: "?county=Kiambu",
  },
  {
    method: "GET",
    path: "/api/v1/areas",
    summary: "Legacy v1 names-only compatibility endpoint.",
    query: "",
  },
];

export function ApiDocs({ version = "v2", dataset = "areas" }: ApiDocsProps) {
  const [selectedLang, setSelectedLang] = useState<"curl" | "js" | "php" | "python">("js");
  const [liveResponse, setLiveResponse] = useState<string | null>(null);
  const [loadingUrl, setLoadingUrl] = useState<string | null>(null);

  const samplePath =
    dataset === "institutions"
      ? "https://kenyaareadata.vercel.app/api/institutions?county=Machakos"
      : version === "v1"
        ? "https://kenyaareadata.vercel.app/api/v1/areas?county=Machakos"
        : "https://kenyaareadata.vercel.app/api/areas?county=Machakos";

  const snippets: Record<typeof selectedLang, string> = {
    curl: `curl -s "${samplePath}" | jq`,
    js: `const res = await fetch("${samplePath}");
const data = await res.json();
console.log(data);`,
    php: `$ch = curl_init("${samplePath}");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$data = json_decode(curl_exec($ch), true);`,
    python: `import requests
res = requests.get("${samplePath}")
print(res.json())`,
  };

  const runLiveTest = async (urlPath: string) => {
    setLoadingUrl(urlPath);
    try {
      const res = await fetch(urlPath);
      const json = await res.json();
      setLiveResponse(
        JSON.stringify(json, null, 2).slice(0, 1800) + "\n// ... truncated preview"
      );
    } catch (err) {
      setLiveResponse(`Error fetching ${urlPath}: ${String(err)}`);
    } finally {
      setLoadingUrl(null);
    }
  };

  return (
    <section id="api-docs" className="pt-6 border-t border-[var(--border-hairline)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Server className="w-4 h-4 text-[#006600]" />
            <span>REST API Reference</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            No API keys, rate-limit headers, or authentication required. Returns UTF-8 JSON.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-secondary)]">
          <Sparkles className="w-3 h-3 text-emerald-500" />
          <span>Base: https://kenyaareadata.vercel.app</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {ENDPOINTS.map((ep) => {
          const fullSample = `${ep.path}${ep.query}`;
          return (
            <div
              key={ep.path}
              className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                      {ep.method}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">{ep.path}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CopyButton text={`https://kenyaareadata.vercel.app${fullSample}`} />
                    <button
                      type="button"
                      onClick={() => runLiveTest(fullSample)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-[var(--accent-primary)] text-[var(--accent-fg)] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>{loadingUrl === fullSample ? "..." : "Test"}</span>
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{ep.summary}</p>
              </div>

              {ep.query && (
                <div className="text-[11px] font-mono text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2 py-1 rounded truncate">
                  Example: {fullSample}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {liveResponse && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Live Response Preview
            </span>
            <button
              type="button"
              onClick={() => setLiveResponse(null)}
              className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Clear output
            </button>
          </div>
          <CodeBlock code={liveResponse} language="json" title="200 OK • application/json" />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
            <Code2 className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            Quick Integration
          </span>
          <div className="flex items-center gap-1 p-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            {(["js", "php", "python", "curl"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`px-2 py-0.5 text-[11px] font-mono uppercase rounded-md transition-colors cursor-pointer ${
                  selectedLang === lang
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
        <CodeBlock code={snippets[selectedLang]} language={selectedLang} />
      </div>
    </section>
  );
}

export default ApiDocs;