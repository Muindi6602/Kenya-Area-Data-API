/**
 * Institutions data + filtering. No coordinates for institutions.
 * Source file: public/data/institutions.json
 */
import raw from "../../public/data/institutions.json";
import { matchCounty, suggestCounties } from "./areas-core";
import type { ErrorCode } from "./api-utils";

export interface Institution {
  name: string;
  category: string; // "University" | "College"
  type: string; // "Public" | "Private"
  /** Same spelling as /api/counties. null when the source row has no real county. */
  county: string | null;
}

interface RawInstitution {
  Name: string;
  Category: string;
  "Institution Type": string;
  Location: string;
}

const institutions: Institution[] = (raw as RawInstitution[]).map((i) => ({
  name: i.Name,
  category: i.Category,
  type: i["Institution Type"],
  county: matchCounty(i.Location) ?? null,
}));

const unique = (values: (string | null)[]) =>
  [...new Set(values.filter((v): v is string => v !== null))].sort();

/** Every value you can filter by. */
export function institutionFilters() {
  return {
    counties: unique(institutions.map((i) => i.county)),
    categories: unique(institutions.map((i) => i.category)),
    types: unique(institutions.map((i) => i.type)),
  };
}

export interface InstitutionQuery {
  county?: string | null;
  category?: string | null;
  type?: string | null;
}

export type InstitutionResult =
  | { ok: true; data: Institution[]; filters: Record<string, string> }
  | { ok: false; status: number; code: ErrorCode; message: string; suggestions?: string[] };

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function queryInstitutions(q: InstitutionQuery): InstitutionResult {
  const valid = institutionFilters();
  const filters: Record<string, string> = {};
  let rows = institutions;

  if (q.county) {
    const county = matchCounty(q.county);
    if (!county) {
      return { ok: false, status: 404, code: "COUNTY_NOT_FOUND", message: `County "${q.county}" not found.`, suggestions: suggestCounties(q.county) };
    }
    filters.county = county;
    rows = rows.filter((i) => i.county === county);
  }
  if (q.category) {
    const category = valid.categories.find((c) => same(c, q.category!));
    if (!category) {
      return { ok: false, status: 400, code: "INVALID_PARAMETER", message: `Unknown category "${q.category}". Use ${valid.categories.join(" or ")}.` };
    }
    filters.category = category;
    rows = rows.filter((i) => i.category === category);
  }
  if (q.type) {
    const type = valid.types.find((t) => same(t, q.type!));
    if (!type) {
      return { ok: false, status: 400, code: "INVALID_PARAMETER", message: `Unknown type "${q.type}". Use ${valid.types.join(" or ")}.` };
    }
    filters.type = type;
    rows = rows.filter((i) => i.type === type);
  }
  return { ok: true, data: rows, filters };
}