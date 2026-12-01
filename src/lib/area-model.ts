import type { ApiVersion } from "./config";
import type { AreasV1, AreasV2, Coord } from "./areas-core";

/**
 * One lookup interface over both data versions, so the UI does not care whether
 * it was loaded from areas.json (v1, no coordinates) or coordinates.json (v2).
 */
export interface AreaModel {
  version: ApiVersion;
  raw: AreasV1 | AreasV2;
  counties: string[];
  constituencies(county: string): string[];
  wards(county: string, constituency: string): string[];
  /** Coordinates for an area, or null when unknown / not part of this version. */
  coord(county: string, constituency?: string, ward?: string): Coord | null;
}

export function buildModel(version: ApiVersion, raw: AreasV1 | AreasV2): AreaModel {
  if (version === "v1") {
    const data = raw as AreasV1;
    return {
      version, raw,
      counties: Object.keys(data),
      constituencies: (county) => Object.keys(data[county] ?? {}),
      wards: (county, c) => data[county]?.[c] ?? [],
      coord: () => null,
    };
  }
  const data = raw as AreasV2;
  return {
    version, raw,
    counties: Object.keys(data),
    constituencies: (county) => Object.keys(data[county]?.constituencies ?? {}),
    wards: (county, c) => Object.keys(data[county]?.constituencies[c]?.wards ?? {}),
    coord: (county, c, w) => {
      const cv = data[county];
      if (!cv) return null;
      if (!c) return cv.coords;
      const kv = cv.constituencies[c];
      if (!kv) return null;
      if (!w) return kv.coords;
      return kv.wards[w] ?? null;
    },
  };
}
