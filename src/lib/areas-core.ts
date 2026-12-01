/**
 * Pure query logic for the areas API (no file or network access), so the exact
 * same code powers the API routes AND the response preview on the website.
 */

// ---------- Types ----------

export type Coord = { lat: number; lng: number };

/** v1 data: county -> constituency -> ward names */
export type AreasV1 = Record<string, Record<string, string[]>>;

/** v2 data: same tree, with coordinates at every level. `null` = not available yet. */
export interface ConstituencyV2 {
  coords: Coord | null;
  wards: Record<string, Coord | null>;
}
export interface CountyV2 {
  coords: Coord | null;
  constituencies: Record<string, ConstituencyV2>;
}
export type AreasV2 = Record<string, CountyV2>;

export type Level = "county" | "constituency" | "ward";

export interface FlatRow {
  level: Level;
  name: string;
  county: string;
  constituency: string | null;
  ward: string | null;
  lat: number | null;
  lng: number | null;
}

// ---------- Helpers ----------

/** Case-insensitive, whitespace-tolerant key lookup. Returns the canonical key. */
export function findKey(obj: Record<string, unknown>, wanted: string): string | undefined {
  if (wanted in obj) return wanted;
  const needle = wanted.trim().toLowerCase();
  return Object.keys(obj).find((key) => key.toLowerCase() === needle);
}

/** Cheap "did you mean" list: names that start with, or contain, what was typed. */
export function suggest(keys: string[], wanted: string, limit = 5): string[] {
  const needle = wanted.trim().toLowerCase();
  if (!needle) return [];
  const starts = keys.filter((k) => k.toLowerCase().startsWith(needle));
  const contains = keys.filter(
    (k) => !starts.includes(k) && k.toLowerCase().includes(needle),
  );
  return [...starts, ...contains].slice(0, limit);
}

export function countAreas(data: AreasV1 | AreasV2) {
  let constituencies = 0;
  let wards = 0;
  for (const county of Object.values(data)) {
    const list = "constituencies" in county ? county.constituencies : (county as AreasV1[string]);
    for (const c of Object.values(list)) {
      constituencies += 1;
      wards += Array.isArray(c) ? c.length : Object.keys((c as ConstituencyV2).wards).length;
    }
  }
  return { counties: Object.keys(data).length, constituencies, wards };
}

// ---------- v1 ----------

export type QueryResult<T = unknown> =
  | { ok: true; body: T }
  | { ok: false; status: number; code: string; message: string; suggestions?: string[] };

export interface QueryV1 {
  county?: string | null;
  constituency?: string | null;
}

/**
 * v1 behaviour (unchanged):
 *   (none)                    -> whole tree
 *   county                    -> { [county]: { [constituency]: ward[] } }
 *   county + constituency     -> { [county]: { [constituency]: ward[] } }
 *   constituency alone        -> 400
 * Lookups are now case-insensitive; returned keys are always the canonical names.
 */
export function queryV1(data: AreasV1, q: QueryV1): QueryResult {
  const { county, constituency } = q;
  if (!county && !constituency) return { ok: true, body: data };
  if (!county) {
    return { ok: false, status: 400, code: "MISSING_PARAMETER", message: "Invalid query parameters" };
  }

  const countyKey = findKey(data, county);
  if (!countyKey) {
    return {
      ok: false, status: 404, code: "COUNTY_NOT_FOUND", message: "County not found",
      suggestions: suggest(Object.keys(data), county),
    };
  }
  if (!constituency) return { ok: true, body: { [countyKey]: data[countyKey] } };

  const constituencyKey = findKey(data[countyKey], constituency);
  if (!constituencyKey) {
    return {
      ok: false, status: 404, code: "CONSTITUENCY_NOT_FOUND", message: "Constituency not found",
      suggestions: suggest(Object.keys(data[countyKey]), constituency),
    };
  }
  return { ok: true, body: { [countyKey]: { [constituencyKey]: data[countyKey][constituencyKey] } } };
}

// ---------- v2 ----------

export interface QueryV2 {
  county?: string | null;
  constituency?: string | null;
  ward?: string | null;
  /** "tree" (default) keeps the nesting, "flat" returns one row per area. */
  format?: string | null;
  /** Only for format=flat: keep only counties, constituencies or wards. */
  level?: string | null;
}

export interface MetaV2 {
  version: "v2";
  format: "tree" | "flat";
  scope: "all" | "county" | "constituency" | "ward";
  count: number;
  /** How many areas in this response have no coordinates yet (their value is null). */
  missing_coordinates: number;
}

