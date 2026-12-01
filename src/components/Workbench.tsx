"use client";

import { useState } from "react";
import AreaExplorer from "./AreaExplorer";
import InstitutionExplorer from "./InstitutionExplorer";
import ApiDocs from "./ApiDocs";
import type { ApiVersion } from "@/lib/config";

type Dataset = "areas" | "institutions";

/** Explorer + docs share one "which dataset" switch, so the docs match what you are exploring. */
export default function Workbench({ version }: { version: ApiVersion }) {
  const [dataset, setDataset] = useState<Dataset>("areas");

  const tab = (id: Dataset, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={dataset === id}
      onClick={() => setDataset(id)}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
        dataset === id ? "bg-deep text-white" : "text-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <section id="explorer" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">
              {dataset === "areas" ? "Explore the areas" : "Explore the institutions"}
            </h2>
            <p className="mt-1 text-muted">
              {dataset === "areas"
                ? version === "v2"
                  ? "Choose a place. You get its coordinates, the request that returns them, and a map."
                  : "Choose a place. You get the request and the exact JSON it returns."
                : "Filter universities and colleges, and see the request that returns the same list."}
            </p>
          </div>
          <div role="tablist" aria-label="Dataset" className="flex rounded-full border border-rule bg-white p-0.5">
            {tab("areas", "Areas")}
            {tab("institutions", "Institutions")}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_1px_0_rgb(20_32_26/0.04)]">
          {dataset === "areas" ? <AreaExplorer key={version} version={version} /> : <InstitutionExplorer />}
        </div>
      </section>

      <section id="docs" className="mx-auto max-w-6xl px-4 pb-4 pt-12 sm:px-6">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          {dataset === "areas" ? `Areas API ${version}` : "Institutions API"}
        </h2>
        <p className="mb-6 mt-1 max-w-prose text-muted">
          {dataset === "areas" && version === "v2"
            ? "Everything you need to call the API. Looking for the original names-only responses? They are still live under v1."
            : "Everything you need to call the API from your own code."}
        </p>
        <ApiDocs version={version} dataset={dataset} />
      </section>
    </>
  );
}
