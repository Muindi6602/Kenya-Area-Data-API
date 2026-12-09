/**
 * Areas data + lookups. Pure functions, no network: the API routes call these.
 * Source file: public/data/coordinates.json  (county -> constituency -> ward)
 */
import raw from "../../public/data/coordinates.json";
import type { ErrorCode } from "./api-utils";

// ---------- Types ----------

/** `null` means we do not have coordinates for that area yet. */
export type Coordinates = { lat: number; lng: number } | null;

export interface CountyRow {
  code: number;
  name: string;
  coordinates: Coordinates;
}
export interface ConstituencyRow {
  name: string;
  county: string;
  coordinates: Coordinates;
}
export interface WardRow {
  name: string;
  constituency: string;
  county: string;
  coordinates: Coordinates;
}

export type Lookup<T> =
  | { ok: true; data: T[]; scope: Record<string, string> }
  | { ok: false; status: number; code: ErrorCode; message: string; suggestions?: string[] };

type RawCoord = { lat?: number; lng?: number } | null | undefined;
type RawTree = Record<
  string,
  { coords: RawCoord; constituencies: Record<string, { coords: RawCoord; wards: Record<string, RawCoord> }> }
>;
const tree = raw as unknown as RawTree;

// ---------- Helpers ----------

function toCoordinates(c: RawCoord): Coordinates {
  return c && typeof c.lat === "number" && typeof c.lng === "number" ? { lat: c.lat, lng: c.lng } : null;
}

/** Lowercase letters and digits only: "Muvuti/Kiima-Kimwe" -> "muvutikiimakimwe". */
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Same, but also ignores the words "county" and "city": "NAIROBI COUNTY" and "Nairobi City" match. */
export const countyKey = (s: string) => squash(s.replace(/\b(county|city)\b/gi, ""));

function findKey(keys: string[], wanted: string, key: (s: string) => string): string | undefined {
  const needle = key(wanted);
  return needle ? keys.find((k) => key(k) === needle) : undefined;
}

function suggest(keys: string[], wanted: string, key: (s: string) => string, limit = 5): string[] {
  const needle = key(wanted);
  if (!needle) return [];
  const starts = keys.filter((k) => key(k).startsWith(needle));
  const contains = keys.filter((k) => !starts.includes(k) && key(k).includes(needle));
  return [...starts, ...contains].slice(0, limit);
}

/** Canonical county name for any spelling ("machakos", "MACHAKOS COUNTY"), or undefined. */
export function matchCounty(input: string): string | undefined {
  return findKey(Object.keys(tree), input, countyKey);
}

export function suggestCounties(input: string): string[] {
  return suggest(Object.keys(tree), input, countyKey);
}

export function summarize(rows: { coordinates: Coordinates }[]) {
  return { count: rows.length, missing_coordinates: rows.filter((r) => r.coordinates === null).length };
}

// ---------- Queries ----------

export function listCounties(): CountyRow[] {
  return Object.entries(tree).map(([name, county], i) => ({
    code: i + 1,
    name,
    coordinates: toCoordinates(county.coords),
  }));
}

export function listConstituencies(countyInput: string): Lookup<ConstituencyRow> {
  const county = matchCounty(countyInput);
  if (!county) {
    return { ok: false, status: 404, code: "COUNTY_NOT_FOUND", message: `County "${countyInput}" not found.`, suggestions: suggestCounties(countyInput) };
  }
  const data = Object.entries(tree[county].constituencies).map(([name, c]) => ({
    name,
    county,
    coordinates: toCoordinates(c.coords),
  }));
  return { ok: true, data, scope: { county } };
}

export function listWards(countyInput: string, constituencyInput: string): Lookup<WardRow> {
  const county = matchCounty(countyInput);
  if (!county) {
    return { ok: false, status: 404, code: "COUNTY_NOT_FOUND", message: `County "${countyInput}" not found.`, suggestions: suggestCounties(countyInput) };
  }
  const constituencies = tree[county].constituencies;
  const constituency = findKey(Object.keys(constituencies), constituencyInput, squash);
  if (!constituency) {
    return {
      ok: false, status: 404, code: "CONSTITUENCY_NOT_FOUND",
      message: `Constituency "${constituencyInput}" not found in ${county}.`,
      suggestions: suggest(Object.keys(constituencies), constituencyInput, squash),
    };
  }
  const data = Object.entries(constituencies[constituency].wards).map(([name, c]) => ({
    name,
    constituency,
    county,
    coordinates: toCoordinates(c),
  }));
  return { ok: true, data, scope: { county, constituency } };
}