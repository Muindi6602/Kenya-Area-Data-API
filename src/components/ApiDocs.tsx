"use client";

import React, { useMemo, useState } from "react";
import { Play, Code2, Server, KeyRound, Copy, Check } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { CopyButton } from "./CopyButton";
import { AREAS_API_KEY, INSTITUTIONS_API_KEY, type ApiVersion } from "@/lib/config";

interface ApiDocsProps {
  version?: ApiVersion;
  dataset?: "areas" | "institutions";
}

type LangKey = "curl" | "js" | "ts" | "php" | "python" | "go";

export function ApiDocs({ version = "v2", dataset = "areas" }: ApiDocsProps) {
  const [selectedLang, setSelectedLang] = useState<LangKey>("js");

  // Area filter states
  const [filterCounty, setFilterCounty] = useState("Machakos");
  const [filterConstituency, setFilterConstituency] = useState("Machakos Town");
  const [filterWard, setFilterWard] = useState("");

  // Institution filter states
  const [instCounty, setInstCounty] = useState("Machakos");
  const [instCategory, setInstCategory] = useState("University");
  const [instType, setInstType] = useState("Public");

  const [liveResponse, setLiveResponse] = useState<string | null>(null);
  const [liveUrlUsed, setLiveUrlUsed] = useState<string>("");
  const [loadingUrl, setLoadingUrl] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<"areas" | "institutions" | null>(null);

  const areasBase =
    version === "v1"
      ? "https://kenyaareadata.vercel.app/api/v1/areas"
      : "https://kenyaareadata.vercel.app/api/areas";

  const allAreasUrl = `${areasBase}?apiKey=${AREAS_API_KEY}`;

  const filteredAreasUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("apiKey", AREAS_API_KEY);
    if (filterCounty.trim()) params.set("county", filterCounty.trim());
    if (filterConstituency.trim()) params.set("constituency", filterConstituency.trim());
    if (filterWard.trim()) params.set("ward", filterWard.trim());
    return `${areasBase}?${params.toString()}`;
  }, [areasBase, filterCounty, filterConstituency, filterWard]);

  const allInstitutionsUrl = `https://kenyaareadata.vercel.app/api/institutions?apiKey=${INSTITUTIONS_API_KEY}`;

  const filteredInstitutionsUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("apiKey", INSTITUTIONS_API_KEY);
    if (instCounty.trim()) params.set("county", instCounty.trim());
    if (instCategory.trim() && instCategory !== "All") params.set("category", instCategory.trim());
    if (instType.trim() && instType !== "All") params.set("type", instType.trim());
    return `https://kenyaareadata.vercel.app/api/institutions?${params.toString()}`;
  }, [instCounty, instCategory, instType]);

  const activeSnippetUrl =
    dataset === "institutions" ? filteredInstitutionsUrl : filteredAreasUrl;
  const activeKey = dataset === "institutions" ? INSTITUTIONS_API_KEY : AREAS_API_KEY;

  const snippets: Record<LangKey, string> = {
    curl: `curl -s "${activeSnippetUrl}"`,
    js: `const res = await fetch("${activeSnippetUrl}");
const data = await res.json();
console.log(data);`,
    ts: `import axios from "axios";

const { data } = await axios.get("${activeSnippetUrl}");
console.log(data);`,
    php: `<?php
$json = file_get_contents("${activeSnippetUrl}");
$data = json_decode($json, true);
print_r($data);`,
    python: `import requests

res = requests.get("${activeSnippetUrl}")
print(res.json())`,
    go: `package main

import (
	"fmt"
	"io"
	"net/http"
)

func main() {
	resp, _ := http.Get("${activeSnippetUrl}")
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)
	fmt.Println(string(body))
}`,
  };

  const runLiveTest = async (urlToCall: string, headerKey: string) => {
    setLoadingUrl(urlToCall);
    setLiveUrlUsed(urlToCall);
    try {
      const res = await fetch(urlToCall, {
        headers: { "x-api-key": headerKey },
      });
      const text = await res.text();
      try {
        const parsed = JSON.parse(text);
        setLiveResponse(JSON.stringify(parsed, null, 2).slice(0, 2400));
      } catch {
        setLiveResponse(text.slice(0, 2400));
      }
    } catch (err) {
      setLiveResponse(`Request error: ${String(err)}`);
    } finally {
      setLoadingUrl(null);
    }
  };

  const copyPublicKey = async (type: "areas" | "institutions", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(type);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {}
  };

  return (
    <section id="api-docs" className="pt-6 border-t border-[var(--border-hairline)] space-y-5">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
          <Server className="w-4 h-4 text-[#006600]" />
          <span>API Keys, Endpoints & Filters</span>
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          All endpoints below have your public free API keys prefilled and ready to test.
        </p>
      </div>

      {/* Public API Keys */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#006600]" />
              <span>Areas API Key</span>
            </div>
            <div className="mt-1 text-xs font-mono text-[var(--text-primary)] truncate">
              {AREAS_API_KEY}
            </div>
          </div>
          <button
            type="button"
            onClick={() => copyPublicKey("areas", AREAS_API_KEY)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
          >
            {copiedKey === "areas" ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#BB0000]" />
              <span>Institutions API Key</span>
            </div>
            <div className="mt-1 text-xs font-mono text-[var(--text-primary)] truncate">
              {INSTITUTIONS_API_KEY}
            </div>
          </div>
          <button
            type="button"
            onClick={() => copyPublicKey("institutions", INSTITUTIONS_API_KEY)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
          >
            {copiedKey === "institutions" ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Areas API: All Data + County / Constituency / Ward Filters */}
      <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              All Areas Endpoint (Full Dataset)
            </div>
            <div className="mt-0.5 text-xs font-mono text-[var(--text-primary)] truncate">
              {allAreasUrl}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CopyButton text={allAreasUrl} label="Copy" />
            <button
              type="button"
              onClick={() => runLiveTest(allAreasUrl, AREAS_API_KEY)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-fg)] hover:opacity-90 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{loadingUrl === allAreasUrl ? "Testing..." : "Test All"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              County
            </label>
            <input
              type="text"
              value={filterCounty}
              onChange={(e) => setFilterCounty(e.target.value)}
              placeholder="e.g. Machakos"
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Constituency
            </label>
            <input
              type="text"
              value={filterConstituency}
              onChange={(e) => setFilterConstituency(e.target.value)}
              placeholder="e.g. Machakos Town"
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Ward
            </label>
            <input
              type="text"
              value={filterWard}
              onChange={(e) => setFilterWard(e.target.value)}
              placeholder="e.g. Muvuti"
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-subtle)] text-xs font-mono">
          <span className="text-[var(--text-primary)] break-all">{filteredAreasUrl}</span>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <CopyButton text={filteredAreasUrl} label="Copy URL" />
            <button
              type="button"
              onClick={() => runLiveTest(filteredAreasUrl, AREAS_API_KEY)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{loadingUrl === filteredAreasUrl ? "Testing..." : "Test Areas"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Institutions API: All Data + County / Category / Ownership Filters */}
      <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              All Institutions Endpoint
            </div>
            <div className="mt-0.5 text-xs font-mono text-[var(--text-primary)] truncate">
              {allInstitutionsUrl}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CopyButton text={allInstitutionsUrl} label="Copy" />
            <button
              type="button"
              onClick={() => runLiveTest(allInstitutionsUrl, INSTITUTIONS_API_KEY)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-fg)] hover:opacity-90 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{loadingUrl === allInstitutionsUrl ? "Testing..." : "Test All"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              County
            </label>
            <input
              type="text"
              value={instCounty}
              onChange={(e) => setInstCounty(e.target.value)}
              placeholder="e.g. Machakos"
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              University or College
            </label>
            <input
              type="text"
              value={instCategory}
              onChange={(e) => setInstCategory(e.target.value)}
              placeholder="University or College"
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Private or Public
            </label>
            <input
              type="text"
              value={instType}
              onChange={(e) => setInstType(e.target.value)}
              placeholder="Private or Public"
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-subtle)] text-xs font-mono">
          <span className="text-[var(--text-primary)] break-all">{filteredInstitutionsUrl}</span>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <CopyButton text={filteredInstitutionsUrl} label="Copy URL" />
            <button
              type="button"
              onClick={() => runLiveTest(filteredInstitutionsUrl, INSTITUTIONS_API_KEY)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {loadingUrl === filteredInstitutionsUrl ? "Testing..." : "Test Institutions"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Response Output */}
      {liveResponse && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[var(--text-muted)] truncate max-w-[80%]">
              GET {liveUrlUsed}
            </span>
            <button
              type="button"
              onClick={() => setLiveResponse(null)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Clear
            </button>
          </div>
          <CodeBlock code={liveResponse} language="json" title="API Response" />
        </div>
      )}

      {/* Multi-Language Snippets */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
            <Code2 className="w-4 h-4 text-[var(--text-secondary)]" />
            <span>Code Examples ({dataset === "institutions" ? "Institutions" : "Areas"})</span>
          </span>

          <div className="flex items-center gap-1 p-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            {(["js", "ts", "php", "python", "go", "curl"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`px-2.5 py-1 text-xs font-mono uppercase rounded-md transition-colors cursor-pointer ${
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