export type ResponseV2 = { data: unknown; meta: MetaV2 };

const LEVEL_ALIASES: Record<string, Level> = {
  county: "county", counties: "county",
  constituency: "constituency", constituencies: "constituency",
  ward: "ward", wards: "ward",
};

function flatten(slice: AreasV2): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const [county, cv] of Object.entries(slice)) {
    rows.push({
      level: "county", name: county, county, constituency: null, ward: null,
      lat: cv.coords?.lat ?? null, lng: cv.coords?.lng ?? null,
    });
    for (const [constituency, kv] of Object.entries(cv.constituencies)) {
      rows.push({
        level: "constituency", name: constituency, county, constituency, ward: null,
        lat: kv.coords?.lat ?? null, lng: kv.coords?.lng ?? null,
      });
      for (const [ward, coord] of Object.entries(kv.wards)) {
        rows.push({
          level: "ward", name: ward, county, constituency, ward,
          lat: coord?.lat ?? null, lng: coord?.lng ?? null,
        });
      }
    }
  }
  return rows;
}

export function queryV2(data: AreasV2, q: QueryV2): QueryResult<ResponseV2> {
  const bad = (code: string, message: string, status = 400) =>
    ({ ok: false, status, code, message }) as const;

  const format = (q.format ?? "tree").toLowerCase();
  if (format !== "tree" && format !== "flat") {
    return bad("INVALID_PARAMETER", `Unknown format "${q.format}". Use "tree" (default) or "flat".`);
  }
  let level: Level | null = null;
  if (q.level) {
    level = LEVEL_ALIASES[q.level.toLowerCase()] ?? null;
    if (!level) return bad("INVALID_PARAMETER", `Unknown level "${q.level}". Use counties, constituencies or wards.`);
    if (format !== "flat") return bad("INVALID_PARAMETER", `"level" only works together with format=flat.`);
  }
  if (q.constituency && !q.county) {
    return bad("MISSING_PARAMETER", `"constituency" needs "county" as well.`);
  }
  if (q.ward && !(q.county && q.constituency)) {
    return bad("MISSING_PARAMETER", `"ward" needs both "county" and "constituency" (ward names repeat across Kenya).`);
  }

  // Work out the slice of the tree the request is about.
  let slice: AreasV2 = data;
  let scope: MetaV2["scope"] = "all";

  if (q.county) {
    const countyKey = findKey(data, q.county);
    if (!countyKey) {
      return { ok: false, status: 404, code: "COUNTY_NOT_FOUND", message: "County not found",
        suggestions: suggest(Object.keys(data), q.county) };
    }
    const county = data[countyKey];
    slice = { [countyKey]: county };
    scope = "county";

    if (q.constituency) {
      const constituencyKey = findKey(county.constituencies, q.constituency);
      if (!constituencyKey) {
        return { ok: false, status: 404, code: "CONSTITUENCY_NOT_FOUND", message: "Constituency not found",
          suggestions: suggest(Object.keys(county.constituencies), q.constituency) };
      }
      const constituency = county.constituencies[constituencyKey];
      slice = { [countyKey]: { coords: county.coords, constituencies: { [constituencyKey]: constituency } } };
      scope = "constituency";

      if (q.ward) {
        const wardKey = findKey(constituency.wards, q.ward);
        if (!wardKey) {
          return { ok: false, status: 404, code: "WARD_NOT_FOUND", message: "Ward not found",
            suggestions: suggest(Object.keys(constituency.wards), q.ward) };
        }
        slice = {
          [countyKey]: {
            coords: county.coords,
            constituencies: { [constituencyKey]: { coords: constituency.coords, wards: { [wardKey]: constituency.wards[wardKey] } } },
          },
        };
        scope = "ward";
      }
    }
  }

  if (format === "flat") {
    let rows = flatten(slice);
    if (level) rows = rows.filter((r) => r.level === level);
    return {
      ok: true,
      body: {
        data: rows,
        meta: {
          version: "v2", format: "flat", scope, count: rows.length,
          missing_coordinates: rows.filter((r) => r.lat === null).length,
        },
      },
    };
  }

  const rows = flatten(slice);
  return {
    ok: true,
    body: {
      data: slice,
      meta: {
        version: "v2", format: "tree", scope, count: rows.length,
        missing_coordinates: rows.filter((r) => r.lat === null).length,
      },
    },
  };
}
